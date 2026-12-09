import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Navigation,
  Filter,
  MapPin,
  PlusCircle,
  Loader2,
  X,
  AlertCircle,
  ExternalLink,
  Map as MapIcon,
  Search,
} from 'lucide-react';
import IssueMap from '../components/IssueMap';
import GoogleMapView from '../components/GoogleMapView';
import ComplaintCard from '../components/ComplaintCard';
import {
  BENGALURU_AREAS,
  BENGALURU_CENTER,
  COMPLAINT_STATUSES,
  ISSUE_CATEGORIES,
} from '../data/bengaluruData';
import { getAllComplaints } from '../services/complaintService';
import {
  attachPlacesAutocomplete,
  getCachedLiveLocation,
  getGoogleMapsLink,
  hasGoogleMapsApiKey,
  reverseGeocode,
  searchPlaceOnMap,
  startLiveLocationWatch,
} from '../services/locationService';

function getDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function ExploreIssuesPage() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'ALL';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [wardFilter, setWardFilter] = useState('ALL');

  // Map provider ('google' | 'osm') & live location state
  const initialCached = useMemo(() => getCachedLiveLocation(), []);
  const [mapProvider, setMapProvider] = useState('google');
  const [mapCenter, setMapCenter] = useState(
    initialCached ? [initialCached.lat, initialCached.lng] : BENGALURU_CENTER
  );
  const [mapZoom, setMapZoom] = useState(initialCached ? 19 : 12);
  const [liveLocation, setLiveLocation] = useState(initialCached);
  const [liveTracking, setLiveTracking] = useState(false);
  const [followLive, setFollowLive] = useState(true);
  const [nearMeOnly, setNearMeOnly] = useState(false);
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsError, setGpsError] = useState('');

  // Street / Google Maps Link lookup
  const [placeQuery, setPlaceQuery] = useState('');
  const [searchingPlace, setSearchingPlace] = useState(false);
  const placeInputRef = useRef(null);
  const stopWatchRef = useRef(null);
  const followLiveRef = useRef(followLive);
  const lastCenteredRef = useRef(
    initialCached ? [initialCached.lat, initialCached.lng] : null
  );

  useEffect(() => {
    followLiveRef.current = followLive;
  }, [followLive]);

  const stopLiveWatch = () => {
    if (stopWatchRef.current) {
      stopWatchRef.current();
      stopWatchRef.current = null;
    }
    setLiveTracking(false);
  };

  const shouldPanMap = (lat, lng) => {
    if (!lastCenteredRef.current) return true;
    const dLat = Math.abs(lastCenteredRef.current[0] - lat);
    const dLng = Math.abs(lastCenteredRef.current[1] - lng);
    return dLat > 0.00014 || dLng > 0.00014; // ~15m threshold prevents iframe flicker
  };

  const beginLiveWatch = (showErrors = true) => {
    if (stopWatchRef.current) {
      stopWatchRef.current();
      stopWatchRef.current = null;
    }
    setLiveTracking(true);
    setDetectingGps(true);
    stopWatchRef.current = startLiveLocationWatch(
      (loc) => {
        setDetectingGps(false);
        setGpsError('');
        setLiveLocation(loc);
        if (followLiveRef.current && shouldPanMap(loc.lat, loc.lng)) {
          lastCenteredRef.current = [loc.lat, loc.lng];
          setMapCenter([loc.lat, loc.lng]);
          setMapZoom(loc.accuracy && loc.accuracy <= 150 ? 19 : 16);
        }
      },
      (err) => {
        setDetectingGps(false);
        setLiveTracking(false);
        if (showErrors) {
          setGpsError(err.message || 'Unable to stream live GPS position.');
        }
      }
    );
  };

  useEffect(() => {
    beginLiveWatch(false);
    return () => {
      if (stopWatchRef.current) stopWatchRef.current();
    };
  }, []);

  useEffect(() => {
    let cleanup = () => {};
    if (placeInputRef.current) {
      attachPlacesAutocomplete(placeInputRef.current, (place) => {
        setPlaceQuery(place.fullAddress);
        setLiveLocation({
          lat: place.lat,
          lng: place.lng,
          accuracy: null,
          source: 'manual',
          label: place.shortLabel,
          fullAddress: place.fullAddress,
          notice: 'Exact spot pinned from Google Places.',
        });
        setMapCenter([place.lat, place.lng]);
        setMapZoom(18);
        setWardFilter('ALL');
        setMapProvider('google');
      }).then((fn) => {
        cleanup = fn;
      });
    }
    return () => cleanup();
  }, []);

  useEffect(() => {
    let active = true;
    getAllComplaints()
      .then((data) => {
        if (active) setComplaints(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const bengaluruAreas = useMemo(
    () => BENGALURU_AREAS.filter((a) => a.group === 'Bengaluru Neighbourhoods'),
    []
  );
  const moreCities = useMemo(
    () => BENGALURU_AREAS.filter((a) => a.group === 'More Cities'),
    []
  );

  const handleWardChange = (selectedName) => {
    setWardFilter(selectedName);
    if (selectedName === 'ALL') {
      if (liveLocation) {
        setMapCenter([liveLocation.lat, liveLocation.lng]);
        setMapZoom(17);
      } else {
        setMapCenter(BENGALURU_CENTER);
        setMapZoom(12);
      }
      return;
    }

    const found = BENGALURU_AREAS.find((a) => a.name === selectedName);
    if (found) {
      setMapCenter([found.lat, found.lng]);
      setMapZoom(found.group === 'More Cities' ? 13 : 15);
    }
  };

  const handleUseLiveLocation = () => {
    setGpsError('');
    setWardFilter('ALL');
    setFollowLive(true);
    lastCenteredRef.current = null;
    beginLiveWatch(true);
  };

  const handleCorrectLiveSpot = async ({ lat, lng }) => {
    stopLiveWatch();
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));
    lastCenteredRef.current = [roundedLat, roundedLng];
    setMapCenter([roundedLat, roundedLng]);
    setMapZoom(18);
    setLiveLocation((prev) => ({
      ...(prev || {}),
      lat: roundedLat,
      lng: roundedLng,
      accuracy: 5,
      source: 'manual',
      label: `${roundedLat}, ${roundedLng}`,
      fullAddress: prev?.fullAddress || `Lat ${roundedLat}, Lng ${roundedLng}`,
      notice: 'Exact spot calibrated on map.',
      updatedAt: Date.now(),
      isLiveWatch: false,
    }));
    const geo = await reverseGeocode(roundedLat, roundedLng);
    if (geo) {
      setLiveLocation((prev) =>
        prev && prev.lat === roundedLat && prev.lng === roundedLng
          ? {
              ...prev,
              label: geo.shortLabel || `${roundedLat}, ${roundedLng}`,
              fullAddress: geo.fullAddress || `Lat ${roundedLat}, Lng ${roundedLng}`,
            }
          : prev
      );
    }
  };

  const handlePlaceSearch = async (e) => {
    e.preventDefault();
    if (!placeQuery.trim()) return;
    setGpsError('');
    setSearchingPlace(true);
    try {
      const found = await searchPlaceOnMap(placeQuery);
      if (!found) {
        setGpsError(
          'Could not find that street or Google Maps link. Try a landmark name, pincode, or paste a Google Maps URL.'
        );
        return;
      }
      setLiveLocation({
        lat: found.lat,
        lng: found.lng,
        accuracy: null,
        source: 'manual',
        label: found.shortLabel,
        fullAddress: found.fullAddress,
        notice: 'Location pinned from your street search / Google Maps link.',
      });
      setMapCenter([found.lat, found.lng]);
      setMapZoom(18);
      setWardFilter('ALL');
      setMapProvider('google');
    } finally {
      setSearchingPlace(false);
    }
  };

  const clearLiveLocation = () => {
    stopLiveWatch();
    setLiveLocation(null);
    setNearMeOnly(false);
    setGpsError('');
    if (wardFilter === 'ALL') {
      setMapCenter(BENGALURU_CENTER);
      setMapZoom(12);
    }
  };

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      const matchesCat = categoryFilter === 'ALL' || c.category === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchesWard = wardFilter === 'ALL' || c.ward === wardFilter;
      const matchesNearMe =
        !nearMeOnly ||
        !liveLocation ||
        (typeof c.lat === 'number' &&
          typeof c.lng === 'number' &&
          getDistanceKm(liveLocation.lat, liveLocation.lng, c.lat, c.lng) <= 10);

      return matchesCat && matchesStatus && matchesWard && matchesNearMe;
    });
  }, [complaints, categoryFilter, statusFilter, wardFilter, nearMeOnly, liveLocation]);

  const resetAllFilters = () => {
    setCategoryFilter('ALL');
    setStatusFilter('ALL');
    setWardFilter('ALL');
    setNearMeOnly(false);
    setLiveLocation(null);
    setPlaceQuery('');
    setGpsError('');
    setMapCenter(BENGALURU_CENTER);
    setMapZoom(12);
  };

  const activeLat = mapCenter[0];
  const activeLng = mapCenter[1];

  return (
    <div className="section-sm">
      <div className="container">
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            gap: '16px',
            marginBottom: '24px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span className="section-eyebrow">
              <MapPin size={14} /> Google Maps &amp; Interactive Civic Map
            </span>
            <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.3rem)' }}>Explore Civic Issues</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
              Locate where you are standing on Google Maps, search a street, or paste any Google
              Maps location link.
            </p>
          </div>
          <Link to="/report" className="btn btn-primary">
            <PlusCircle size={17} /> Report New Issue
          </Link>
        </div>

        {/* Filters & Location Bar */}
        <div className="card card-body" style={{ marginBottom: '24px' }}>
          <div className="grid-4" style={{ gap: '14px' }}>
            <div>
              <label className="form-label">Exact Live Location</label>
              {!liveLocation ? (
                <button
                  type="button"
                  onClick={handleUseLiveLocation}
                  disabled={detectingGps}
                  className="btn btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  {detectingGps ? (
                    <>
                      <Loader2 size={16} className="spin" /> Locating Exact Spot...
                    </>
                  ) : (
                    <>
                      <Navigation size={16} /> Locate Where I Am
                    </>
                  )}
                </button>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    padding: '9px 12px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--green-soft)',
                    border: '1.5px solid var(--green)',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    color: '#166534',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                    title={liveLocation.fullAddress || liveLocation.label}
                  >
                    <Navigation size={14} /> {liveLocation.label}
                  </span>
                  <button
                    type="button"
                    onClick={clearLiveLocation}
                    aria-label="Clear live location"
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#166534',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      padding: '2px',
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="form-label" htmlFor="explore-cat">
                Category
              </label>
              <select
                id="explore-cat"
                className="form-control"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="ALL">All Categories</option>
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="explore-status">
                Status
              </label>
              <select
                id="explore-status"
                className="form-control"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="ALL">All Statuses</option>
                {Object.values(COMPLAINT_STATUSES).map((st) => (
                  <option key={st.key} value={st.key}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="form-label" htmlFor="explore-ward">
                City / Area / Ward
              </label>
              <select
                id="explore-ward"
                className="form-control"
                value={wardFilter}
                onChange={(e) => handleWardChange(e.target.value)}
              >
                <option value="ALL">All Cities &amp; Areas</option>
                <optgroup label="Bengaluru Neighbourhoods">
                  {bengaluruAreas.map((area) => (
                    <option key={area.name} value={area.name}>
                      {area.name}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="More Cities">
                  {moreCities.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>
          </div>

          {/* Street Search / Google Maps Link Bar */}
          <form
            onSubmit={handlePlaceSearch}
            style={{
              display: 'flex',
              gap: '10px',
              marginTop: '14px',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <Search
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '12px', top: '13px' }}
              />
              <input
                ref={placeInputRef}
                type="text"
                className="form-control"
                style={{ paddingLeft: '36px' }}
                placeholder="Type your exact street/landmark OR paste a Google Maps link / coordinates..."
                value={placeQuery}
                onChange={(e) => setPlaceQuery(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-navy" disabled={searchingPlace}>
              {searchingPlace ? 'Pinning...' : 'Pin on Google Map'}
            </button>
          </form>

          {liveLocation && (
            <div
              className={
                liveLocation.source === 'ip' ? 'alert alert-info' : 'alert alert-success'
              }
              style={{
                marginTop: '14px',
                marginBottom: 0,
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {liveTracking && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '2px 8px',
                        borderRadius: '999px',
                        background: '#16A36A',
                        color: '#FFFFFF',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                      }}
                    >
                      LIVE GPS
                    </span>
                  )}
                  <span>
                    {liveLocation.source === 'gps'
                      ? `Exact GPS Location Locked${
                          liveLocation.accuracy ? ` (±${liveLocation.accuracy} m)` : ''
                        }`
                      : liveLocation.source === 'wifi'
                      ? `Browser Wi-Fi Location Locked${
                          liveLocation.accuracy ? ` (±${liveLocation.accuracy} m)` : ''
                        }`
                      : liveLocation.source === 'manual'
                      ? 'Exact Street / Google Maps Spot Pinned'
                      : 'Approximate ISP City Location'}
                  </span>
                  {liveLocation.updatedAt && (
                    <span style={{ fontSize: '0.76rem', fontWeight: 500, opacity: 0.8 }}>
                      • Updated {new Date(liveLocation.updatedAt).toLocaleTimeString('en-IN')}
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {liveLocation.source !== 'manual' && liveLocation.source !== 'ip' && (
                    <button
                      type="button"
                      onClick={() => (liveTracking ? stopLiveWatch() : beginLiveWatch(true))}
                      className={`btn btn-sm ${liveTracking ? 'btn-navy' : 'btn-outline'}`}
                    >
                      {liveTracking ? 'Pause Live GPS' : 'Resume Live GPS'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setMapProvider('osm')}
                    className="btn btn-outline btn-sm"
                    title="Click or drag your blue dot directly on the map to adjust exact position"
                  >
                    Correct Exact Spot
                  </button>
                  <Link
                    to={`/report?lat=${liveLocation.lat}&lng=${liveLocation.lng}&address=${encodeURIComponent(
                      liveLocation.fullAddress || liveLocation.label || ''
                    )}`}
                    className="btn btn-primary btn-sm"
                  >
                    <PlusCircle size={13} /> Report Here
                  </Link>
                  <a
                    href={getGoogleMapsLink(liveLocation.lat, liveLocation.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    Open in Google Maps <ExternalLink size={13} />
                  </a>
                </div>
              </div>
              <div style={{ fontSize: '0.84rem' }}>
                <strong>Address:</strong> {liveLocation.fullAddress} ({liveLocation.lat},{' '}
                {liveLocation.lng})
              </div>
              {liveLocation.notice && (
                <div style={{ fontSize: '0.8rem', opacity: 0.92 }}>{liveLocation.notice}</div>
              )}
              <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', marginTop: '2px' }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '7px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={nearMeOnly}
                    onChange={(e) => setNearMeOnly(e.target.checked)}
                  />
                  Only show issues within 10 km of this location
                </label>
                {liveTracking && (
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={followLive}
                      onChange={(e) => setFollowLive(e.target.checked)}
                    />
                    Auto-follow my movement on map
                  </label>
                )}
              </div>
            </div>
          )}

          {gpsError && (
            <div className="alert alert-error" style={{ marginTop: '14px', marginBottom: 0 }}>
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
              <span>{gpsError}</span>
            </div>
          )}

          {/* Map Provider Switcher & Legend */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '16px',
              paddingTop: '14px',
              borderTop: '1px solid var(--border)',
              flexWrap: 'wrap',
              gap: '12px',
              fontSize: '0.84rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMapProvider('google')}
                className={`btn btn-sm ${mapProvider === 'google' ? 'btn-navy' : 'btn-outline'}`}
              >
                <MapPin size={14} /> Google Maps View
              </button>
              <button
                type="button"
                onClick={() => setMapProvider('osm')}
                className={`btn btn-sm ${mapProvider === 'osm' ? 'btn-navy' : 'btn-outline'}`}
              >
                <MapIcon size={14} /> Interactive Issue Pins
              </button>
              <a
                href={getGoogleMapsLink(activeLat, activeLng)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline btn-sm"
              >
                Open in Google Maps <ExternalLink size={13} />
              </a>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              {mapProvider === 'osm' && (
                <>
                  <span
                    style={{
                      fontWeight: 600,
                      color: 'var(--navy)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <Filter size={13} />
                  </span>
                  {Object.values(COMPLAINT_STATUSES).map((st) => (
                    <span
                      key={st.key}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
                    >
                      <span
                        style={{
                          width: '9px',
                          height: '9px',
                          borderRadius: '50%',
                          background: st.markerColor,
                        }}
                      />
                      {st.label}
                    </span>
                  ))}
                </>
              )}
              <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>
                Showing {filtered.length} of {complaints.length} issues
              </span>
            </div>
          </div>
        </div>

        {/* Map View */}
        <div className="card" style={{ padding: '10px', marginBottom: '32px' }}>
          {mapProvider === 'google' ? (
            <GoogleMapView
              lat={activeLat}
              lng={activeLng}
              zoom={mapZoom}
              height="440px"
              complaints={filtered}
              userLocation={liveLocation}
              draggable={hasGoogleMapsApiKey}
              onPositionChange={handleCorrectLiveSpot}
            />
          ) : (
            <IssueMap
              mode="view"
              complaints={filtered}
              center={mapCenter}
              zoom={mapZoom}
              userLocation={liveLocation}
              onCorrectUserLocation={handleCorrectLiveSpot}
              height="440px"
            />
          )}
        </div>

        {/* Matching Complaints Grid */}
        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading civic issues...</p>
        ) : filtered.length === 0 ? (
          <div className="card card-body" style={{ textAlign: 'center', padding: '44px 20px' }}>
            <h3 style={{ marginBottom: '8px' }}>No matching complaints found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '18px' }}>
              Try clearing your filters or selecting another city or area.
            </p>
            <button type="button" className="btn btn-outline" onClick={resetAllFilters}>
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filtered.map((complaint) => (
              <ComplaintCard key={complaint.id} complaint={complaint} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
