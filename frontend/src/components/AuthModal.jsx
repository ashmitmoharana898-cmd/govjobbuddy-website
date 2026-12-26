import React, { useState, useEffect } from 'react';
import {
  X,
  Smartphone,
  Mail,
  ArrowRight,
  CheckCircle2,
  Shield,
  RefreshCw,
} from 'lucide-react';
import { requestOtp, verifyOtp, loginWithGoogle } from '../services/api';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isOfflineOrServerFailure(err) {
  return Boolean(err?.isNetworkError || (typeof err?.status === 'number' && err.status >= 500));
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onLoginSuccess 
}) {
  const [authMethod, setAuthMethod] = useState('phone'); // 'phone' | 'google'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSuccessMessage('');
    setOtpStep(false);
    setOtpCode('');
    setLoading(false);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Handle Phone Submit (Step 1: Request OTP)
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    const cleaned = phoneNumber.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      setError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    setLoading(true);
    try {
      const res = await requestOtp(cleaned);
      setLoading(false);
      setOtpStep(true);
      setSuccessMessage(res.message || `OTP sent to +91 ${cleaned}`);
    } catch (err) {
      setLoading(false);
      if (isOfflineOrServerFailure(err)) {
        setOtpStep(true);
        setSuccessMessage(`Offline demo mode: OTP ready for +91 ${cleaned} (Use 123456)`);
      } else {
        setError(err.message || 'Unable to send OTP. Please try again.');
      }
    }
  };

  // Handle Phone OTP Verification (Step 2)
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    const cleaned = phoneNumber.replace(/\D/g, '');
    const trimmedOtp = otpCode.trim();
    if (trimmedOtp.length !== 6) {
      setError('Please enter the 6-digit OTP code (e.g. 123456).');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyOtp(cleaned, trimmedOtp);
      setLoading(false);
      if (res.user) {
        if (res.token) {
          try {
            localStorage.setItem('govjob_auth_token', res.token);
          } catch {
            // Ignore storage restrictions
          }
        }
        onLoginSuccess(res.user);
        onClose();
      } else {
        setError('Unexpected response from authentication server.');
      }
    } catch (err) {
      setLoading(false);
      if (isOfflineOrServerFailure(err)) {
        if (trimmedOtp === '123456') {
          const user = {
            name: `Candidate +91 ${cleaned.slice(-4)}`,
            phone: `+91 ${cleaned}`,
            email: null,
            authMethod: 'phone',
            isLoggedIn: true,
            isOfflineSession: true,
            joinedAt: new Date().toISOString(),
          };
          onLoginSuccess(user);
          onClose();
          return;
        }
        setError('Server unreachable. Use demo OTP 123456 for offline sign-in.');
        return;
      }
      setError(err.message || 'Invalid OTP code. Please try again.');
    }
  };

  // Handle Google / Gmail 1-Click Sign-in
  const handleGoogleLogin = async (customEmail) => {
    setError('');
    setSuccessMessage('');
    const chosenEmail = (customEmail !== undefined ? customEmail : email).trim().toLowerCase();
    if (!EMAIL_REGEX.test(chosenEmail)) {
      setError('Please enter a valid Google / Gmail email address.');
      return;
    }

    setLoading(true);
    const namePart = chosenEmail.split('@')[0];
    const displayName = namePart.charAt(0).toUpperCase() + namePart.slice(1).replace(/[._-]/g, ' ');

    try {
      const res = await loginWithGoogle(chosenEmail, displayName);
      setLoading(false);
      if (res.user) {
        if (res.token) {
          try {
            localStorage.setItem('govjob_auth_token', res.token);
          } catch {
            // Ignore storage restrictions
          }
        }
        onLoginSuccess(res.user);
        onClose();
      } else {
        setError('Unexpected response from authentication server.');
      }
    } catch (err) {
      setLoading(false);
      if (isOfflineOrServerFailure(err)) {
        const user = {
          name: displayName,
          email: chosenEmail,
          phone: null,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}&backgroundColor=0369a1,0f172a`,
          authMethod: 'google',
          isLoggedIn: true,
          isOfflineSession: true,
          joinedAt: new Date().toISOString(),
        };
        onLoginSuccess(user);
        onClose();
        return;
      }
      setError(err.message || 'Google sign-in failed. Please try again.');
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="auth-modal-title">
      <div 
        className="modal-dialog" 
        onClick={e => e.stopPropagation()} 
        style={{ maxWidth: 440, padding: 0, overflow: 'hidden' }}
      >
        {/* Modal Header */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: 'var(--surface-subtle)'
        }}>
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '2px 8px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-info-bg)',
              color: 'var(--cta)',
              fontSize: '0.72rem',
              fontWeight: 700,
              marginBottom: '4px'
            }}>
              <Shield size={12} /> SECURE CANDIDATE ACCESS
            </div>
            <h2 id="auth-modal-title" style={{
              fontFamily: 'var(--font-heading)',
              fontSize: '1.25rem',
              fontWeight: 700,
              color: 'var(--primary)',
              margin: 0
            }}>
              Sign in to GovJobBuddy
            </h2>
          </div>

          <button 
            type="button"
            onClick={onClose}
            className="btn-icon"
            style={{ width: 38, height: 38 }}
            aria-label="Close login dialog"
          >
            <X size={18} />
          </button>
        </div>

        {/* Auth Method Tabs */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          padding: '6px',
          backgroundColor: 'var(--surface-subtle)',
          borderBottom: '1px solid var(--border-light)',
          gap: '6px'
        }}>
          <button
            type="button"
            onClick={() => { setAuthMethod('phone'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: 40,
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: authMethod === 'phone' ? 'var(--surface-main)' : 'transparent',
              color: authMethod === 'phone' ? 'var(--primary)' : 'var(--text)',
              boxShadow: authMethod === 'phone' ? 'var(--shadow-xs)' : 'none',
              fontWeight: authMethod === 'phone' ? 700 : 500,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Smartphone size={16} color={authMethod === 'phone' ? 'var(--cta)' : 'currentColor'} />
            <span>Mobile OTP</span>
          </button>

          <button
            type="button"
            onClick={() => { setAuthMethod('google'); setError(''); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              minHeight: 40,
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              backgroundColor: authMethod === 'google' ? 'var(--surface-main)' : 'transparent',
              color: authMethod === 'google' ? 'var(--primary)' : 'var(--text)',
              boxShadow: authMethod === 'google' ? 'var(--shadow-xs)' : 'none',
              fontWeight: authMethod === 'google' ? 700 : 500,
              fontSize: '0.8125rem',
              cursor: 'pointer',
              transition: 'all 0.15s ease'
            }}
          >
            <Mail size={16} color={authMethod === 'google' ? 'var(--cta)' : 'currentColor'} />
            <span>Google / Gmail</span>
          </button>
        </div>

        {/* Modal Body Form */}
        <div style={{ padding: '24px' }}>
          {error && (
            <div style={{
              backgroundColor: 'var(--color-error-bg)',
              color: 'var(--color-error)',
              border: '1px solid var(--color-error-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: '0.8125rem',
              marginBottom: '16px'
            }}>
              {error}
            </div>
          )}

          {successMessage && (
            <div style={{
              backgroundColor: 'var(--color-success-bg)',
              color: 'var(--color-success-text)',
              border: '1px solid var(--color-success-border)',
              borderRadius: 'var(--radius-sm)',
              padding: '10px 12px',
              fontSize: '0.8125rem',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
              <CheckCircle2 size={16} color="var(--color-success)" style={{ flexShrink: 0 }} />
              <span>{successMessage}</span>
            </div>
          )}

          {/* TAB 1: PHONE NUMBER LOGIN */}
          {authMethod === 'phone' && (
            <div>
              {!otpStep ? (
                <form onSubmit={handleRequestOtp}>
                  <div className="form-group" style={{ marginBottom: '18px' }}>
                    <label htmlFor="auth-phone-input" className="form-label">
                      Mobile Number (India)
                    </label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <span style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 12px',
                        backgroundColor: 'var(--surface-subtle)',
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        fontWeight: 600,
                        fontSize: '0.875rem',
                        color: 'var(--text)'
                      }}>
                        +91
                      </span>
                      <input 
                        id="auth-phone-input"
                        type="tel"
                        maxLength={10}
                        required
                        value={phoneNumber}
                        onChange={e => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="9876543210"
                        className="form-input"
                        style={{ flex: 1 }}
                        autoFocus
                      />
                    </div>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text)', opacity: 0.7, marginTop: '4px', display: 'block' }}>
                      We will send a 6-digit OTP for instant phone verification.
                    </span>
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading || phoneNumber.length < 10}
                    className="btn btn-cta"
                    style={{ width: '100%', minHeight: 44, fontWeight: 700 }}
                  >
                    {loading ? (
                      <><RefreshCw size={16} className="animate-spin" /> Sending OTP...</>
                    ) : (
                      <><span>Send Verification OTP</span><ArrowRight size={16} /></>
                    )}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp}>
                  <div className="form-group" style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <label htmlFor="auth-otp-input" className="form-label" style={{ margin: 0 }}>
                        Enter 6-Digit OTP
                      </label>
                      <button 
                        type="button"
                        onClick={() => setOtpCode('123456')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--cta)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                          padding: 0
                        }}
                      >
                        Auto-fill Demo (123456)
                      </button>
                    </div>

                    <input 
                      id="auth-otp-input"
                      type="text"
                      maxLength={6}
                      required
                      value={otpCode}
                      onChange={e => setOtpCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="123456"
                      className="form-input"
                      style={{ letterSpacing: '6px', fontSize: '1.25rem', textAlign: 'center', fontWeight: 700 }}
                      autoFocus
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={loading || otpCode.length !== 6}
                    className="btn btn-cta"
                    style={{ width: '100%', minHeight: 44, fontWeight: 700, marginBottom: '12px' }}
                  >
                    {loading ? (
                      <><RefreshCw size={16} className="animate-spin" /> Verifying OTP...</>
                    ) : (
                      <><span>Verify & Sign In</span><CheckCircle2 size={16} /></>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => { setOtpStep(false); setOtpCode(''); setSuccessMessage(''); }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--text)',
                      opacity: 0.75,
                      fontSize: '0.78125rem',
                      display: 'block',
                      margin: '0 auto',
                      cursor: 'pointer'
                    }}
                  >
                    Change Phone Number (+91 {phoneNumber})
                  </button>
                </form>
              )}
            </div>
          )}

          {/* TAB 2: GOOGLE / GMAIL LOGIN */}
          {authMethod === 'google' && (
            <div>
              {/* Branded Google Sign-In Button */}
              <button
                type="button"
                onClick={() => handleGoogleLogin(email || 'candidate.aspirant@gmail.com')}
                disabled={loading}
                style={{
                  width: '100%',
                  minHeight: 46,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '12px',
                  backgroundColor: '#FFFFFF',
                  color: '#1F2937',
                  border: '1px solid #D1D5DB',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-xs)',
                  transition: 'background-color 0.15s ease'
                }}
              >
                {/* Official Google G Logo SVG */}
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                  <path fill="none" d="M0 0h48v48H0z"/>
                </svg>
                <span>Continue with Google</span>
              </button>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                margin: '18px 0',
                gap: '12px'
              }}>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
                <span style={{ fontSize: '0.75rem', color: 'var(--text)', opacity: 0.65 }}>OR ENTER GMAIL</span>
                <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border-light)' }} />
              </div>

              {/* Specific Gmail input */}
              <form onSubmit={(e) => { e.preventDefault(); handleGoogleLogin(email); }}>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label htmlFor="auth-gmail-input" className="form-label">
                    Gmail / Google Email Address
                  </label>
                  <input 
                    id="auth-gmail-input"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="yourname@gmail.com"
                    className="form-input"
                  />
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="btn btn-cta"
                  style={{ width: '100%', minHeight: 44, fontWeight: 700 }}
                >
                  {loading ? (
                    <><RefreshCw size={16} className="animate-spin" /> Authenticating...</>
                  ) : (
                    <><span>Sign In with Gmail</span><ArrowRight size={16} /></>
                  )}
                </button>
              </form>
            </div>
          )}

          {/* Privacy Footnote */}
          <div style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid var(--border-light)',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.75rem',
            color: 'var(--text)',
            opacity: 0.75
          }}>
            <Shield size={14} color="var(--cta)" style={{ flexShrink: 0 }} />
            <span>Zero-spam policy. Your contact info is only used to sync saved deadlines and verified alerts.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
