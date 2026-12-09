import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogIn, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../config/firebase';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function CitizenLoginPage() {
  const { loginCitizen, resetPassword } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/citizen/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Forgot password state
  const [forgotMode, setForgotMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [resetError, setResetError] = useState('');
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      await loginCitizen({ email, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to log in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('asha.citizen@nammafix.in');
    setPassword('Citizen@123');
    setError('');
  };

  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setResetError('');
    setResetMessage('');

    if (!resetEmail.trim()) {
      setResetError('Please enter your registered email address.');
      return;
    }

    setResetLoading(true);
    try {
      const msg = await resetPassword(resetEmail);
      setResetMessage(msg);
    } catch (err) {
      setResetError(err.message);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in-up">
        <div style={{ textAlign: 'center', marginBottom: '26px' }}>
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '14px',
              background: 'var(--green-soft)',
              color: 'var(--green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
            }}
          >
            {forgotMode ? <KeyRound size={26} /> : <LogIn size={26} />}
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>
            {forgotMode ? 'Reset Password' : 'Citizen Login'}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            {forgotMode
              ? 'Enter your email address to receive password reset instructions.'
              : 'Sign in to report Bengaluru street issues and track your complaints.'}
          </p>
        </div>

        {!forgotMode ? (
          <>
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
                <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>
                  Demo Citizen Account Ready
                </div>
                <div style={{ fontSize: '0.82rem' }}>
                  Email: <code>asha.citizen@nammafix.in</code> • Password: <code>Citizen@123</code>
                </div>
                <button
                  type="button"
                  onClick={handleDemoFill}
                  className="btn btn-outline btn-sm"
                >
                  Fill Demo Citizen Credentials
                </button>
              </div>
            )}

            <GoogleSignInButton
              label="Continue with Google (Gmail)"
              onSuccess={() => navigate(redirectTo, { replace: true })}
              onError={setError}
            />

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                margin: '16px 0',
                color: 'var(--text-muted)',
                fontSize: '0.8rem',
                fontWeight: 600,
              }}
            >
              <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
              <span>OR SIGN IN WITH EMAIL</span>
              <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
            </div>

            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="citizen-login-email">
                  Email Address <span className="req">*</span>
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={16}
                    color="#64748B"
                    style={{ position: 'absolute', left: '13px', top: '14px' }}
                  />
                  <input
                    id="citizen-login-email"
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '38px' }}
                    placeholder="yourname@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <label className="form-label" htmlFor="citizen-login-password" style={{ marginBottom: 0 }}>
                    Password <span className="req">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotMode(true);
                      setResetEmail(email);
                      setResetMessage('');
                      setResetError('');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--green)',
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Forgot password?
                  </button>
                </div>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={16}
                    color="#64748B"
                    style={{ position: 'absolute', left: '13px', top: '14px' }}
                  />
                  <input
                    id="citizen-login-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-control"
                    style={{ paddingLeft: '38px', paddingRight: '42px' }}
                    placeholder="Enter your password"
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
                className="btn btn-primary"
                style={{ width: '100%', marginTop: '6px' }}
                disabled={submitting}
              >
                {submitting ? 'Signing in...' : 'Sign In to Citizen Dashboard'}
              </button>
            </form>

            <div
              style={{
                marginTop: '22px',
                paddingTop: '18px',
                borderTop: '1px solid var(--border)',
                textAlign: 'center',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
              }}
            >
              New to NammaFix?{' '}
              <Link to="/citizen/register" style={{ color: 'var(--green)', fontWeight: 700 }}>
                Create Citizen Account
              </Link>
              <div style={{ marginTop: '8px', fontSize: '0.82rem' }}>
                Are you a civic administrator?{' '}
                <Link to="/admin/login" style={{ color: 'var(--navy)', fontWeight: 700 }}>
                  Go to Admin Login
                </Link>
              </div>
            </div>
          </>
        ) : (
          <>
            {resetError && (
              <div className="alert alert-error">
                <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{resetError}</span>
              </div>
            )}
            {resetMessage && (
              <div className="alert alert-success">
                <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{resetMessage}</span>
              </div>
            )}

            <form onSubmit={handleResetSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="reset-email">
                  Registered Email Address <span className="req">*</span>
                </label>
                <input
                  id="reset-email"
                  type="email"
                  className="form-control"
                  placeholder="you@example.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={resetLoading}
              >
                {resetLoading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
              </button>
            </form>

            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%', marginTop: '12px' }}
              onClick={() => setForgotMode(false)}
            >
              Back to Citizen Login
            </button>
          </>
        )}
      </div>
    </div>
  );
}
