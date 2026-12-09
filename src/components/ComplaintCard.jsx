import { Link } from 'react-router-dom';
import { MapPin, Calendar, ArrowRight, Tag } from 'lucide-react';
import StatusBadge from './StatusBadge';

export function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

export default function ComplaintCard({ complaint }) {
  return (
    <article className="card card-hover complaint-card">
      <div className="complaint-thumb">
        <img
          src={complaint.photoUrl}
          alt={complaint.title}
          loading="lazy"
        />
        <span className="complaint-id-chip">{complaint.complaintId}</span>
        {complaint.isDemo && (
          <span
            className="demo-tag"
            style={{ position: 'absolute', top: '12px', right: '12px' }}
          >
            Demo
          </span>
        )}
      </div>

      <div
        className="card-body"
        style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: '10px' }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            flexWrap: 'wrap',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--navy)',
              background: 'var(--bg-light)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
            }}
          >
            <Tag size={12} color="#16A36A" />
            {complaint.category}
          </span>
          <StatusBadge status={complaint.status} />
        </div>

        <h3 style={{ fontSize: '1.08rem', lineHeight: 1.35 }}>{complaint.title}</h3>

        <p
          style={{
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {complaint.description}
        </p>

        <div
          style={{
            marginTop: 'auto',
            paddingTop: '12px',
            borderTop: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            fontSize: '0.82rem',
            color: 'var(--text-muted)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <MapPin size={14} color="#16A36A" style={{ flexShrink: 0 }} />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {complaint.address}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
              <Calendar size={13} />
              {formatShortDate(complaint.createdAt)}
            </span>

            <Link
              to={`/track?id=${encodeURIComponent(complaint.complaintId)}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                color: 'var(--green)',
                fontWeight: 600,
              }}
            >
              Track <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
