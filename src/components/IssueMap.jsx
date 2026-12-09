import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { BENGALURU_CENTER, COMPLAINT_STATUSES } from '../data/bengaluruData';

function createPinIcon(color) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 30 40">
      <path d="M15 0C6.716 0 0 6.716 0 15c0 10.688 15 25 15 25s15-14.312 15-25C30 6.716 23.284 0 15 0z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
      <circle cx="15" cy="14" r="5.5" fill="#FFFFFF"/>
    </svg>`;
  return L.divIcon({
    html: svg,
    className: 'nammafix-pin-icon',
    iconSize: [30, 40],
    iconAnchor: [15, 40],
    popupAnchor: [0, -36],
  });
}

function createLiveLocationIcon() {
  const html = `
    <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
      <span class="nammafix-live-pulse" style="position:absolute;width:22px;height:22px;border-radius:50%;background:rgba(37,99,235,0.35);"></span>
      <span style="position:absolute;width:20px;height:20px;border-radius:50%;background:rgba(37,99,235,0.22);border:1px solid rgba(37,99,235,0.5);"></span>
      <span style="position:relative;width:12px;height:12px;border-radius:50%;background:#2563EB;border:2.5px solid #FFFFFF;box-shadow:0 1px 4px rgba(0,0,0,0.4);"></span>
    </div>`;
  return L.divIcon({
    html,
    className: 'nammafix-live-dot',
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  });
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function IssueMap({
  mode = 'view',
  complaints = [],
  center = BENGALURU_CENTER,
  zoom = 12,
  height = '440px',
  selectedPosition = null,
  onSelectPosition = null,
  onSelectComplaint = null,
  userLocation = null,
  onCorrectUserLocation = null,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);
  const userLayerRef = useRef(null);
  const pickerMarkerRef = useRef(null);
  const onCorrectUserLocationRef = useRef(onCorrectUserLocation);

  useEffect(() => {
    onCorrectUserLocationRef.current = onCorrectUserLocation;
  }, [onCorrectUserLocation]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    userLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      userLayerRef.current = null;
      pickerMarkerRef.current = null;
    };
  }, []);

  // Pan/zoom smoothly when center or zoom changes in view mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'view' || !Array.isArray(center)) return;
    map.setView(center, zoom, { animate: true });
  }, [center[0], center[1], zoom, mode]);

  // Render live user location marker & accuracy circle
  useEffect(() => {
    const map = mapRef.current;
    const userLayer = userLayerRef.current;
    if (!map || !userLayer) return;

    userLayer.clearLayers();
    if (!userLocation || typeof userLocation.lat !== 'number' || typeof userLocation.lng !== 'number') {
      return;
    }

    const accuracyRadius = Math.min(Math.max(userLocation.accuracy || 40, 10), 1000);
    L.circle([userLocation.lat, userLocation.lng], {
      radius: accuracyRadius,
      color: '#2563EB',
      fillColor: '#3B82F6',
      fillOpacity: 0.12,
      weight: 1.5,
    }).addTo(userLayer);

    const userMarker = L.marker([userLocation.lat, userLocation.lng], {
      icon: createLiveLocationIcon(),
      draggable: Boolean(onCorrectUserLocationRef.current),
    });
    if (onCorrectUserLocationRef.current) {
      userMarker.on('dragend', () => {
        const p = userMarker.getLatLng();
        if (p && onCorrectUserLocationRef.current) {
          onCorrectUserLocationRef.current({ lat: p.lat, lng: p.lng });
        }
      });
    }
    userMarker.bindPopup(
      `<div style="font-family:Inter,sans-serif;font-size:12px;">
        <strong style="color:#102B46;">Your Exact Live Location</strong><br/>
        <span style="color:#475569;">${escapeHtml(userLocation.label || `${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}`)}</span><br/>
        <span style="color:#64748B;font-family:monospace;font-size:11px;">${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)}${userLocation.accuracy ? ` (±${userLocation.accuracy} m)` : ''}</span>
      </div>`
    );
    userMarker.addTo(userLayer);
  }, [userLocation]);

  // Allow clicking on view map to correct live spot when onCorrectUserLocation is provided
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'view' || !onCorrectUserLocation) return;

    const handleClick = (e) => {
      if (e.latlng && onCorrectUserLocationRef.current) {
        onCorrectUserLocationRef.current({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [mode, onCorrectUserLocation]);

  // Handle view-mode complaint markers
  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup || mode !== 'view') return;

    layerGroup.clearLayers();

    complaints.forEach((item) => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;
      const statusMeta = COMPLAINT_STATUSES[item.status] || COMPLAINT_STATUSES.REPORTED;
      const marker = L.marker([item.lat, item.lng], {
        icon: createPinIcon(statusMeta.markerColor),
      });

      const popupHtml = `
        <div style="min-width:210px;font-family:Inter,sans-serif;">
          <div style="font-size:11px;font-weight:700;color:#16A36A;margin-bottom:4px;">
            ${escapeHtml(item.complaintId)} • ${escapeHtml(statusMeta.label)}
          </div>
          <div style="font-size:14px;font-weight:700;color:#102B46;margin-bottom:4px;">
            ${escapeHtml(item.title)}
          </div>
          <div style="font-size:12px;color:#475569;margin-bottom:8px;">
            ${escapeHtml(item.category)} • ${escapeHtml(item.ward || 'Bengaluru')}
          </div>
          <div style="font-size:11px;color:#64748B;">
            ${escapeHtml(item.address)}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      if (onSelectComplaint) {
        marker.on('click', () => onSelectComplaint(item));
      }
      marker.addTo(layerGroup);
    });
  }, [complaints, mode, onSelectComplaint]);

  // Handle picker-mode interactive marker & click-to-pin
  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker') return;

    const handleMapClick = (e) => {
      if (onSelectPosition) {
        onSelectPosition({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    };

    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [mode, onSelectPosition]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || mode !== 'picker' || !selectedPosition) return;

    const { lat, lng } = selectedPosition;
    if (typeof lat !== 'number' || typeof lng !== 'number') return;

    if (!pickerMarkerRef.current) {
      const marker = L.marker([lat, lng], {
        icon: createPinIcon('#16A36A'),
        draggable: true,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        if (onSelectPosition) {
          onSelectPosition({ lat: pos.lat, lng: pos.lng });
        }
      });
      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng([lat, lng]);
    }

    map.setView([lat, lng], Math.max(map.getZoom(), 14), { animate: true });
  }, [mode, selectedPosition, onSelectPosition]);

  return (
    <div
      ref={containerRef}
      className="leaflet-map-container"
      style={{ height }}
    />
  );
}
