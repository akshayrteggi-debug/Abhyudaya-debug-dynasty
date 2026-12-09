import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function CitizenRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <Loader2 size={32} className="spin" color="#16A36A" style={{ margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Checking your citizen session...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/citizen/login" state={{ from: location }} replace />;
  }

  if (isAdmin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
}

export function AdminRoute({ children }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="container section" style={{ textAlign: 'center' }}>
        <Loader2 size={32} className="spin" color="#102B46" style={{ margin: '0 auto 12px' }} />
        <p style={{ color: 'var(--text-secondary)' }}>Verifying administrator access...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (!isAdmin) {
    return (
      <div className="container section" style={{ maxWidth: '580px' }}>
        <div className="card card-body" style={{ textAlign: 'center', padding: '44px 28px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: '#FEE2E2',
              color: '#DC2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
            }}
          >
            <ShieldAlert size={32} />
          </div>
          <h2 style={{ marginBottom: '10px' }}>Administrator Access Required</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
            You are currently signed in with a Citizen account. Citizens cannot access the
            NammaFix Admin Dashboard.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/citizen/dashboard" className="btn btn-primary">
              Go to Citizen Dashboard
            </Link>
            <Link to="/" className="btn btn-outline">
              Return Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
