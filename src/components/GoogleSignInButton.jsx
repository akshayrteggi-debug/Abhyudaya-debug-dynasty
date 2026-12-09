import { useState } from 'react';
import { X, Mail, User, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../config/firebase';
import { isValidGmailAddress } from '../services/authService';

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

export default function GoogleSignInButton({
  label = 'Continue with Google (Gmail)',
  onSuccess,
  onError,
}) {
  const { loginWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [gmail, setGmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [modalError, setModalError] = useState('');

  const handleClick = async () => {
    if (onError) onError('');
    if (!isFirebaseConfigured) {
      setModalError('');
      setModalOpen(true);
      return;
    }

    setLoading(true);
    try {
      await loginWithGoogle();
      if (onSuccess) onSuccess();
    } catch (err) {
      if (onError) onError(err.message || 'Google sign-in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoGmailSubmit = async (e) => {
    e.preventDefault();
    setModalError('');

    if (!isValidGmailAddress(gmail)) {
      setModalError('Please enter your valid original Gmail address (ending with @gmail.com).');
      return;
    }

    setLoading(true);
    try {
      await loginWithGoogle({ gmail, fullName });
      setModalOpen(false);
      if (onSuccess) onSuccess();
    } catch (err) {
      setModalError(err.message || 'Unable to connect Gmail account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className="btn btn-outline"
        style={{
          width: '100%',
          background: '#FFFFFF',
          border: '1.5px solid var(--border-strong)',
          color: 'var(--text-primary)',
          justifyContent: 'center',
          gap: '10px',
          fontWeight: 600,
        }}
      >
        {loading ? <Loader2 size={18} className="spin" /> : <GoogleLogo />}
        <span>{loading ? 'Connecting Gmail...' : label}</span>
      </button>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-modal-title"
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
            className="card card-body fade-in-up"
            style={{ width: '100%', maxWidth: '440px', padding: '26px' }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <GoogleLogo />
                <h2 id="gmail-modal-title" style={{ fontSize: '1.15rem', margin: 0 }}>
                  Connect Your Original Gmail
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close Gmail dialog"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={20} />
              </button>
            </div>

            <div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                Enter your original <strong>@gmail.com</strong> address to sign in as a citizen and
                keep your civic reports linked to your Gmail account.
              </p>

              {modalError && (
                <div className="alert alert-error">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} />
                  <span>{modalError}</span>
                </div>
              )}

              <form onSubmit={handleDemoGmailSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="connect-gmail-email">
                    Original Gmail Address <span className="req">*</span>
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={16}
                      color="#64748B"
                      style={{ position: 'absolute', left: '13px', top: '14px' }}
                    />
                    <input
                      id="connect-gmail-email"
                      type="email"
                      className="form-control"
                      style={{ paddingLeft: '38px' }}
                      placeholder="yourname@gmail.com"
                      value={gmail}
                      onChange={(e) => setGmail(e.target.value)}
                      autoFocus
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="connect-gmail-name">
                    Full Name
                  </label>
                  <div style={{ position: 'relative' }}>
                    <User
                      size={16}
                      color="#64748B"
                      style={{ position: 'absolute', left: '13px', top: '14px' }}
                    />
                    <input
                      id="connect-gmail-name"
                      type="text"
                      className="form-control"
                      style={{ paddingLeft: '38px' }}
                      placeholder="e.g. Naveen Kumar"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={loading}>
                    {loading ? 'Connecting...' : 'Sign In with Gmail'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
