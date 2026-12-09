import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../config/firebase';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter administrator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginAdmin({ email, password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Administrator authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('admin@nammafix.in');
    setPassword('Admin@123');
    setError('');
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in-up" style={{ borderTop: '5px solid var(--navy)' }}>
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div
            style={{
              width: '56px',
              height: '56px',
              borderRadius: '14px',
              background: '#E2E8F0',
              color: 'var(--navy)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            <ShieldCheck size={28} />
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>Admin Portal Login</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Restricted access for NammaFix &amp; Bengaluru civic administrators only.
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        {!isFirebaseConfigured && (
          <div
            className="alert alert-info"
            style={{ flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}
          >
            <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>Demo Admin Credentials</div>
            <div style={{ fontSize: '0.82rem' }}>
              Email: <code>admin@nammafix.in</code> • Password: <code>Admin@123</code>
            </div>
            <button type="button" onClick={handleDemoFill} className="btn btn-outline btn-sm">
              Fill Demo Admin Credentials
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="admin-email">
              Administrator Email <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="admin-email"
                type="email"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="admin@nammafix.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="admin-password">
              Password <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '38px', paddingRight: '42px' }}
                placeholder="Enter administrator password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '9px',
                  background: 'none',
                  border: 'none',
                  color: '#64748B',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-navy"
            style={{ width: '100%', marginTop: '6px' }}
            disabled={submitting}
          >
            {submitting ? 'Verifying Credentials...' : 'Sign In to Admin Dashboard'}
          </button>
        </form>

        <div
          style={{
            marginTop: '20px',
            paddingTop: '18px',
            borderTop: '1px solid var(--border)',
            textAlign: 'center',
            fontSize: '0.88rem',
            color: 'var(--text-secondary)',
          }}
        >
          Looking for the Citizen Portal?{' '}
          <Link to="/citizen/login" style={{ color: 'var(--green)', fontWeight: 700 }}>
            Citizen Login
          </Link>
        </div>
      </div>
    </div>
  );
}
