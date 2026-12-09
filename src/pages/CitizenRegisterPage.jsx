import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, User, Mail, Lock, Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import GoogleSignInButton from '../components/GoogleSignInButton';
import { isValidGmailAddress } from '../services/authService';

export default function CitizenRegisterPage() {
  const { registerCitizen } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const passwordChecks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    matches: password.length > 0 && password === confirmPassword,
  };

  const isPasswordValid =
    passwordChecks.minLength &&
    passwordChecks.hasUpper &&
    passwordChecks.hasNumber &&
    passwordChecks.matches;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (fullName.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.trim()) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!passwordChecks.minLength || !passwordChecks.hasUpper || !passwordChecks.hasNumber) {
      setError('Password must be at least 8 characters and include an uppercase letter and a number.');
      return;
    }
    if (!passwordChecks.matches) {
      setError('Password and Confirm Password do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await registerCitizen({ fullName, email, password });
      navigate('/citizen/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const ruleRow = (ok, text) => (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '7px',
        fontSize: '0.8rem',
        color: ok ? '#15803D' : '#64748B',
        fontWeight: ok ? 600 : 400,
      }}
    >
      <CheckCircle2 size={14} color={ok ? '#16A36A' : '#CBD5E1'} />
      <span>{text}</span>
    </div>
  );

  return (
    <div className="auth-wrapper">
      <div className="card auth-card fade-in-up" style={{ maxWidth: '500px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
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
            <UserPlus size={26} />
          </div>
          <h1 style={{ fontSize: '1.65rem', marginBottom: '6px' }}>Citizen Registration</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Join NammaFix Bengaluru to report civic issues and monitor fixes in your ward.
          </p>
        </div>

        {error && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{error}</span>
          </div>
        )}

        <GoogleSignInButton
          label="Sign Up with Google (Original Gmail)"
          onSuccess={() => navigate('/citizen/dashboard', { replace: true })}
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
          <span>OR REGISTER WITH EMAIL &amp; PASSWORD</span>
          <span style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-fullname">
              Full Name <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <User
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="reg-fullname"
                type="text"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="e.g. Priya Sharma"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">
              Original Gmail / Email Address <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Mail
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="reg-email"
                type="email"
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="yourname@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            {email.trim() && (
              <div
                style={{
                  fontSize: '0.78rem',
                  marginTop: '5px',
                  color: isValidGmailAddress(email) ? '#15803D' : 'var(--text-muted)',
                  fontWeight: isValidGmailAddress(email) ? 600 : 400,
                }}
              >
                {isValidGmailAddress(email)
                  ? '✓ Original Gmail address verified'
                  : 'Tip: Use your original @gmail.com address so all reports stay linked to you.'}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">
              Password <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '38px', paddingRight: '42px' }}
                placeholder="Create a strong password"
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

          <div className="form-group">
            <label className="form-label" htmlFor="reg-confirm">
              Confirm Password <span className="req">*</span>
            </label>
            <div style={{ position: 'relative' }}>
              <Lock
                size={16}
                color="#64748B"
                style={{ position: 'absolute', left: '13px', top: '14px' }}
              />
              <input
                id="reg-confirm"
                type={showPassword ? 'text' : 'password'}
                className="form-control"
                style={{ paddingLeft: '38px' }}
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password validation checklist */}
          <div
            style={{
              background: 'var(--bg-light)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '12px 14px',
              marginBottom: '18px',
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '8px',
            }}
          >
            {ruleRow(passwordChecks.minLength, '8+ characters')}
            {ruleRow(passwordChecks.hasUpper, '1 uppercase letter')}
            {ruleRow(passwordChecks.hasNumber, '1 number')}
            {ruleRow(passwordChecks.matches, 'Passwords match')}
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting || !isPasswordValid}
          >
            {submitting ? 'Creating Account...' : 'Register Citizen Account'}
          </button>
        </form>

        <div
          style={{
            marginTop: '20px',
            paddingTop: '18px',
            borderTop: '1px solid var(--border)',
            textAlign: 'center',
            fontSize: '0.9rem',
            color: 'var(--text-secondary)',
          }}
        >
          Already have an account?{' '}
          <Link to="/citizen/login" style={{ color: 'var(--green)', fontWeight: 700 }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
