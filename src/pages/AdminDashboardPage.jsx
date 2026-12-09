import { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  Search,
  MapPin,
  Table as TableIcon,
  X,
  Save,
  User,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import IssueMap from '../components/IssueMap';
import GoogleMapView from '../components/GoogleMapView';
import { BENGALURU_CENTER, COMPLAINT_STATUSES, ISSUE_CATEGORIES } from '../data/bengaluruData';
import {
  computeComplaintStats,
  getAllComplaints,
  updateComplaintStatus,
} from '../services/complaintService';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('table');
  const [mapProvider, setMapProvider] = useState('google');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Selected complaint for detail & status update modal/drawer
  const [selected, setSelected] = useState(null);
  const [nextStatus, setNextStatus] = useState('REPORTED');
  const [remarks, setRemarks] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState('');

  const loadComplaints = async () => {
    setLoading(true);
    try {
      const data = await getAllComplaints();
      setComplaints(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const stats = computeComplaintStats(complaints);

  const filtered = useMemo(() => {
    return complaints.filter((c) => {
      const matchStatus = statusFilter === 'ALL' || c.status === statusFilter;
      const matchCat = categoryFilter === 'ALL' || c.category === categoryFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        c.complaintId?.toLowerCase().includes(q) ||
        c.title?.toLowerCase().includes(q) ||
        c.address?.toLowerCase().includes(q) ||
        c.ward?.toLowerCase().includes(q) ||
        c.userName?.toLowerCase().includes(q);
      return matchStatus && matchCat && matchSearch;
    });
  }, [complaints, statusFilter, categoryFilter, searchTerm]);

  const openManageModal = (item) => {
    setSelected(item);
    setNextStatus(item.status || 'REPORTED');
    setRemarks(item.adminRemarks || '');
    setSaveFeedback('');
  };

  const handleSaveUpdate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setSaveFeedback('');

    try {
      const updated = await updateComplaintStatus(selected.id, {
        status: nextStatus,
        adminRemarks: remarks,
        currentTimeline: selected.timeline || [],
      });

      setComplaints((prev) =>
        prev.map((c) =>
          c.id === selected.id
            ? {
                ...c,
                status: updated.status,
                adminRemarks: updated.adminRemarks,
                updatedAt: updated.updatedAt,
                timeline: updated.timeline,
              }
            : c
        )
      );

      setSelected((prev) =>
        prev
          ? {
              ...prev,
              status: updated.status,
              adminRemarks: updated.adminRemarks,
              updatedAt: updated.updatedAt,
              timeline: updated.timeline,
            }
          : null
      );
      setSaveFeedback('Complaint status and remarks updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="section-sm">
      <div className="container">
        {/* Header */}
        <div
          className="card card-body"
          style={{
            background: 'var(--navy)',
            color: '#FFFFFF',
            marginBottom: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#6EE7B7',
              }}
            >
              <ShieldCheck size={15} /> NammaFix Command Center
            </span>
            <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', marginTop: '4px' }}>
              Administrator Dashboard
            </h1>
            <p style={{ color: '#CBD5E1', fontSize: '0.92rem', marginTop: '4px' }}>
              Signed in as {user?.fullName || 'Administrator'} ({user?.email})
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`btn btn-sm ${viewMode === 'table' ? 'btn-primary' : 'btn-outline-white'}`}
            >
              <TableIcon size={15} /> Table View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`btn btn-sm ${viewMode === 'map' ? 'btn-primary' : 'btn-outline-white'}`}
            >
              <MapPin size={15} /> Map View
            </button>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid-4" style={{ marginBottom: '24px' }}>
          <StatCard
            label="Total Complaints"
            value={loading ? '—' : stats.total}
            subtitle="All incoming reports"
            icon={FileText}
            iconBg="#E2E8F0"
            iconColor="#102B46"
          />
          <StatCard
            label="Pending Review"
            value={loading ? '—' : stats.pending}
            subtitle="Status: Reported"
            icon={Clock}
            iconBg="#FEF3C7"
            iconColor="#D97706"
          />
          <StatCard
            label="In Progress"
            value={loading ? '—' : stats.inProgress}
            subtitle="Crew assigned"
            icon={Wrench}
            iconBg="#DBEAFE"
            iconColor="#2563EB"
          />
          <StatCard
            label="Resolved"
            value={loading ? '—' : stats.resolved}
            subtitle="Closed issues"
            icon={CheckCircle2}
            iconBg="#DCFCE7"
            iconColor="#16A36A"
          />
        </div>

        {/* Filters Bar */}
        <div className="card card-body" style={{ marginBottom: '22px' }}>
          <div className="grid-3" style={{ gap: '14px' }}>
            <div>
              <label className="form-label" htmlFor="admin-search">
                Search ID, Title, Ward, or Citizen
              </label>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  color="#64748B"
                  style={{ position: 'absolute', left: '12px', top: '13px' }}
                />
                <input
                  id="admin-search"
                  type="text"
                  className="form-control"
                  style={{ paddingLeft: '36px' }}
                  placeholder="Search complaints..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="admin-status">
                Filter by Status
              </label>
              <select
                id="admin-status"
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
              <label className="form-label" htmlFor="admin-cat">
                Filter by Category
              </label>
              <select
                id="admin-cat"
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
          </div>
        </div>

        {/* Main Content: Table or Map */}
        {viewMode === 'map' ? (
          <div className="card" style={{ padding: '12px' }}>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => setMapProvider('google')}
                className={`btn btn-sm ${mapProvider === 'google' ? 'btn-navy' : 'btn-outline'}`}
              >
                Google Maps View
              </button>
              <button
                type="button"
                onClick={() => setMapProvider('osm')}
                className={`btn btn-sm ${mapProvider === 'osm' ? 'btn-navy' : 'btn-outline'}`}
              >
                Interactive Issue Pins
              </button>
            </div>
            {mapProvider === 'google' ? (
              <GoogleMapView
                lat={filtered[0]?.lat || BENGALURU_CENTER[0]}
                lng={filtered[0]?.lng || BENGALURU_CENTER[1]}
                zoom={13}
                height="500px"
                complaints={filtered}
                onSelectComplaint={(item) => openManageModal(item)}
              />
            ) : (
              <IssueMap
                mode="view"
                complaints={filtered}
                height="500px"
                onSelectComplaint={(item) => openManageModal(item)}
              />
            )}
          </div>
        ) : (
          <div className="card">
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Issue</th>
                    <th>Category</th>
                    <th>Ward / Location</th>
                    <th>Citizen</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '32px' }}>
                        Loading complaints...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '32px', color: 'var(--text-muted)' }}>
                        No complaints match your current filter.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <strong style={{ color: 'var(--navy)' }}>{item.complaintId}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {new Date(item.createdAt).toLocaleDateString('en-IN')}
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <img
                              src={item.photoUrl}
                              alt=""
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '8px',
                                objectFit: 'cover',
                                flexShrink: 0,
                              }}
                            />
                            <div style={{ maxWidth: '240px' }}>
                              <div style={{ fontWeight: 600, color: 'var(--navy)' }}>
                                {item.title}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>{item.category}</td>
                        <td style={{ maxWidth: '220px' }}>
                          <div style={{ fontWeight: 600 }}>{item.ward}</div>
                          <div
                            style={{
                              fontSize: '0.78rem',
                              color: 'var(--text-muted)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {item.address}
                          </div>
                        </td>
                        <td>
                          <div>{item.userName || 'Citizen'}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {item.userEmail}
                          </div>
                        </td>
                        <td>
                          <StatusBadge status={item.status} />
                        </td>
                        <td>
                          <button
                            type="button"
                            onClick={() => openManageModal(item)}
                            className="btn btn-navy btn-sm"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Manage Complaint Modal */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 2000,
            background: 'rgba(15, 23, 42, 0.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px',
          }}
        >
          <div
            className="card fade-in-up"
            style={{
              width: '100%',
              maxWidth: '760px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px',
              position: 'relative',
            }}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close modal"
              style={{
                position: 'absolute',
                top: '18px',
                right: '18px',
                background: 'var(--bg-light)',
                border: '1px solid var(--border)',
                borderRadius: '50%',
                width: '36px',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={18} />
            </button>

            <div style={{ marginBottom: '18px', paddingRight: '40px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '6px' }}>
                <span
                  style={{
                    background: 'var(--navy)',
                    color: '#FFFFFF',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                  }}
                >
                  {selected.complaintId}
                </span>
                <StatusBadge status={selected.status} />
              </div>
              <h2 style={{ fontSize: '1.4rem' }}>{selected.title}</h2>
            </div>

            <div className="grid-2" style={{ gap: '20px', alignItems: 'start' }}>
              <div>
                <img
                  src={selected.photoUrl}
                  alt={selected.title}
                  style={{
                    width: '100%',
                    height: '200px',
                    objectFit: 'cover',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    marginBottom: '12px',
                  }}
                />
                <div style={{ fontSize: '0.88rem', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div><strong>Category:</strong> {selected.category}</div>
                  <div><strong>Location:</strong> {selected.address} ({selected.ward})</div>
                  <div><strong>Description:</strong> {selected.description}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <User size={14} /> {selected.userName} ({selected.userEmail})
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)' }}>
                    <Calendar size={14} /> {new Date(selected.createdAt).toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              <form onSubmit={handleSaveUpdate}>
                {saveFeedback && (
                  <div className="alert alert-success" style={{ marginBottom: '14px' }}>
                    <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
                    <span>{saveFeedback}</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label" htmlFor="update-status">
                    Update Complaint Status
                  </label>
                  <select
                    id="update-status"
                    className="form-control"
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                  >
                    {Object.values(COMPLAINT_STATUSES).map((st) => (
                      <option key={st.key} value={st.key}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="update-remarks">
                    Official Remarks / Action Taken
                  </label>
                  <textarea
                    id="update-remarks"
                    className="form-control"
                    placeholder="e.g. Dispatched BBMP road crew; patching scheduled for tomorrow morning."
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? 'Saving Update...' : 'Save Status Update'}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
