import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  PlusCircle,
  Activity,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import ComplaintCard from '../components/ComplaintCard';
import StatusBadge from '../components/StatusBadge';
import { computeComplaintStats, getComplaintsByUser } from '../services/complaintService';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;
    if (!user?.uid) return;
    getComplaintsByUser(user.uid)
      .then((data) => {
        if (active) setComplaints(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user?.uid]);

  const stats = computeComplaintStats(complaints);

  const filteredComplaints = useMemo(() => {
    if (statusFilter === 'ALL') return complaints;
    return complaints.filter((c) => c.status === statusFilter);
  }, [complaints, statusFilter]);

  const recentActivity = useMemo(() => {
    const events = [];
    complaints.forEach((c) => {
      (c.timeline || []).forEach((t) => {
        events.push({
          complaintId: c.complaintId,
          title: c.title,
          status: t.status,
          note: t.note,
          timestamp: t.timestamp,
        });
      });
    });
    return events
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);
  }, [complaints]);

  return (
    <div className="section-sm">
      <div className="container">
        {/* Welcome Banner */}
        <div
          className="card card-body"
          style={{
            background: 'linear-gradient(135deg, #102B46 0%, #164463 100%)',
            color: '#FFFFFF',
            marginBottom: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px',
            flexWrap: 'wrap',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '0.8rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                color: '#6EE7B7',
              }}
            >
              Citizen Portal • Bengaluru
            </span>
            <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(1.5rem, 3vw, 2.05rem)', marginTop: '4px' }}>
              Welcome back, {user?.fullName || 'Citizen'}!
            </h1>
            <p style={{ color: '#CBD5E1', marginTop: '6px', fontSize: '0.95rem' }}>
              Thank you for helping make Bengaluru streets cleaner, safer, and brighter.
            </p>
            {user?.email && (
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  marginTop: '10px',
                  padding: '5px 12px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: '#E2E8F0',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                }}
              >
                <span>Account: {user.email}</span>
              </div>
            )}
          </div>

          <Link to="/report" className="btn btn-primary btn-lg">
            <PlusCircle size={19} />
            Report New Issue
          </Link>
        </div>

        {/* Citizen Statistics */}
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          <StatCard
            label="Total Submitted"
            value={loading ? '—' : stats.total}
            subtitle="Your reported issues"
            icon={FileText}
            iconBg="#E2E8F0"
            iconColor="#102B46"
          />
          <StatCard
            label="Pending"
            value={loading ? '—' : stats.pending}
            subtitle="Status: Reported"
            icon={Clock}
            iconBg="#FEF3C7"
            iconColor="#D97706"
          />
          <StatCard
            label="In-Progress"
            value={loading ? '—' : stats.inProgress}
            subtitle="Being resolved"
            icon={Wrench}
            iconBg="#DBEAFE"
            iconColor="#2563EB"
          />
          <StatCard
            label="Resolved"
            value={loading ? '—' : stats.resolved}
            subtitle="Completed fixes"
            icon={CheckCircle2}
            iconBg="#DCFCE7"
            iconColor="#16A36A"
          />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.7fr) minmax(280px, 1fr)',
            gap: '26px',
            alignItems: 'start',
          }}
          className="dashboard-split"
        >
          {/* My Complaints Section */}
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '18px',
                flexWrap: 'wrap',
              }}
            >
              <h2 style={{ fontSize: '1.35rem' }}>My Complaints ({filteredComplaints.length})</h2>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {['ALL', 'REPORTED', 'IN_PROGRESS', 'RESOLVED'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`btn btn-sm ${statusFilter === st ? 'btn-navy' : 'btn-outline'}`}
                  >
                    {st === 'ALL' ? 'All' : st.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="card card-body">Loading your complaints...</div>
            ) : filteredComplaints.length === 0 ? (
              <div className="card card-body" style={{ textAlign: 'center', padding: '44px 20px' }}>
                <MapPin size={36} color="#16A36A" style={{ margin: '0 auto 12px' }} />
                <h3 style={{ marginBottom: '8px' }}>No complaints in this view yet</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: '18px' }}>
                  Spot a pothole, broken streetlight, or garbage pile in your neighbourhood?
                </p>
                <Link to="/report" className="btn btn-primary">
                  <PlusCircle size={17} /> Report Your First Issue
                </Link>
              </div>
            ) : (
              <div className="grid-2">
                {filteredComplaints.map((complaint) => (
                  <ComplaintCard key={complaint.id} complaint={complaint} />
                ))}
              </div>
            )}
          </div>

          {/* Recent Complaint Activity */}
          <aside className="card card-body">
            <h2
              style={{
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '18px',
              }}
            >
              <Activity size={19} color="#16A36A" />
              Recent Complaint Activity
            </h2>

            {recentActivity.length === 0 ? (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                Activity updates on your submitted issues will appear here.
              </p>
            ) : (
              <div className="timeline">
                {recentActivity.map((act, idx) => (
                  <div key={`${act.complaintId}-${idx}`} className="timeline-item">
                    <span className="timeline-dot" />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        flexWrap: 'wrap',
                        marginBottom: '4px',
                      }}
                    >
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--navy)' }}>
                        {act.complaintId}
                      </span>
                      <StatusBadge status={act.status} />
                    </div>
                    <div style={{ fontSize: '0.88rem', fontWeight: 600, marginBottom: '2px' }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {act.note}
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: '6px',
                      }}
                    >
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(act.timestamp).toLocaleDateString('en-IN')}
                      </span>
                      <Link
                        to={`/track?id=${encodeURIComponent(act.complaintId)}`}
                        style={{
                          fontSize: '0.78rem',
                          fontWeight: 600,
                          color: 'var(--green)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        Details <ArrowRight size={12} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>

      <style>{`
        @media (max-width: 920px) {
          .dashboard-split {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
