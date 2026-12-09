import { Link } from 'react-router-dom';

export default function Logo({ light = false, showTagline = false }) {
  const primaryText = light ? '#FFFFFF' : '#102B46';
  const subText = light ? '#CBD5E1' : '#64748B';

  return (
    <Link
      to="/"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '11px',
        textDecoration: 'none',
      }}
      aria-label="NammaFix Home"
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="44" height="44" rx="12" fill={light ? '#16A36A' : '#102B46'} />
        <path
          d="M22 8C15.925 8 11 12.925 11 19C11 26.85 22 36.5 22 36.5C22 36.5 33 26.85 33 19C33 12.925 28.075 8 22 8Z"
          fill={light ? '#FFFFFF' : '#16A36A'}
        />
        <path
          d="M17.5 19.2L20.5 22.2L26.8 15.8"
          stroke={light ? '#102B46' : '#FFFFFF'}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.1 }}>
        <span
          style={{
            fontFamily: 'var(--font-heading)',
            fontWeight: 800,
            fontSize: '1.28rem',
            letterSpacing: '-0.02em',
            color: primaryText,
          }}
        >
          NAMMA<span style={{ color: '#16A36A' }}>FIX</span>
        </span>
        {showTagline && (
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 600,
              color: subText,
              letterSpacing: '0.02em',
              marginTop: '2px',
            }}
          >
            Your City. Your Voice. Your Solution.
          </span>
        )}
      </div>
    </Link>
  );
}
