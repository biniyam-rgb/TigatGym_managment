import { useState, useEffect } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';

// Crisp SVG Icons (Crisp White Dumbbell Emblem)
const DumbbellBadgeIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 5v14M18 5v14M3 8v8M21 8v8M6 12h12" />
  </svg>
);

const AlertCircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const MailIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

const LockIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const CrownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
    <path d="M5 20h14" />
  </svg>
);

const ShieldIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const ClipboardIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
  </svg>
);

const DumbbellIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 5v14M18 5v14M2 9v6M22 9v6M6 12h12" />
  </svg>
);

const UserIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const ZapIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff7a00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const MailCheckIcon = () => (
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#bfc3cc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
);

export default function LoginForm({
  onSuccess,
  onBackToHome,
  initialResetParams = null,
  onResetParamsConsumed,
}) {
  const { login } = useAuth();
  const [email, setEmail] = useState('receptionist@tigatgym.com');
  const [password, setPassword] = useState('Password123!');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Complete Self-Service Password Recovery Modal State
  const [isForgotModalOpen, setIsForgotModalOpen] = useState(() => Boolean(initialResetParams?.token));
  const [forgotStep, setForgotStep] = useState(() => (initialResetParams?.token ? 'reset' : 'request')); // 'request' | 'reset' | 'success'
  const [forgotEmail, setForgotEmail] = useState(() => initialResetParams?.email || '');
  const [resetCode, setResetCode] = useState(() => initialResetParams?.token || '');
  const [resetPassword, setResetPassword] = useState('');
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotMessage, setForgotMessage] = useState('');
  const [forgotError, setForgotError] = useState('');

  useEffect(() => {
    if (!initialResetParams?.token) return;
    setTimeout(() => {
      setIsForgotModalOpen(true);
      setForgotStep('reset');
      setForgotEmail(initialResetParams.email || '');
      setResetCode(initialResetParams.token || '');
      setForgotError('');
      setForgotMessage('Enter a new password below to finish recovering your account.');
      if (onResetParamsConsumed) onResetParamsConsumed();
    }, 0);
  }, [initialResetParams, onResetParamsConsumed]);

  // Guarantee black backdrop & pure white text on body during Login screen
  useEffect(() => {
    const prevBg = document.body.style.backgroundColor;
    const prevColor = document.body.style.color;
    document.body.style.backgroundColor = '#000000';
    document.body.style.color = '#ffffff';
    return () => {
      document.body.style.backgroundColor = prevBg;
      document.body.style.color = prevColor;
    };
  }, []);

  // Quick Demo fill accounts - Organized into 3 top (staff/gym) + 2 bottom (management)
  const demoAccounts = [
    { role: 'Member', email: 'member@tigatgym.com', pass: 'Password123!', icon: <UserIcon />, span: 'col-span-2' },
    { role: 'Trainer', email: 'trainer@tigatgym.com', pass: 'Password123!', icon: <DumbbellIcon />, span: 'col-span-2' },
    { role: 'Receptionist', email: 'receptionist@tigatgym.com', pass: 'Password123!', icon: <ClipboardIcon />, span: 'col-span-2' },
    { role: 'Admin', email: 'admin@tigatgym.com', pass: 'Password123!', icon: <ShieldIcon />, span: 'col-span-3' },
    { role: 'Owner', email: 'owner@tigatgym.com', pass: 'Password123!', icon: <CrownIcon />, span: 'col-span-3' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    try {
      await login(email.trim(), password);
      if (onSuccess) onSuccess();
    } catch (err) {
      setErrorMessage(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setErrorMessage('');
  };

  const handleOpenForgotModal = () => {
    setForgotEmail(email.trim());
    setResetCode('');
    setResetPassword('');
    setResetPasswordConfirm('');
    setShowResetPassword(false);
    setForgotError('');
    setForgotMessage('');
    setForgotStep('request');
    setIsForgotModalOpen(true);
  };

  const handleCloseForgotModal = () => {
    if (forgotLoading) return;
    setIsForgotModalOpen(false);
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');
    setForgotMessage('');

    const targetEmail = forgotEmail.trim();
    if (!targetEmail) {
      setForgotError('Please enter your registered email address.');
      return;
    }

    setForgotLoading(true);
    try {
      const res = await apiClient.forgotPassword(targetEmail);
      setForgotMessage(
        res?.message ||
          'If a personal email matches that account, a 6-digit reset code has been sent to your inbox.'
      );
      setForgotStep('reset');
    } catch (err) {
      setForgotError(err?.data?.message || err?.message || 'Unable to send password reset code right now.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setForgotError('');

    if (resetPassword.length < 8) {
      setForgotError('New password must be at least 8 characters long.');
      return;
    }
    if (resetPassword !== resetPasswordConfirm) {
      setForgotError('New password and confirmation do not match.');
      return;
    }

    setForgotLoading(true);
    try {
      const targetEmail = forgotEmail.trim();
      const res = await apiClient.resetPassword({
        email: targetEmail,
        token: resetCode.trim(),
        password: resetPassword,
        password_confirmation: resetPasswordConfirm,
      });
      setEmail(targetEmail);
      setPassword(resetPassword);
      setForgotMessage(res?.message || 'Your password has been reset successfully. You may now log in.');
      setForgotStep('success');
    } catch (err) {
      const firstFieldError =
        err?.errors?.token?.[0] ||
        err?.errors?.email?.[0] ||
        err?.errors?.password?.[0];
      setForgotError(firstFieldError || err?.data?.message || err?.message || 'Could not reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="gymcore-split-page">
      {/* Background Gym Photography */}
      <div className="gymcore-split-bg-photo" aria-hidden="true" />

      {/* Left Brand Column */}
      <div className="gymcore-split-left">
        <div className="gymcore-split-left-glow" aria-hidden="true" />

        

        {/* Top-Left Brand Logo & Name + Optional Return to Landing Page */}
        <div className="gymcore-split-brand-header" style={{ justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="gymcore-split-brand-badge">
              <DumbbellBadgeIcon />
            </div>
            <div className="gymcore-split-brand-text">
              <span className="brand-white">TIGAT</span>
              <span className="brand-orange">GYM</span>
            </div>
          </div>

          {onBackToHome && (
            <button
              type="button"
              onClick={onBackToHome}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '8px 14px',
                borderRadius: 9999,
                border: '1px solid rgba(255, 255, 255, 0.2)',
                background: 'rgba(13, 15, 20, 0.72)',
                backdropFilter: 'blur(8px)',
                color: '#f8fafc',
                fontSize: 12.5,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <span>← Back to Website</span>
            </button>
          )}
        </div>

        {/* Hero Motivational Headline & Description */}
        <div className="gymcore-split-hero">
          <div className="gymcore-split-accent-bar" />
          <div className="gymcore-split-headline" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff', textShadow: '0 4px 24px #000000, 0 2px 8px #000000, 0 0 30px #000000' }}>
            STRONGER EVERY<br />
            DAY.<br />
            BETTER EVERY<br />
            SESSION.
          </div>
          <p className="gymcore-split-description" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff' }}>
            Welcome to TIGAT GYM. Your fitness journey, membership, and training experience are powered by GymCore.
          </p>
        </div>

        {/* Bottom spacer for balanced alignment */}
        <div style={{ height: 16 }} />
      </div>

      {/* Right Form Column */}
      <div className="gymcore-split-right">
        <div className="gymcore-split-card">
          {/* GymCore App Heading */}
          <div className="gymcore-split-app-header">
            <div className="gymcore-split-app-name"><span style={{ color: "#ffffff" }}>Gym</span><span style={{ color: "#ff7a00" }}>Core</span></div>
            <div className="gymcore-split-app-sub">TIGAT GYM Management</div>
          </div>

          <div className="gymcore-split-welcome" style={{ color: '#ffffff', WebkitTextFillColor: '#ffffff', textShadow: '0 2px 12px rgba(0, 0, 0, 0.95)' }}>WELCOME BACK</div>
          <p className="gymcore-split-subtitle" style={{ color: '#cbd5e1', WebkitTextFillColor: '#cbd5e1' }}>Sign in to access your GymCore account.</p>

          {/* Error Message */}
          {errorMessage && (
            <div className="gymcore-split-error">
              <AlertCircleIcon />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="gymcore-split-form" autoComplete="off">
            {/* Email Address */}
            <div className="gymcore-field-group">
              <label htmlFor="gymcore-email" className="gymcore-field-label" style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>
                Email address
              </label>
              <div className="gymcore-input-box">
                <span className="gymcore-input-icon">
                  <MailIcon />
                </span>
                <input
                  id="gymcore-email"
                  type="email"
                  name="tigat_auth_usr"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="gymcore-split-input"
                  style={{ color: "#ffffff", backgroundColor: "#0d0f14" }}
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* Password */}
            <div className="gymcore-field-group">
              <label htmlFor="gymcore-pwd" className="gymcore-field-label" style={{ color: "#ffffff", WebkitTextFillColor: "#ffffff" }}>
                Password
              </label>
              <div className="gymcore-input-box">
                <span className="gymcore-input-icon">
                  <LockIcon />
                </span>
                <input
                  id="gymcore-pwd"
                  type={showPassword ? 'text' : 'password'}
                  name="tigat_auth_pwd"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="gymcore-split-input"
                  style={{ color: "#ffffff", backgroundColor: "#0d0f14" }}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="gymcore-pass-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Remember Me & Forgot Password */}
            <div className="gymcore-options-row">
              <label className="gymcore-remember-label" style={{ color: '#cbd5e1', WebkitTextFillColor: '#cbd5e1' }}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>

              <button
                type="button"
                onClick={handleOpenForgotModal}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#ff7a00',
                  WebkitTextFillColor: '#ff7a00',
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Forgot password?
              </button>
            </div>

            {/* Solid Orange Sign In Button */}
            <button
              type="submit"
              className="gymcore-btn-submit"
              style={{ color: "#000000", backgroundColor: "#ff7a00", WebkitTextFillColor: "#000000" }}
              disabled={isLoading}
            >
              {isLoading ? 'SIGNING IN...' : 'SIGN IN'}
            </button>
          </form>

          {/* Quick Demo Role Dock */}
          <div className="gymcore-split-demo-dock">
            <div className="gymcore-demo-header">
              <span className="gymcore-demo-title">
                <ZapIcon />
                <span>Quick Demo Sign-In</span>
              </span>
            </div>
            <div className="gymcore-demo-grid">
              {demoAccounts.map((acc) => {
                const isSelected = email === acc.email;
                return (
                  <button
                    key={acc.role}
                    type="button"
                    className={`gymcore-demo-btn ${acc.span} ${isSelected ? 'btn-active' : ''}`}
                    onClick={() => fillDemo(acc)}
                    title={`Autofill ${acc.role} credentials (${acc.email})`}
                  >
                    <span className="demo-btn-icon">{acc.icon}</span>
                    <span className="demo-btn-name">{acc.role}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Complete Self-Service Password Recovery Modal */}
      {isForgotModalOpen && (
        <div
          className="modal-backdrop"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.78)', backdropFilter: 'blur(6px)', zIndex: 1200 }}
          onClick={handleCloseForgotModal}
        >
          <div
            className="modal-card modal-wide-lg"
            style={{
              maxWidth: 560,
              width: 'min(94vw, 560px)',
              borderRadius: 16,
              padding: '22px 26px',
              boxShadow: '0 24px 55px rgba(0, 0, 0, 0.65)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="renew-modal-header" style={{ borderBottomColor: '#1e2636', marginBottom: 16, paddingBottom: 14 }}>
              <div className="renew-header-left">
                <div
                  className="renew-header-icon"
                  style={{
                    background: 'rgba(255, 122, 0, 0.14)',
                    borderColor: 'rgba(255, 122, 0, 0.35)',
                    color: '#ff7a00',
                  }}
                >
                  <LockIcon />
                </div>
                <div>
                  <h3 className="renew-header-title" style={{ margin: 0, fontSize: 18 }}>
                    {forgotStep === 'request'
                      ? 'Recover Your Password'
                      : forgotStep === 'reset'
                      ? 'Enter Verification Code'
                      : 'Password Updated'}
                  </h3>
                  <div className="renew-header-sub" style={{ color: '#94a3b8', fontSize: 12.5 }}>
                    Works for Member, Trainer, Receptionist, Admin & Owner accounts
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCloseForgotModal}
                disabled={forgotLoading}
                aria-label="Close modal"
                style={{ background: '#171c28', borderColor: '#2a3346', color: '#cbd5e1' }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {forgotError && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fca5a5',
                  WebkitTextFillColor: '#fca5a5',
                  padding: '10px 12px',
                  borderRadius: 10,
                  fontSize: 12.5,
                  fontWeight: 600,
                  marginBottom: 14,
                }}
              >
                <AlertCircleIcon />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotStep === 'request' && (
              <form onSubmit={handleForgotSubmit}>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '0 0 14px 0' }}>
                  Enter your registered email address and we will send a <strong>6-digit verification code</strong> valid for 60 minutes.
                </p>

                <div style={{ marginBottom: 14 }}>
                  <label
                    htmlFor="forgot-email-input"
                    style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6, color: '#e2e8f0' }}
                  >
                    Registered Email Address *
                  </label>
                  <input
                    id="forgot-email-input"
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="e.g. you@example.com"
                    style={{
                      width: '100%',
                      padding: '11px 14px',
                      borderRadius: 9,
                      border: '1px solid #283144',
                      background: '#131722',
                      color: '#ffffff',
                      WebkitTextFillColor: '#ffffff',
                      fontSize: 14,
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div
                  style={{
                    background: 'rgba(255, 122, 0, 0.08)',
                    border: '1px solid rgba(255, 122, 0, 0.25)',
                    borderRadius: 10,
                    padding: '10px 12px',
                    fontSize: 12,
                    color: '#cbd5e1',
                    lineHeight: 1.45,
                    marginBottom: 16,
                  }}
                >
                  <strong>No email on your account?</strong> Members registered without a personal email can ask <strong>Reception</strong> or <strong>Gym Management (Owner / Admin)</strong> to reset their password at the front desk.
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotError('');
                      setForgotMessage('');
                      setForgotStep('reset');
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#ff7a00',
                      WebkitTextFillColor: '#ff7a00',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    Already have a 6-digit code? →
                  </button>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCloseForgotModal}
                      disabled={forgotLoading}
                      style={{ background: '#171c28', borderColor: '#2a3346', color: '#e2e8f0', WebkitTextFillColor: '#e2e8f0' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      style={{
                        background: '#ff7a00',
                        color: '#000000',
                        WebkitTextFillColor: '#000000',
                        border: 'none',
                        borderRadius: 9,
                        padding: '10px 18px',
                        fontSize: 13,
                        fontWeight: 800,
                        cursor: forgotLoading ? 'wait' : 'pointer',
                      }}
                    >
                      {forgotLoading ? 'Sending Code...' : 'Send Reset Code'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {forgotStep === 'reset' && (
              <form onSubmit={handleResetPasswordSubmit}>
                {forgotMessage && (
                  <div
                    style={{
                      background: 'rgba(16, 185, 129, 0.12)',
                      border: '1px solid rgba(16, 185, 129, 0.35)',
                      color: '#6ee7b7',
                      WebkitTextFillColor: '#6ee7b7',
                      borderRadius: 10,
                      padding: '10px 12px',
                      fontSize: 12.5,
                      lineHeight: 1.45,
                      marginBottom: 14,
                    }}
                  >
                    {forgotMessage}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginBottom: 14 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5, color: '#cbd5e1' }}>
                      Registered Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="you@example.com"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #283144',
                        background: '#131722',
                        color: '#ffffff',
                        WebkitTextFillColor: '#ffffff',
                        fontSize: 13.5,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5, color: '#cbd5e1' }}>
                      6-Digit Reset Code *
                    </label>
                    <input
                      type="text"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      placeholder="e.g. 483920"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #283144',
                        background: '#131722',
                        color: '#ffffff',
                        WebkitTextFillColor: '#ffffff',
                        fontSize: 14,
                        fontWeight: 700,
                        letterSpacing: 2,
                        fontFamily: 'ui-monospace, monospace',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 }}>
                      <label style={{ fontSize: 12, fontWeight: 700, color: '#cbd5e1' }}>
                        New Password *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowResetPassword((p) => !p)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: '#ff7a00',
                          WebkitTextFillColor: '#ff7a00',
                          fontSize: 11.5,
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        {showResetPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={resetPassword}
                      onChange={(e) => setResetPassword(e.target.value)}
                      placeholder="Minimum 8 characters"
                      autoComplete="new-password"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #283144',
                        background: '#131722',
                        color: '#ffffff',
                        WebkitTextFillColor: '#ffffff',
                        fontSize: 13.5,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5, color: '#cbd5e1' }}>
                      Confirm Password *
                    </label>
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={resetPasswordConfirm}
                      onChange={(e) => setResetPasswordConfirm(e.target.value)}
                      placeholder="Repeat new password"
                      autoComplete="new-password"
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: 8,
                        border: '1px solid #283144',
                        background: '#131722',
                        color: '#ffffff',
                        WebkitTextFillColor: '#ffffff',
                        fontSize: 13.5,
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, paddingTop: 6 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotError('');
                      setForgotMessage('');
                      setForgotStep('request');
                    }}
                    disabled={forgotLoading}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      WebkitTextFillColor: '#94a3b8',
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    ← Resend Reset Code
                  </button>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCloseForgotModal}
                      disabled={forgotLoading}
                      style={{ background: '#171c28', borderColor: '#2a3346', color: '#e2e8f0', WebkitTextFillColor: '#e2e8f0' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={forgotLoading}
                      style={{
                        background: '#ff7a00',
                        color: '#000000',
                        WebkitTextFillColor: '#000000',
                        border: 'none',
                        borderRadius: 9,
                        padding: '10px 18px',
                        fontSize: 13,
                        fontWeight: 800,
                        cursor: forgotLoading ? 'wait' : 'pointer',
                      }}
                    >
                      {forgotLoading ? 'Updating...' : 'Reset Password'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {forgotStep === 'success' && (
              <div style={{ textAlign: 'center', padding: '14px 8px 6px' }}>
                <div style={{ marginBottom: 12, display: 'flex', justifyContent: 'center' }}>
                  <MailCheckIcon />
                </div>
                <h4 style={{ margin: '0 0 8px 0', fontSize: 17 }}>Password Reset Complete</h4>
                <p style={{ fontSize: 13.5, lineHeight: 1.55, margin: '0 0 18px 0' }}>
                  {forgotMessage}
                </p>
                <button
                  type="button"
                  onClick={() => setIsForgotModalOpen(false)}
                  style={{
                    background: '#ff7a00',
                    color: '#000000',
                    WebkitTextFillColor: '#000000',
                    border: 'none',
                    borderRadius: 9,
                    padding: '11px 24px',
                    fontSize: 13.5,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  Continue to Sign In
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
