import { useState, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Camera,
  MapPin,
  Navigation,
  UploadCloud,
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Loader2,
  LayoutDashboard,
  Search,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import IssueMap from '../components/IssueMap';
import GoogleMapView from '../components/GoogleMapView';
import { BENGALURU_AREAS, BENGALURU_CENTER, ISSUE_CATEGORIES } from '../data/bengaluruData';
import { createComplaint } from '../services/complaintService';
import {
  attachPlacesAutocomplete,
  detectExactLocation,
  getGoogleMapsLink,
  reverseGeocode,
  searchPlaceOnMap,
} from '../services/locationService';

export default function ReportIssuePage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const fileInputRef = useRef(null);
  const placeInputRef = useRef(null);

  const initialLat = Number(searchParams.get('lat'));
  const initialLng = Number(searchParams.get('lng'));
  const hasQueryCoords =
    Number.isFinite(initialLat) &&
    Number.isFinite(initialLng) &&
    searchParams.get('lat') !== null &&
    searchParams.get('lng') !== null;

  const [category, setCategory] = useState('Road pothole');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ward, setWard] = useState('Indiranagar');
  const [address, setAddress] = useState(searchParams.get('address') || '');
  const [position, setPosition] = useState({
    lat: hasQueryCoords ? Number(initialLat.toFixed(6)) : BENGALURU_CENTER[0],
    lng: hasQueryCoords ? Number(initialLng.toFixed(6)) : BENGALURU_CENTER[1],
  });

  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsStatus, setGpsStatus] = useState(
    hasQueryCoords
      ? `Pre-filled from your live location (${initialLat.toFixed(6)}, ${initialLng.toFixed(6)})`
      : ''
  );
  const [userLocation, setUserLocation] = useState(
    hasQueryCoords
      ? {
          lat: Number(initialLat.toFixed(6)),
          lng: Number(initialLng.toFixed(6)),
          label: searchParams.get('address') || 'Live Location',
        }
      : null
  );
  const [coordInput, setCoordInput] = useState(
    hasQueryCoords
      ? `${initialLat.toFixed(6)}, ${initialLng.toFixed(6)}`
      : `${BENGALURU_CENTER[0].toFixed(6)}, ${BENGALURU_CENTER[1].toFixed(6)}`
  );
  const [mapView, setMapView] = useState('google');
  const [placeLookup, setPlaceLookup] = useState('');
  const [searchingPlace, setSearchingPlace] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [submittedComplaint, setSubmittedComplaint] = useState(null);
  const [copied, setCopied] = useState(false);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (JPG, PNG, or WEBP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Photograph size must be under 5 MB.');
      return;
    }

    setError('');
    setPhotoFile(file);
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleWardChange = (selectedWard) => {
    setWard(selectedWard);
    const areaObj = BENGALURU_AREAS.find((a) => a.name === selectedWard);
    if (areaObj) {
      setPosition({ lat: areaObj.lat, lng: areaObj.lng });
      setCoordInput(`${areaObj.lat.toFixed(6)}, ${areaObj.lng.toFixed(6)}`);
    }
  };

  useEffect(() => {
    setCoordInput(`${position.lat.toFixed(6)}, ${position.lng.toFixed(6)}`);
  }, [position.lat, position.lng]);

  useEffect(() => {
    let cleanup = () => {};
    if (placeInputRef.current) {
      attachPlacesAutocomplete(placeInputRef.current, (place) => {
        setPosition({ lat: place.lat, lng: place.lng });
        setAddress(place.fullAddress);
        setPlaceLookup(place.fullAddress);
        if (place.wardGuess) {
          const match = BENGALURU_AREAS.find(
            (a) => a.name.toLowerCase() === place.wardGuess.toLowerCase()
          );
          if (match) setWard(match.name);
        }
        setGpsStatus(`Google Places exact spot pinned (${place.lat}, ${place.lng})`);
        setMapView('google');
      }).then((fn) => {
        cleanup = fn;
      });
    }
    return () => cleanup();
  }, []);

  const handleDetectLocation = async () => {
    setError('');
    setGpsStatus('');
    setDetectingGps(true);

    try {
      const loc = await detectExactLocation();
      setPosition({ lat: loc.lat, lng: loc.lng });
      setUserLocation(loc);
      if (loc.fullAddress) {
        setAddress(loc.fullAddress);
      }
      if (loc.wardGuess) {
        const match = BENGALURU_AREAS.find(
          (a) => a.name.toLowerCase() === loc.wardGuess.toLowerCase()
        );
        if (match) setWard(match.name);
      }
      setGpsStatus(
        loc.source === 'gps'
          ? `Exact GPS location locked (${loc.lat}, ${loc.lng}${
              loc.accuracy ? `, ±${loc.accuracy} m` : ''
            })`
          : `${loc.notice || 'Approximate location detected'} (${loc.lat}, ${loc.lng})`
      );
      setMapView('google');
    } catch (err) {
      setError(
        err.message ||
          'Unable to detect GPS location right now. Switch to Adjust Pin to set your spot.'
      );
    } finally {
      setDetectingGps(false);
    }
  };

  const handleMapSelect = async ({ lat, lng }) => {
    const roundedLat = Number(lat.toFixed(6));
    const roundedLng = Number(lng.toFixed(6));
    setPosition({ lat: roundedLat, lng: roundedLng });
    setGpsStatus(`Map pin updated: ${roundedLat}, ${roundedLng}`);
    const geo = await reverseGeocode(roundedLat, roundedLng);
    if (geo?.fullAddress) {
      setAddress(geo.fullAddress);
    }
  };

  const handlePlaceLookup = async () => {
    if (!placeLookup.trim()) return;
    setError('');
    setSearchingPlace(true);
    try {
      const found = await searchPlaceOnMap(placeLookup);
      if (!found) {
        setError('Could not find that street or Google Maps link. Try a nearby landmark or paste a Google Maps URL.');
        return;
      }
      setPosition({ lat: found.lat, lng: found.lng });
      setAddress(found.fullAddress);
      if (found.wardGuess) {
        const match = BENGALURU_AREAS.find(
          (a) => a.name.toLowerCase() === found.wardGuess.toLowerCase()
        );
        if (match) setWard(match.name);
      }
      setGpsStatus(`Google Maps spot pinned (${found.lat}, ${found.lng})`);
    } finally {
      setSearchingPlace(false);
    }
  };

  const handleApplyExactCoords = async () => {
    const found = await searchPlaceOnMap(coordInput);
    if (!found) {
      setError('Enter valid coordinates like 12.971599, 77.594566 or a Google Maps URL.');
      return;
    }
    setError('');
    setPosition({ lat: found.lat, lng: found.lng });
    if (found.fullAddress && found.fullAddress !== `${found.lat}, ${found.lng}`) {
      setAddress(found.fullAddress);
    }
    setGpsStatus(`Exact coordinates pinned (${found.lat}, ${found.lng})`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // 1. Validate all required fields
    if (!category) {
      setError('Please select an issue category.');
      return;
    }
    if (title.trim().length < 5) {
      setError('Please provide a clear issue title (at least 5 characters).');
      return;
    }
    if (description.trim().length < 15) {
      setError('Please describe the civic issue in detail (at least 15 characters).');
      return;
    }
    if (!photoFile) {
      setError('Please upload a photograph of the issue before submitting.');
      return;
    }
    if (address.trim().length < 5) {
      setError('Please enter the street address/landmark or click "Detect My Location".');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createComplaint({
        user,
        category,
        title,
        description,
        address,
        ward,
        lat: position.lat,
        lng: position.lng,
        photoFile,
      });
      setSubmittedComplaint(created);
    } catch (err) {
      setError(err.message || 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const copyComplaintId = async () => {
    if (!submittedComplaint?.complaintId) return;
    try {
      await navigator.clipboard.writeText(submittedComplaint.complaintId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may not be permitted in some contexts
    }
  };

  // 8. Success confirmation screen with unique complaint ID
  if (submittedComplaint) {
    return (
      <div className="section-sm">
        <div className="container" style={{ maxWidth: '680px' }}>
          <div className="card card-body fade-in-up" style={{ textAlign: 'center', padding: '42px 28px' }}>
            <div
              style={{
                width: '72px',
                height: '72px',
                borderRadius: '50%',
                background: 'var(--green-soft)',
                color: 'var(--green)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 18px',
              }}
            >
              <CheckCircle2 size={38} />
            </div>

            <h1 style={{ fontSize: '1.85rem', marginBottom: '8px' }}>
              Complaint Submitted Successfully!
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Your civic report has been logged with status <strong>REPORTED</strong> and routed to
              the NammaFix Bengaluru Admin Dashboard.
            </p>

            <div
              style={{
                background: 'var(--bg-light)',
                border: '1.5px dashed var(--green)',
                borderRadius: '14px',
                padding: '18px',
                marginBottom: '24px',
              }}
            >
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                YOUR UNIQUE COMPLAINT ID
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  marginTop: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-heading)',
                    fontSize: '1.8rem',
                    fontWeight: 800,
                    color: 'var(--navy)',
                    letterSpacing: '0.03em',
                  }}
                >
                  {submittedComplaint.complaintId}
                </span>
                <button
                  type="button"
                  onClick={copyComplaintId}
                  className="btn btn-outline btn-sm"
                >
                  {copied ? <Check size={15} color="#16A36A" /> : <Copy size={15} />}
                  {copied ? 'Copied!' : 'Copy ID'}
                </button>
              </div>
            </div>

            <div
              style={{
                textAlign: 'left',
                background: 'var(--white)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '26px',
                fontSize: '0.9rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
              }}
            >
              <div><strong>Title:</strong> {submittedComplaint.title}</div>
              <div><strong>Category:</strong> {submittedComplaint.category}</div>
              <div><strong>Location:</strong> {submittedComplaint.address} ({submittedComplaint.ward})</div>
              <div><strong>Submitted On:</strong> {new Date(submittedComplaint.createdAt).toLocaleString('en-IN')}</div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <Link
                to={`/track?id=${encodeURIComponent(submittedComplaint.complaintId)}`}
                className="btn btn-primary"
              >
                <Search size={17} /> Track Complaint
              </Link>
              <Link to="/citizen/dashboard" className="btn btn-navy">
                <LayoutDashboard size={17} /> Go to Citizen Dashboard
              </Link>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => {
                  setSubmittedComplaint(null);
                  setTitle('');
                  setDescription('');
                  setAddress('');
                  clearPhoto();
                }}
              >
                Report Another Issue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section-sm">
      <div className="container" style={{ maxWidth: '980px' }}>
        <div style={{ marginBottom: '26px' }}>
          <span className="section-eyebrow">
            <Camera size={14} /> Citizen Issue Submission
          </span>
          <h1 style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)' }}>Report a Civic Issue</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '4px' }}>
            Upload a photo, pin the exact Bengaluru street spot, and get an instant tracking ID.
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid-2" style={{ alignItems: 'start', gap: '24px' }}>
          {/* Left Column: Issue Details & Photo */}
          <div className="card card-body">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '18px' }}>1. Issue Details &amp; Photo</h2>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-category">
                Issue Category <span className="req">*</span>
              </label>
              <select
                id="issue-category"
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
              >
                {ISSUE_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-title">
                Issue Title <span className="req">*</span>
              </label>
              <input
                id="issue-title"
                type="text"
                className="form-control"
                placeholder="e.g. Deep pothole near Indiranagar Metro pillar"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-desc">
                Detailed Description <span className="req">*</span>
              </label>
              <textarea
                id="issue-desc"
                className="form-control"
                placeholder="Describe severity, nearby landmark, and safety impact for pedestrians or motorists..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">
                Upload Photograph <span className="req">*</span>
              </label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />

              {!photoPreview ? (
                <div
                  className="upload-zone"
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                  }}
                >
                  <UploadCloud size={34} color="#16A36A" style={{ margin: '0 auto 10px' }} />
                  <div style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '4px' }}>
                    Click to upload issue photograph
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Supports JPG, PNG, WEBP up to 5 MB
                  </div>
                </div>
              ) : (
                <div style={{ position: 'relative' }}>
                  <img
                    src={photoPreview}
                    alt="Issue preview"
                    style={{
                      width: '100%',
                      height: '230px',
                      objectFit: 'cover',
                      borderRadius: '12px',
                      border: '1px solid var(--border)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={clearPhoto}
                    aria-label="Remove photograph"
                    style={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      background: 'rgba(15, 23, 42, 0.8)',
                      color: '#FFFFFF',
                      border: 'none',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <X size={17} />
                  </button>
                  <div style={{ fontSize: '0.8rem', color: 'var(--green)', fontWeight: 600, marginTop: '8px' }}>
                    Photo ready: {photoFile?.name}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Location & Map Pin */}
          <div className="card card-body">
            <h2 style={{ fontSize: '1.2rem', marginBottom: '18px' }}>2. Street Location &amp; GPS Pin</h2>

            <div className="form-group">
              <label className="form-label" htmlFor="issue-ward">
                City / Area / Ward
              </label>
              <select
                id="issue-ward"
                className="form-control"
                value={ward}
                onChange={(e) => handleWardChange(e.target.value)}
              >
                <optgroup label="Bengaluru Neighbourhoods">
                  {BENGALURU_AREAS.filter((a) => a.group === 'Bengaluru Neighbourhoods').map(
                    (area) => (
                      <option key={area.name} value={area.name}>
                        {area.name}
                      </option>
                    )
                  )}
                </optgroup>
                <optgroup label="More Cities">
                  {BENGALURU_AREAS.filter((a) => a.group === 'More Cities').map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="form-group">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  marginBottom: '6px',
                  flexWrap: 'wrap',
                }}
              >
                <label className="form-label" htmlFor="issue-address" style={{ marginBottom: 0 }}>
                  Location / Street Address <span className="req">*</span>
                </label>
                <button
                  type="button"
                  onClick={handleDetectLocation}
                  disabled={detectingGps}
                  className="btn btn-outline btn-sm"
                >
                  {detectingGps ? (
                    <>
                      <Loader2 size={14} className="spin" /> Detecting GPS...
                    </>
                  ) : (
                    <>
                      <Navigation size={14} color="#16A36A" /> Detect My Location
                    </>
                  )}
                </button>
              </div>
              <textarea
                id="issue-address"
                className="form-control"
                style={{ minHeight: '78px' }}
                placeholder="e.g. 12th Main Road, Near Metro Station, Indiranagar, Bengaluru"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
              {gpsStatus && (
                <div style={{ fontSize: '0.8rem', color: 'var(--green)', fontWeight: 600, marginTop: '6px' }}>
                  <MapPin size={13} style={{ display: 'inline', verticalAlign: 'middle' }} /> {gpsStatus}
                </div>
              )}
            </div>

            <div className="form-group">
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  marginBottom: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <label className="form-label" style={{ marginBottom: 0 }}>
                  Map Location Preview
                </label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => setMapView('google')}
                    className={`btn btn-sm ${mapView === 'google' ? 'btn-navy' : 'btn-outline'}`}
                  >
                    Google Maps
                  </button>
                  <button
                    type="button"
                    onClick={() => setMapView('picker')}
                    className={`btn btn-sm ${mapView === 'picker' ? 'btn-navy' : 'btn-outline'}`}
                  >
                    Adjust Pin
                  </button>
                  <a
                    href={getGoogleMapsLink(position.lat, position.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    Open Google Maps <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <input
                  ref={placeInputRef}
                  type="text"
                  className="form-control"
                  style={{ flex: '1 1 200px' }}
                  placeholder="Search street/landmark or paste Google Maps link..."
                  value={placeLookup}
                  onChange={(e) => setPlaceLookup(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handlePlaceLookup();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handlePlaceLookup}
                  disabled={searchingPlace}
                  className="btn btn-outline btn-sm"
                >
                  {searchingPlace ? 'Finding...' : 'Pin Spot'}
                </button>
              </div>

              {mapView === 'google' ? (
                <GoogleMapView
                  lat={position.lat}
                  lng={position.lng}
                  zoom={18}
                  height="255px"
                  draggable
                  userLocation={userLocation}
                  onPositionChange={handleMapSelect}
                />
              ) : (
                <IssueMap
                  mode="picker"
                  selectedPosition={position}
                  onSelectPosition={handleMapSelect}
                  center={[position.lat, position.lng]}
                  zoom={17}
                  height="255px"
                />
              )}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Exact Lat, Lng:
                </span>
                <input
                  type="text"
                  className="form-control"
                  style={{
                    flex: '1 1 170px',
                    padding: '5px 10px',
                    fontSize: '0.82rem',
                    fontFamily: 'monospace',
                  }}
                  value={coordInput}
                  onChange={(e) => setCoordInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleApplyExactCoords();
                    }
                  }}
                  aria-label="Exact latitude and longitude"
                />
                <button
                  type="button"
                  onClick={handleApplyExactCoords}
                  className="btn btn-outline btn-sm"
                >
                  Set Coords
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="spin" /> Submitting Complaint...
                </>
              ) : (
                'Submit Civic Complaint'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
