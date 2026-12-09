import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Clock,
  Wrench,
  CheckCircle2,
  MapPin,
  Camera,
  Send,
  Search,
  Trash2,
  AlertTriangle,
  Lightbulb,
  Droplets,
  HelpCircle,
  ArrowRight,
  Users,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import StatCard from '../components/StatCard';
import ComplaintCard from '../components/ComplaintCard';
import { ISSUE_CATEGORIES } from '../data/bengaluruData';
import { computeComplaintStats, getAllComplaints } from '../services/complaintService';
import { isFirebaseConfigured } from '../config/firebase';

const CATEGORY_ICONS = {
  Garbage: Trash2,
  'Road pothole': AlertTriangle,
  'Broken streetlight': Lightbulb,
  Drainage: Droplets,
  Other: HelpCircle,
};

export default function HomePage() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const stats = computeComplaintStats(complaints);
  const isDemoStats = !isFirebaseConfigured || complaints.some((c) => c.isDemo);
  const recentComplaints = complaints.slice(0, 6);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        {/* Decorative Bengaluru skyline & neighbourhood silhouette */}
        <svg
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '100%',
            height: '180px',
            opacity: 0.14,
            pointerEvents: 'none',
          }}
        >
          <path
            fill="#34D399"
            d="M0,288L60,288L60,220L110,220L110,260L170,260L170,180L230,180L230,250L290,250L290,150L330,120L370,150L370,245L450,245L450,190L530,190L530,255L610,255L610,165L670,165L670,130L720,95L770,130L770,165L830,165L830,240L910,240L910,175L990,175L990,250L1070,250L1070,145L1140,145L1140,235L1220,235L1220,195L1310,195L1310,260L1380,260L1380,210L1440,210L1440,320L0,320Z"
          />
        </svg>

        <div className="container hero-grid">
          <div className="fade-in-up">
            <div className="hero-badge">
              <MapPin size={15} />
              Namma Bengaluru • Your City. Your Voice. Your Solution.
            </div>

            <h1 className="hero-title">
              Let&apos;s Make Our <span>Streets Better.</span>
            </h1>

            <p className="hero-subtitle">
              Report local problems. Track progress. Build a better neighbourhood together.
              From Indiranagar to Whitefield, connect directly with Bengaluru civic teams.
            </p>

            <div className="hero-cta">
              <Link to="/report" className="btn btn-primary btn-lg">
                <Camera size={19} />
                Report an Issue
              </Link>
              <Link to="/track" className="btn btn-outline-white btn-lg">
                <Search size={19} />
                Track Complaint
              </Link>
            </div>

            <div className="hero-trust">
              <div className="hero-trust-item">
                <CheckCircle2 size={17} color="#34D399" />
                <span>GPS-Pinned Reports</span>
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} color="#34D399" />
                <span>Real-Time Status Tracking</span>
              </div>
              <div className="hero-trust-item">
                <CheckCircle2 size={17} color="#34D399" />
                <span>198+ Bengaluru Wards Ready</span>
              </div>
            </div>
          </div>

          {/* Bengaluru Neighbourhood Live Snapshot Card */}
          <div className="hero-visual-card fade-in-up">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '18px',
              }}
            >
              <div>
                <div style={{ fontSize: '0.78rem', color: '#94A3B8', fontWeight: 600 }}>
                  BENGALURU CIVIC PULSE
                </div>
                <div style={{ fontSize: '1.15rem', fontWeight: 700, color: '#FFFFFF' }}>
                  Live Neighbourhood Snapshot
                </div>
              </div>
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: '999px',
                  background: isDemoStats
                    ? 'rgba(251, 191, 36, 0.2)'
                    : 'rgba(52, 211, 153, 0.2)',
                  color: isDemoStats ? '#FDE68A' : '#6EE7B7',
                }}
              >
                {isDemoStats ? 'DEMO DATA' : 'LIVE DB'}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
                marginBottom: '18px',
              }}
            >
              <div
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  padding: '14px',
                  borderRadius: '12px',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#CBD5E1' }}>Total Reported</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {loading ? '...' : stats.total}
                </div>
              </div>
              <div
                style={{
                  background: 'rgba(22,163,106,0.22)',
                  padding: '14px',
                  borderRadius: '12px',
                }}
              >
                <div style={{ fontSize: '0.78rem', color: '#A7F3D0' }}>Resolved</div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#FFFFFF' }}>
                  {loading ? '...' : stats.resolved}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {recentComplaints.slice(0, 3).map((item) => (
                <Link
                  key={item.id}
                  to={`/track?id=${encodeURIComponent(item.complaintId)}`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    background: 'rgba(255,255,255,0.07)',
                    padding: '11px 14px',
                    borderRadius: '10px',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: '0.86rem',
                        fontWeight: 600,
                        color: '#FFFFFF',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                      {item.ward} • {item.complaintId}
                    </div>
                  </div>
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: '999px',
                      background: 'rgba(255,255,255,0.14)',
                      color: '#E2E8F0',
                      flexShrink: 0,
                    }}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Statistics Dashboard */}
      <section className="section-sm" style={{ marginTop: '-34px', position: 'relative', zIndex: 5 }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <span
              style={{
                fontSize: '0.85rem',
                fontWeight: 700,
                color: isDemoStats ? '#92400E' : '#166534',
                background: isDemoStats ? '#FEF3C7' : '#DCFCE7',
                padding: '5px 12px',
                borderRadius: '999px',
                border: isDemoStats ? '1px solid #FDE68A' : '1px solid #BBF7D0',
              }}
            >
              {isDemoStats
                ? 'Demonstration Statistics (Connect Firebase in .env for live cloud database)'
                : 'Live Firestore Database Statistics'}
            </span>
          </div>

          <div className="grid-4">
            <StatCard
              label="Total Complaints"
              value={loading ? '—' : stats.total}
              subtitle="Across Bengaluru wards"
              icon={FileText}
              iconBg="#E2E8F0"
              iconColor="#102B46"
              isDemo={isDemoStats}
            />
            <StatCard
              label="Pending Complaints"
              value={loading ? '—' : stats.pending}
              subtitle="Awaiting civic review"
              icon={Clock}
              iconBg="#FEF3C7"
              iconColor="#D97706"
              isDemo={isDemoStats}
            />
            <StatCard
              label="In-Progress"
              value={loading ? '—' : stats.inProgress}
              subtitle="Assigned to field teams"
              icon={Wrench}
              iconBg="#DBEAFE"
              iconColor="#2563EB"
              isDemo={isDemoStats}
            />
            <StatCard
              label="Resolved Complaints"
              value={loading ? '—' : stats.resolved}
              subtitle="Verified street fixes"
              icon={CheckCircle2}
              iconBg="#DCFCE7"
              iconColor="#16A36A"
              isDemo={isDemoStats}
            />
          </div>
        </div>
      </section>

      {/* Issue Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">What You Can Report</span>
            <h2 className="section-title">Civic Issue Categories</h2>
            <p className="section-subtitle">
              Select a category to explore reported issues across Bengaluru or submit a new
              neighbourhood report in under two minutes.
            </p>
          </div>

          <div className="grid-5">
            {ISSUE_CATEGORIES.map((cat) => {
              const Icon = CATEGORY_ICONS[cat.id] || HelpCircle;
              return (
                <Link
                  key={cat.id}
                  to={`/explore?category=${encodeURIComponent(cat.id)}`}
                  className="card card-hover card-body"
                  style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
                >
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: cat.bg,
                      color: cat.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.05rem' }}>{cat.label}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', flex: 1 }}>
                    {cat.description}
                  </p>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      fontSize: '0.84rem',
                      fontWeight: 600,
                      color: 'var(--green)',
                    }}
                  >
                    Explore <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Complaints */}
      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '16px',
              marginBottom: '36px',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <span className="section-eyebrow">Neighbourhood Feed</span>
              <h2 className="section-title" style={{ marginBottom: '6px' }}>
                Recent Civic Complaints
              </h2>
              <p className="section-subtitle">
                Latest issues logged by Bengaluru residents with location pins and live status.
              </p>
            </div>
            <Link to="/explore" className="btn btn-outline">
              View All on Map <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <p style={{ color: 'var(--text-secondary)' }}>Loading recent complaints...</p>
          ) : (
            <div className="grid-3">
              {recentComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <span className="section-eyebrow">Simple 4-Step Process</span>
            <h2 className="section-title">How NammaFix Works</h2>
            <p className="section-subtitle">
              Built so any Bengaluru citizen can report a street issue in seconds and follow every
              step to completion.
            </p>
          </div>

          <div className="grid-4">
            {[
              {
                step: '01',
                icon: Camera,
                title: 'Spot & Snap',
                desc: 'Take a clear photo of the pothole, garbage pile, streetlight outage, or drain blockage.',
              },
              {
                step: '02',
                icon: MapPin,
                title: 'Pin GPS Location',
                desc: 'Use one-click GPS detection or drop a pin directly on the OpenStreetMap street view.',
              },
              {
                step: '03',
                icon: Send,
                title: 'Submit & Get ID',
                desc: 'Receive a unique Complaint ID (e.g., NF-2026-1041) routed to the civic admin dashboard.',
              },
              {
                step: '04',
                icon: CheckCircle2,
                title: 'Track Resolution',
                desc: 'Follow transparent status updates from Reported to In Progress and Resolved.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="card card-body">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '16px',
                    }}
                  >
                    <div
                      style={{
                        width: '46px',
                        height: '46px',
                        borderRadius: '12px',
                        background: 'var(--green-soft)',
                        color: 'var(--green)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={22} />
                    </div>
                    <span
                      style={{
                        fontFamily: 'var(--font-heading)',
                        fontSize: '1.35rem',
                        fontWeight: 800,
                        color: '#CBD5E1',
                      }}
                    >
                      {item.step}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Community Impact */}
      <section
        className="section"
        style={{
          background: 'linear-gradient(135deg, #102B46 0%, #0E3A4B 100%)',
          color: '#FFFFFF',
        }}
      >
        <div className="container">
          <div className="grid-2" style={{ alignItems: 'center', gap: '40px' }}>
            <div>
              <span
                className="section-eyebrow"
                style={{ background: 'rgba(22,163,106,0.2)', color: '#6EE7B7' }}
              >
                Community Impact
              </span>
              <h2 style={{ color: '#FFFFFF', fontSize: 'clamp(1.8rem, 3vw, 2.4rem)', marginBottom: '16px' }}>
                Cleaner Wards. Safer Commutes. Stronger Accountability.
              </h2>
              <p style={{ color: '#CBD5E1', marginBottom: '26px', lineHeight: 1.75 }}>
                NammaFix transforms everyday citizen observations into structured, geo-tagged civic
                action items. Every complaint builds a transparent public record for Bengaluru
                neighbourhoods.
              </p>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <Link to="/citizen/register" className="btn btn-primary">
                  Join as a Citizen
                </Link>
                <Link to="/about" className="btn btn-outline-white">
                  Learn About Our Mission
                </Link>
              </div>
            </div>

            <div className="grid-2" style={{ gap: '16px' }}>
              {[
                {
                  icon: Building2,
                  value: '12+ Zones',
                  label: 'Key Bengaluru neighbourhoods mapped',
                },
                {
                  icon: Users,
                  value: '100% Open',
                  label: 'Public complaint tracking by ID',
                },
                {
                  icon: ShieldCheck,
                  value: 'Role-Guarded',
                  label: 'Dedicated Citizen & Admin portals',
                },
                {
                  icon: MapPin,
                  value: 'OpenStreetMap',
                  label: 'Accurate street-level geo-tagging',
                },
              ].map((impact) => {
                const Icon = impact.icon;
                return (
                  <div
                    key={impact.label}
                    style={{
                      background: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      borderRadius: '16px',
                      padding: '22px',
                    }}
                  >
                    <Icon size={24} color="#34D399" style={{ marginBottom: '10px' }} />
                    <div style={{ fontSize: '1.35rem', fontWeight: 800, color: '#FFFFFF' }}>
                      {impact.value}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: '#CBD5E1', marginTop: '4px' }}>
                      {impact.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
