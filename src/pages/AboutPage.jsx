import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Eye, CheckCircle2, ArrowRight } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <section
        style={{
          background: 'var(--navy)',
          color: '#FFFFFF',
          padding: '64px 0',
        }}
      >
        <div className="container" style={{ maxWidth: '820px', textAlign: 'center' }}>
          <span
            className="section-eyebrow"
            style={{ background: 'rgba(22,163,106,0.2)', color: '#6EE7B7' }}
          >
            About NammaFix
          </span>
          <h1 style={{ color: '#FFFFFF', fontSize: 'clamp(2rem, 4vw, 2.85rem)', marginBottom: '16px' }}>
            Your City. Your Voice. Your Solution.
          </h1>
          <p style={{ color: '#CBD5E1', fontSize: '1.1rem', lineHeight: 1.75 }}>
            NammaFix is a Bengaluru-first civic technology platform built to bridge the gap between
            everyday citizens and municipal maintenance teams through visual, location-aware issue
            reporting.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="grid-3">
            <div className="card card-body">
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
                  marginBottom: '16px',
                }}
              >
                <MapPin size={22} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Hyper-Local Geo-Tagging</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                Every report captures street-level coordinates using browser GPS and OpenStreetMap,
                eliminating vague descriptions so field crews find the exact spot immediately.
              </p>
            </div>

            <div className="card card-body">
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: '#DBEAFE',
                  color: '#2563EB',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                }}
              >
                <Eye size={22} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Transparent Progress</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                Each complaint receives a unique tracking ID and public timeline showing every
                transition from Reported to In Progress and Resolved, along with official remarks.
              </p>
            </div>

            <div className="card card-body">
              <div
                style={{
                  width: '46px',
                  height: '46px',
                  borderRadius: '12px',
                  background: '#E2E8F0',
                  color: '#102B46',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '16px',
                }}
              >
                <ShieldCheck size={22} />
              </div>
              <h3 style={{ marginBottom: '10px' }}>Role-Separated Security</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.93rem' }}>
                Citizens manage their own reports through a dedicated Citizen Dashboard, while
                verified administrators triage and update city-wide complaints in a protected Admin
                Dashboard.
              </p>
            </div>
          </div>

          <div
            className="card card-body"
            style={{
              marginTop: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '24px',
              flexWrap: 'wrap',
              background: 'var(--white)',
            }}
          >
            <div style={{ maxWidth: '640px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>
                Ready to improve your Bengaluru street?
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                Create a citizen account in seconds, upload a photo of a civic issue, and track its
                resolution live.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/report" className="btn btn-primary">
                <CheckCircle2 size={17} /> Report an Issue
              </Link>
              <Link to="/explore" className="btn btn-outline">
                Explore Map <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
