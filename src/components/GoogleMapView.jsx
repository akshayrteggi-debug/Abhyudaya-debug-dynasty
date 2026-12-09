import { useEffect, useRef, useState } from 'react';
import { Crosshair, Info } from 'lucide-react';
import { COMPLAINT_STATUSES } from '../data/bengaluruData';
import {
  getGoogleMapsApiKey,
  getGoogleMapsEmbedUrl,
  hasGoogleMapsApiKey,
  loadGoogleMapsSdk,
} from '../services/locationService';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createGooglePinDataUrl(color = '#16A36A') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="42" viewBox="0 0 30 40">
    <path d="M15 0C6.716 0 0 6.716 0 15c0 10.688 15 25 15 25s15-14.312 15-25C30 6.716 23.284 0 15 0z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="15" cy="14" r="5.5" fill="#FFFFFF"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export default function GoogleMapView({
  lat = 12.9716,
  lng = 77.5946,
  zoom = 17,
  height = '440px',
  draggable = false,
  onPositionChange = null,
  complaints = [],
  userLocation = null,
  onSelectComplaint = null,
}) {
  const [mapType, setMapType] = useState('m'); // 'm' = roadmap, 'k' = satellite
  const [sdkReady, setSdkReady] = useState(false);
  const [sdkError, setSdkError] = useState(false);

  const mapContainerRef = useRef(null);
  const gmapRef = useRef(null);
  const markerRef = useRef(null);
  const complaintMarkersRef = useRef([]);
  const userMarkerRef = useRef(null);
  const userCircleRef = useRef(null);
  const infoWindowRef = useRef(null);

  const onPositionChangeRef = useRef(onPositionChange);
  const onSelectComplaintRef = useRef(onSelectComplaint);
  const draggableRef = useRef(draggable);

  useEffect(() => {
    onPositionChangeRef.current = onPositionChange;
  }, [onPositionChange]);

  useEffect(() => {
    onSelectComplaintRef.current = onSelectComplaint;
  }, [onSelectComplaint]);

  useEffect(() => {
    draggableRef.current = draggable;
    if (markerRef.current) {
      markerRef.current.setDraggable(draggable);
    }
  }, [draggable]);

  useEffect(() => {
    if (!hasGoogleMapsApiKey || !mapContainerRef.current) return;

    let cancelled = false;
    loadGoogleMapsSdk(getGoogleMapsApiKey())
      .then((maps) => {
        if (cancelled || !mapContainerRef.current) return;

        if (!gmapRef.current) {
          const map = new maps.Map(mapContainerRef.current, {
            center: { lat, lng },
            zoom,
            mapTypeId: mapType === 'k' ? 'hybrid' : 'roadmap',
            streetViewControl: true,
            fullscreenControl: true,
            mapTypeControl: false,
            gestureHandling: 'greedy',
          });

          const marker = new maps.Marker({
            position: { lat, lng },
            map: draggableRef.current || complaints.length === 0 ? map : null,
            draggable: draggableRef.current,
            title: draggableRef.current
              ? 'Drag or click map to set exact spot'
              : 'Selected Location',
            icon: {
              url: createGooglePinDataUrl('#16A36A'),
              scaledSize: new maps.Size(32, 42),
              anchor: new maps.Point(16, 42),
            },
          });

          marker.addListener('dragend', () => {
            if (!draggableRef.current) return;
            const p = marker.getPosition();
            if (p && onPositionChangeRef.current) {
              onPositionChangeRef.current({
                lat: Number(p.lat().toFixed(6)),
                lng: Number(p.lng().toFixed(6)),
              });
            }
          });

          map.addListener('click', (e) => {
            if (!draggableRef.current || !e.latLng) return;
            const nextPos = {
              lat: Number(e.latLng.lat().toFixed(6)),
              lng: Number(e.latLng.lng().toFixed(6)),
            };
            marker.setPosition(nextPos);
            marker.setMap(map);
            if (onPositionChangeRef.current) {
              onPositionChangeRef.current(nextPos);
            }
          });

          infoWindowRef.current = new maps.InfoWindow();
          gmapRef.current = map;
          markerRef.current = marker;
          setSdkReady(true);
        }
      })
      .catch(() => {
        if (!cancelled) setSdkError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Update Google Map center, marker & mapType when props change
  useEffect(() => {
    const map = gmapRef.current;
    const marker = markerRef.current;
    if (!sdkReady || !map || !marker || !window.google?.maps) return;

    map.panTo({ lat, lng });
    map.setZoom(zoom);
    map.setMapTypeId(mapType === 'k' ? 'hybrid' : 'roadmap');
    marker.setPosition({ lat, lng });
    marker.setMap(draggable || complaints.length === 0 ? map : null);
  }, [sdkReady, lat, lng, zoom, mapType, draggable, complaints.length]);

  // Render live user location blue dot & GPS accuracy radius circle
  useEffect(() => {
    const map = gmapRef.current;
    if (!sdkReady || !map || !window.google?.maps) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.setMap(null);
      userMarkerRef.current = null;
    }
    if (userCircleRef.current) {
      userCircleRef.current.setMap(null);
      userCircleRef.current = null;
    }

    if (
      !userLocation ||
      typeof userLocation.lat !== 'number' ||
      typeof userLocation.lng !== 'number'
    ) {
      return;
    }

    const pos = { lat: userLocation.lat, lng: userLocation.lng };
    const radiusMeters = Math.min(Math.max(userLocation.accuracy || 50, 15), 800);

    userCircleRef.current = new window.google.maps.Circle({
      map,
      center: pos,
      radius: radiusMeters,
      fillColor: '#3B82F6',
      fillOpacity: 0.14,
      strokeColor: '#2563EB',
      strokeOpacity: 0.6,
      strokeWeight: 1.5,
      clickable: false,
    });

    userMarkerRef.current = new window.google.maps.Marker({
      map,
      position: pos,
      title: `Your Location (${userLocation.lat.toFixed(6)}, ${userLocation.lng.toFixed(6)})`,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 7,
        fillColor: '#2563EB',
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2.5,
      },
      zIndex: 999,
    });
  }, [sdkReady, userLocation]);

  // Render complaint markers in JS SDK mode
  useEffect(() => {
    const map = gmapRef.current;
    if (!sdkReady || !map || !window.google?.maps) return;

    complaintMarkersRef.current.forEach((m) => m.setMap(null));
    complaintMarkersRef.current = [];

    complaints.forEach((item) => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;
      const statusMeta = COMPLAINT_STATUSES[item.status] || COMPLAINT_STATUSES.REPORTED;

      const m = new window.google.maps.Marker({
        position: { lat: item.lat, lng: item.lng },
        map,
        title: `${item.complaintId}: ${item.title}`,
        icon: {
          url: createGooglePinDataUrl(statusMeta.markerColor),
          scaledSize: new window.google.maps.Size(30, 40),
          anchor: new window.google.maps.Point(15, 40),
        },
      });

      m.addListener('click', () => {
        if (infoWindowRef.current) {
          infoWindowRef.current.setContent(
            `<div style="font-family:Inter,sans-serif;max-width:230px;">
              <div style="font-size:11px;font-weight:700;color:#16A36A;">
                ${escapeHtml(item.complaintId)} • ${escapeHtml(statusMeta.label)}
              </div>
              <div style="font-size:13px;font-weight:700;color:#102B46;margin:3px 0;">
                ${escapeHtml(item.title)}
              </div>
              <div style="font-size:11px;color:#64748B;margin-bottom:3px;">
                ${escapeHtml(item.category)} • ${escapeHtml(item.ward || 'Bengaluru')}
              </div>
              <div style="font-size:12px;color:#475569;">${escapeHtml(item.address)}</div>
            </div>`
          );
          infoWindowRef.current.open(map, m);
        }
        if (onSelectComplaintRef.current) {
          onSelectComplaintRef.current(item);
        }
      });

      complaintMarkersRef.current.push(m);
    });
  }, [sdkReady, complaints]);

  const handleRecenter = () => {
    const map = gmapRef.current;
    if (!map) return;
    map.panTo({ lat, lng });
    map.setZoom(Math.max(zoom, 18));
  };

  const usingSdk = hasGoogleMapsApiKey && !sdkError;

  return (
    <div style={{ position: 'relative' }}>
      {userLocation &&
        typeof userLocation.lat === 'number' &&
        typeof userLocation.lng === 'number' && (
          <div
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              zIndex: 10,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'rgba(16, 43, 70, 0.92)',
              color: '#FFFFFF',
              padding: '6px 11px',
              borderRadius: '999px',
              fontSize: '0.75rem',
              fontWeight: 600,
              boxShadow: 'var(--shadow-sm)',
              maxWidth: 'calc(100% - 210px)',
            }}
          >
            <span
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: userLocation.isLiveWatch ? '#22C55E' : '#60A5FA',
                boxShadow: userLocation.isLiveWatch
                  ? '0 0 0 3px rgba(34, 197, 94, 0.35)'
                  : '0 0 0 3px rgba(96, 165, 250, 0.3)',
                flexShrink: 0,
              }}
            />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontFamily: 'monospace',
              }}
              title={userLocation.fullAddress || userLocation.label}
            >
              {userLocation.isLiveWatch ? 'LIVE ' : ''}
              {userLocation.lat.toFixed(6)}, {userLocation.lng.toFixed(6)}
              {userLocation.accuracy ? ` (±${userLocation.accuracy}m)` : ''}
            </span>
          </div>
        )}

      <div
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 10,
          display: 'flex',
          gap: '6px',
          background: 'rgba(255,255,255,0.95)',
          padding: '4px',
          borderRadius: '10px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border)',
        }}
      >
        {usingSdk && (
          <button
            type="button"
            onClick={handleRecenter}
            title="Zoom to exact pinned coordinates"
            className="btn btn-sm btn-outline"
            style={{ padding: '4px 9px', fontSize: '0.78rem' }}
          >
            <Crosshair size={13} /> Center
          </button>
        )}
        <button
          type="button"
          onClick={() => setMapType('m')}
          className={`btn btn-sm ${mapType === 'm' ? 'btn-navy' : 'btn-outline'}`}
          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
        >
          Street Map
        </button>
        <button
          type="button"
          onClick={() => setMapType('k')}
          className={`btn btn-sm ${mapType === 'k' ? 'btn-navy' : 'btn-outline'}`}
          style={{ padding: '4px 10px', fontSize: '0.78rem' }}
        >
          Satellite
        </button>
      </div>

      {usingSdk && draggable && (
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            zIndex: 10,
            background: 'rgba(16, 43, 70, 0.9)',
            color: '#FFFFFF',
            padding: '5px 11px',
            borderRadius: '999px',
            fontSize: '0.76rem',
            fontWeight: 600,
            pointerEvents: 'none',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          Click anywhere or drag pin for exact spot
        </div>
      )}

      {usingSdk ? (
        <div
          ref={mapContainerRef}
          style={{
            width: '100%',
            height,
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid var(--border)',
          }}
        />
      ) : (
        <div style={{ position: 'relative' }}>
          <iframe
            title="Google Maps View"
            src={getGoogleMapsEmbedUrl(lat, lng, zoom, mapType)}
            style={{
              width: '100%',
              height,
              border: '1px solid var(--border)',
              borderRadius: '12px',
              display: 'block',
            }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          {draggable && (
            <div
              style={{
                marginTop: '8px',
                padding: '8px 12px',
                borderRadius: '10px',
                background: '#EFF6FF',
                border: '1px solid #BFDBFE',
                color: '#1E3A8A',
                fontSize: '0.79rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
              }}
            >
              <Info size={15} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>
                Google Maps is in preview mode. Use <strong>Detect My Location</strong>,{' '}
                <strong>Pin Spot</strong> (street or Google Maps URL),{' '}
                <strong>Adjust Pin</strong>, or enter exact coordinates below. To drag pins directly
                on Google Maps, add <code>VITE_GOOGLE_MAPS_API_KEY</code> to <code>.env</code>.
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
