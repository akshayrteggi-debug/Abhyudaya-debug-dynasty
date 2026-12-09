import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Tag, MessageSquare, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import IssueMap from '../components/IssueMap';
import GoogleMapView from '../components/GoogleMapView';
import { getComplaintByCode } from '../services/complaintService';
import { getGoogleMapsLink } from '../services/locationService';
import { isFirebaseConfigured } from '../config/firebase';

const SAMPLE_IDS = ['NF-2026-1041', 'NF-2026-1042', 'NF-2026-1038', 'NF-2026-1044'];

export default function TrackComplaintPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialId = searchParams.get('id') || '';

  const [queryId, setQueryId] = useState(initialId);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [mapProvider, setMapProvider] = useState('google');

  const performLookup = async (idToFind) => {
    const clean = idToFind.trim();
    if (!clean) return;
    setLoading(true);
    setSearched(true);
    try {
      const result = await getComplaintByCode(clean);
      setComplaint(result);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialId) {
      setQueryId(initialId);
      performLookup(initialId);
    }
  }, [initialId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!queryId.trim()) return;
    setSearchParams({ id: queryId.trim().toUpperCase() });
    performLookup(queryId);
  };

  const handleSampleClick = (sampleId) => {
    setQueryId(sampleId);
    setSearchParams({ id: sampleId });
    performLookup(sampleId);
  };

  return (
    <div className="section-sm">
      <div className="container" style={{ maxWidth: '960px' }}>
        <div className="section-header" style={{ marginBottom: '28px' }}>
          <span className="section-eyebrow">Live Status Lookup</span>
          <h1 className="section-title">Track Your Complaint</h1>
          <p className="section-subtitle">
            Enter your unique NammaFix Complaint ID (e.g. <code>NF-2026-1041</code>) to check
            real-time progress, official remarks, and resolution updates.
          </p>
        </div>

        {/* Search Box */}
        <div className="card card-body" style={{ marginBottom: '28px' }}>
          <form
            onSubmit={handleSubmit}
            style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}
          >
            <div style={{ position: 'relative', flex: '1 1 280px' }}>
              <Search
                size={18}
                color="#64748B"
                style={{ position: 'absolute', left: '14px', top: '14px' }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '42px', fontWeight: 600 }}
                placeholder="Enter Complaint ID (e.g. NF-2026-1041)"
                value={queryId}
                onChange={(e) => setQueryId(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Track Status'}
            </button>
          </form>

          {!isFirebaseConfigured && (
            <div
              style={{
                marginTop: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Try sample IDs:</span>
              {SAMPLE_IDS.map((sid) => (
                <button
                  key={sid}
                  type="button"
                  onClick={() => handleSampleClick(sid)}
                  style={{
                    background: 'var(--bg-light)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--navy)',
                    cursor: 'pointer',
                  }}
                >
                  {sid}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Not Found */}
        {searched && !loading && !complaint && (
          <div className="card card-body" style={{ textAlign: 'center', padding: '44px 24px' }}>
            <AlertCircle size={40} color="#DC2626" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ marginBottom: '8px' }}>Complaint Not Found</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '18px' }}>
              We could not find a complaint matching <strong>{queryId.toUpperCase()}</strong>.
              Please check the ID and try again.
            </p>
            <Link to="/explore" className="btn btn-outline">
              Browse All Reported Issues
            </Link>
          </div>
        )}

        {/* Result */}
        {complaint && (
          <div className="card card-body fade-in-up">
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap',
                paddingBottom: '18px',
                borderBottom: '1px solid var(--border)',
                marginBottom: '22px',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-heading)',
                      fontWeight: 800,
                      fontSize: '0.95rem',
                      color: 'var(--white)',
                      background: 'var(--navy)',
                      padding: '4px 12px',
                      borderRadius: '999px',
                    }}
                  >
                    {complaint.complaintId}
                  </span>
                  <StatusBadge status={complaint.status} />
                  {complaint.isDemo && <span className="demo-tag">Demonstration Record</span>}
                </div>
                <h2 style={{ fontSize: '1.55rem' }}>{complaint.title}</h2>
              </div>

              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'right' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} />
                  Reported: {new Date(complaint.createdAt).toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '28px', alignItems: 'start' }}>
              <div>
                <img
                  src={complaint.photoUrl}
                  alt={complaint.title}
                  style={{
                    width: '100%',
                    height: '250px',
                    objectFit: 'cover',
                    borderRadius: '14px',
                    border: '1px solid var(--border)',
                    marginBottom: '18px',
                  }}
                />

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.92rem' }}>
                    <Tag size={16} color="#16A36A" />
                    <strong>Category:</strong> {complaint.category}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '0.92rem' }}>
                    <MapPin size={16} color="#16A36A" style={{ marginTop: '3px', flexShrink: 0 }} />
                    <span>
                      <strong>Location:</strong> {complaint.address} ({complaint.ward})
                    </span>
                  </div>
                  <div>
                    <strong style={{ fontSize: '0.92rem' }}>Description:</strong>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '0.94rem' }}>
                      {complaint.description}
                    </p>
                  </div>

                  {complaint.adminRemarks && (
                    <div className="alert alert-info" style={{ marginTop: '6px', marginBottom: 0 }}>
                      <MessageSquare size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                      <div>
                        <strong>Official Admin Remarks:</strong>
                        <div style={{ marginTop: '3px' }}>{complaint.adminRemarks}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '1.08rem', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={18} color="#16A36A" />
                    Resolution Timeline
                  </h3>
                  <div className="timeline">
                    {(complaint.timeline || []).map((step, idx) => (
                      <div key={idx} className="timeline-item">
                        <span className="timeline-dot" />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                          <StatusBadge status={step.status} />
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                            {new Date(step.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
                          {step.note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      marginBottom: '10px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <h3 style={{ fontSize: '1.08rem', margin: 0 }}>Pinned Location</h3>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setMapProvider('google')}
                        className={`btn btn-sm ${mapProvider === 'google' ? 'btn-navy' : 'btn-outline'}`}
                      >
                        Google Maps
                      </button>
                      <button
                        type="button"
                        onClick={() => setMapProvider('osm')}
                        className={`btn btn-sm ${mapProvider === 'osm' ? 'btn-navy' : 'btn-outline'}`}
                      >
                        Pin Map
                      </button>
                      <a
                        href={getGoogleMapsLink(complaint.lat || 12.9716, complaint.lng || 77.5946)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-outline btn-sm"
                      >
                        Open <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>
                  {mapProvider === 'google' ? (
                    <GoogleMapView
                      lat={complaint.lat || 12.9716}
                      lng={complaint.lng || 77.5946}
                      zoom={18}
                      height="240px"
                      complaints={[complaint]}
                    />
                  ) : (
                    <IssueMap
                      mode="view"
                      complaints={[complaint]}
                      center={[complaint.lat || 12.9716, complaint.lng || 77.5946]}
                      zoom={16}
                      height="240px"
                    />
                  )}
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                    Exact Coordinates: {(complaint.lat || 12.9716).toFixed(6)},{' '}
                    {(complaint.lng || 77.5946).toFixed(6)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
