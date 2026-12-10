import { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import './MemberMembershipCardView.css';

// Crisp theme-aware SVG Icons
const Icons = {
  LaurelCrown: ({ size = 32, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {/* Center Crown */}
      <path d="M14 28 L17 18 L24 23 L31 18 L34 28 Z" fill="rgba(255, 138, 0, 0.22)" stroke={color} strokeWidth="2.2" />
      <path d="M13 28 H35" stroke={color} strokeWidth="2.5" />
      {/* Left Laurel Branch */}
      <path d="M10 36 C7 30 7 21 13 15" stroke={color} strokeWidth="2" />
      <path d="M10 30 C7 28 6 25 8 22 C10 24 11 27 10 30 Z" fill={color} />
      <path d="M11 23 C9 20 9 17 12 15 C13 18 13 21 11 23 Z" fill={color} />
      <path d="M14 17 C12 14 13 11 16 10 C17 13 16 16 14 17 Z" fill={color} />
      {/* Right Laurel Branch */}
      <path d="M38 36 C41 30 41 21 35 15" stroke={color} strokeWidth="2" />
      <path d="M38 30 C41 28 42 25 40 22 C38 24 37 27 38 30 Z" fill={color} />
      <path d="M37 23 C39 20 39 17 36 15 C35 18 35 21 37 23 Z" fill={color} />
      <path d="M34 17 C36 14 35 11 32 10 C31 13 32 16 34 17 Z" fill={color} />
      {/* Base Accent */}
      <circle cx="24" cy="32" r="1.5" fill={color} />
    </svg>
  ),
  Calendar: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  CalendarPlus: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
      <line x1="12" y1="13" x2="12" y2="17" />
      <line x1="10" y1="15" x2="14" y2="15" />
    </svg>
  ),
  Clock: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Info: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  ),
  Check: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  History: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l4 2" />
    </svg>
  ),
  ArrowRight: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  BadgeId: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 15 15" />
    </svg>
  ),
  CreditCard: ({ size = 20, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  ),
};

function formatDisplayDate(dateStr) {
  if (!dateStr) return '—';
  const clean = String(dateStr).split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dateObj = new Date(y, m, d);
    if (!isNaN(dateObj.getTime())) {
      return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  }
  const fallback = new Date(dateStr);
  return isNaN(fallback.getTime()) ? clean : fallback.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function MemberMembershipCardSkeleton() {
  return (
    <div className="mem-view-container" style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
      {/* 1. Hero Plan Card Skeleton */}
      <section className="mem-plan-hero-card">
        <div className="mem-plan-badge-row">
          <div className="skeleton-pulse" style={{ width: 80, height: 26, borderRadius: 20 }} />
        </div>
        <div className="mem-plan-hero-main">
          <div className="mem-plan-title-group">
            <div className="skeleton-pulse" style={{ width: 52, height: 52, borderRadius: 14 }} />
            <div className="mem-plan-title-meta" style={{ gap: 8 }}>
              <div className="skeleton-pulse" style={{ width: 220, height: 26, borderRadius: 6 }} />
              <div className="skeleton-pulse" style={{ width: 140, height: 14, borderRadius: 4 }} />
            </div>
          </div>
          <div className="mem-plan-metrics-strip">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="mem-metric-item">
                <div className="skeleton-pulse" style={{ width: 34, height: 34, borderRadius: 8 }} />
                <div className="mem-metric-col" style={{ gap: 6 }}>
                  <div className="skeleton-pulse" style={{ width: 70, height: 12, borderRadius: 4 }} />
                  <div className="skeleton-pulse" style={{ width: 95, height: 16, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mem-progress-wrapper" style={{ marginTop: 16 }}>
          <div className="skeleton-pulse" style={{ width: '100%', height: 6, borderRadius: 99 }} />
        </div>
      </section>

      {/* 2. Middle Grid: Details & Timeline Skeleton */}
      <section className="mem-mid-grid">
        <div className="mem-card">
          <div className="mem-card-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="skeleton-pulse" style={{ width: 30, height: 30, borderRadius: 8 }} />
            <div className="skeleton-pulse" style={{ width: 150, height: 20, borderRadius: 6 }} />
          </div>
          <div className="mem-details-list" style={{ gap: 16, padding: '16px 0' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="mem-detail-row" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="skeleton-pulse" style={{ width: '30%', height: 14, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: '50%', height: 14, borderRadius: 4 }} />
              </div>
            ))}
          </div>
        </div>

        <div className="mem-card">
          <div className="mem-card-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="skeleton-pulse" style={{ width: 30, height: 30, borderRadius: 8 }} />
            <div className="skeleton-pulse" style={{ width: 160, height: 20, borderRadius: 6 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '16px 0' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div className="skeleton-pulse" style={{ width: 34, height: 34, borderRadius: '50%', flexShrink: 0 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, width: '100%' }}>
                  <div className="skeleton-pulse" style={{ width: '45%', height: 14, borderRadius: 4 }} />
                  <div className="skeleton-pulse" style={{ width: '25%', height: 12, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Bottom Grid: History & Motivation Banner Skeleton */}
      <section className="mem-bottom-grid">
        <div className="mem-card">
          <div className="mem-card-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div className="skeleton-pulse" style={{ width: 30, height: 30, borderRadius: 8 }} />
            <div className="skeleton-pulse" style={{ width: 150, height: 20, borderRadius: 6 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '14px 0' }}>
            <div className="skeleton-pulse" style={{ width: '100%', height: 34, borderRadius: 6 }} />
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton-pulse" style={{ width: '100%', height: 28, borderRadius: 6 }} />
            ))}
          </div>
        </div>

        <div className="mem-motivation-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 24 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="skeleton-pulse" style={{ width: '65%', height: 24, borderRadius: 6 }} />
            <div className="skeleton-pulse" style={{ width: '45%', height: 14, borderRadius: 4 }} />
          </div>
          <div className="skeleton-pulse" style={{ width: 170, height: 38, borderRadius: 10, marginTop: 24 }} />
        </div>
      </section>
    </div>
  );
}

export default function MemberMembershipCardView({ onNavigate, initialSubscription, initialSubscriptions }) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(!initialSubscription && !initialSubscriptions);
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions || []);

  // Fetch Member's subscriptions if not provided
  const fetchSubscriptions = useCallback(async () => {
    if (initialSubscriptions && initialSubscriptions.length > 0) return;
    setIsLoading(true);
    try {
      const res = await apiClient.getSubscriptions();
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      setSubscriptions(list);
    } catch (err) {
      console.error('Failed to load membership subscriptions:', err);
    } finally {
      setIsLoading(false);
    }
  }, [initialSubscriptions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSubscriptions();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchSubscriptions]);

  // Find active pass (or fallback to latest historical pass if cancelled/expired/frozen)
  const todayStr = new Date().toISOString().slice(0, 10);
  const activeSub = useMemo(() => {
    if (initialSubscription) return initialSubscription;
    const validActive = subscriptions.find(
      (s) => (s.status === 'active' || s.status === 'expiring_soon') && (!s.end_date || s.end_date >= todayStr)
    );
    return validActive || subscriptions[0] || null;
  }, [initialSubscription, subscriptions, todayStr]);

  const effectivePassStatus = useMemo(() => {
    if (!activeSub) return 'expired';
    if (activeSub.status === 'cancelled') return 'cancelled';
    if (activeSub.status === 'frozen') return 'frozen';
    const endIso = activeSub.end_date || activeSub.expires_at;
    if (activeSub.status === 'expired' || (endIso && String(endIso).slice(0, 10) < todayStr)) {
      return 'expired';
    }
    return 'active';
  }, [activeSub, todayStr]);

  const memberCode = user?.member_profile?.member_code || user?.member_code || `TG-${String(user?.id || 1).padStart(4, '0')}`;
  const planName = activeSub?.plan?.name || activeSub?.plan_name || 'No Active Plan';
  const startDateStr = formatDisplayDate(activeSub?.start_date || activeSub?.created_at);
  const expiryDateStr = formatDisplayDate(activeSub?.end_date || activeSub?.expires_at);

  // Remaining days calculation
  const remainingDays = useMemo(() => {
    if (effectivePassStatus !== 'active') return 0;
    if (typeof activeSub?.days_remaining === 'number') return Math.max(0, activeSub.days_remaining);
    const expDate = activeSub?.end_date || activeSub?.expires_at;
    if (!expDate) return 0;
    const exp = new Date(expDate);
    const now = new Date();
    const diff = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [activeSub, effectivePassStatus]);

  // Elapsed / Duration percentage for progress bar
  const progressPercent = useMemo(() => {
    const start = activeSub?.start_date ? new Date(activeSub.start_date).getTime() : Date.now() - 10 * 86400000;
    const end = (activeSub?.end_date || activeSub?.expires_at) ? new Date(activeSub.end_date || activeSub.expires_at).getTime() : Date.now() + 18 * 86400000;
    const now = Date.now();
    if (end <= start) return 100;
    const percent = Math.min(100, Math.max(0, Math.round(((now - start) / (end - start)) * 100)));
    return isNaN(percent) ? 55 : percent;
  }, [activeSub]);

  const durationText = activeSub?.plan?.duration_value
    ? `${activeSub.plan.duration_value} ${activeSub.plan.duration_type || 'Month'}`
    : '1 Month';

  const priceText = activeSub?.price || activeSub?.plan?.price
    ? `${Number(activeSub?.price || activeSub?.plan?.price).toLocaleString()} ETB`
    : '2,500 ETB';

  const billingType = activeSub?.plan?.duration_type
    ? `${activeSub.plan.duration_type.charAt(0).toUpperCase() + activeSub.plan.duration_type.slice(1)}`
    : 'Monthly';

  if (isLoading) {
    return <MemberMembershipCardSkeleton />;
  }

  return (
    <div className="mem-view-container">
      {/* ─── 1. TOP ACTIVE MEMBERSHIP PLAN CARD ──────────────────────────── */}
      <section className="mem-plan-hero-card">
        {/* Status Badge in Top Left */}
        <div className="mem-plan-badge-row">
          <span className={`mem-status-pill ${effectivePassStatus}`}>
            <span className="mem-status-dot" />
            {effectivePassStatus === 'cancelled'
              ? 'Cancelled'
              : effectivePassStatus === 'frozen'
              ? 'Frozen'
              : effectivePassStatus === 'expired'
              ? 'Expired'
              : 'Active'}
          </span>
        </div>

        {/* Main Content: Title Block + 4 Data Columns */}
        <div className="mem-plan-hero-main">
          {/* Left Title & Laurel Crown Badge */}
          <div className="mem-plan-title-group">
            <div className="mem-plan-crown-badge" title="TigatGym Premium Athlete Pass">
              <Icons.LaurelCrown size={26} />
            </div>
            <div className="mem-plan-title-meta">
              <h2 className="mem-plan-name">{planName}</h2>
              <p className="mem-plan-tagline">Train harder. Live healthier.</p>
            </div>
          </div>

          {/* 4 Quick Metrics Columns */}
          <div className="mem-plan-metrics-strip">
            <div className="mem-metric-item">
              <span className="mem-metric-icon"><Icons.Calendar size={15} /></span>
              <div className="mem-metric-col">
                <span className="mem-metric-label">Start Date</span>
                <span className="mem-metric-val">{startDateStr}</span>
              </div>
            </div>

            <div className="mem-metric-item">
              <span className="mem-metric-icon"><Icons.CalendarPlus size={15} /></span>
              <div className="mem-metric-col">
                <span className="mem-metric-label">Expiry Date</span>
                <span className="mem-metric-val">{expiryDateStr}</span>
              </div>
            </div>

            <div className="mem-metric-item">
              <span className="mem-metric-icon"><Icons.Clock size={15} /></span>
              <div className="mem-metric-col">
                <span className="mem-metric-label">Remaining Days</span>
                <span className="mem-metric-val highlight-orange">{remainingDays} Days</span>
              </div>
            </div>

            <div className="mem-metric-item">
              <span className="mem-metric-icon"><Icons.BadgeId size={15} /></span>
              <div className="mem-metric-col">
                <span className="mem-metric-label">Membership ID</span>
                <span className="mem-metric-val code-id">{memberCode}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Duration Progress Track */}
        <div className="mem-progress-wrapper">
          <div className="mem-progress-track" title={`${progressPercent}% duration elapsed`}>
            <div className="mem-progress-fill" style={{ width: `${progressPercent}%` }} />
          </div>
        </div>
      </section>

      {/* ─── 2. MIDDLE ROW: DETAILS & TIMELINE ──────────────────────────── */}
      <section className="mem-mid-grid">
        {/* Left: Membership Details */}
        <div className="mem-card">
          <div className="mem-card-header">
            <div className="mem-card-header-icon">
              <Icons.Info size={16} />
            </div>
            <h3 className="mem-card-title">Membership Details</h3>
          </div>

          <div className="mem-details-list">
            <div className="mem-detail-row">
              <span className="mem-detail-key">Plan Name</span>
              <span className="mem-detail-val">: {planName}</span>
            </div>
            <div className="mem-detail-row">
              <span className="mem-detail-key">Membership Type</span>
              <span className="mem-detail-val">: {billingType}</span>
            </div>
            <div className="mem-detail-row">
              <span className="mem-detail-key">Duration</span>
              <span className="mem-detail-val">: {durationText}</span>
            </div>
            <div className="mem-detail-row">
              <span className="mem-detail-key">Price</span>
              <span className="mem-detail-val">: {priceText}</span>
            </div>
            <div className="mem-detail-row">
              <span className="mem-detail-key">Benefits</span>
              <span className="mem-detail-val">: Access to all facilities, group classes & more</span>
            </div>
          </div>
        </div>

        {/* Right: Membership Timeline */}
        <div className="mem-card">
          <div className="mem-card-header">
            <div className="mem-card-header-icon">
              <Icons.Clock size={16} />
            </div>
            <h3 className="mem-card-title">Membership Timeline</h3>
          </div>

          <div className="mem-timeline-stepper">
            <div className="mem-timeline-line" />

            {/* Step 1: Purchased */}
            <div className="mem-step-node">
              <div className="mem-step-circle">
                <Icons.Check size={16} />
              </div>
              <div className="mem-step-meta">
                <span className="mem-step-title">Membership Purchased</span>
                <span className="mem-step-date">{startDateStr}</span>
              </div>
            </div>

            {/* Step 2: Activated */}
            <div className="mem-step-node">
              <div className="mem-step-circle">
                <Icons.Check size={16} />
              </div>
              <div className="mem-step-meta">
                <span className="mem-step-title">Membership Activated</span>
                <span className="mem-step-date">{startDateStr}</span>
              </div>
            </div>

            {/* Step 3: Expires */}
            <div className="mem-step-node">
              <div className="mem-step-circle active-calendar">
                <Icons.Calendar size={17} />
              </div>
              <div className="mem-step-meta">
                <span className="mem-step-title">Membership Expires</span>
                <span className="mem-step-date">{expiryDateStr}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── 3. BOTTOM ROW: HISTORY TABLE & MOTIVATION BANNER ────────────── */}
      <section className="mem-bottom-grid">
        {/* Left: Membership History */}
        <div className="mem-card">
          <div className="mem-card-header">
            <div className="mem-card-header-icon">
              <Icons.History size={16} />
            </div>
            <h3 className="mem-card-title">Membership History</h3>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="mem-history-table">
              <thead>
                <tr>
                  <th>Plan</th>
                  <th>Start Date</th>
                  <th>Expiry Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.length === 0 ? (
                  <tr>
                    <td style={{ fontWeight: 600 }}>{planName}</td>
                    <td>{startDateStr}</td>
                    <td>{expiryDateStr}</td>
                    <td>
                      <span className="mem-status-pill active">
                        <span className="mem-status-dot" />
                        Active
                      </span>
                    </td>
                  </tr>
                ) : (
                  subscriptions.map((sub, idx) => {
                    const isSubActive = sub.status === 'active' || sub.status === 'expiring_soon';
                    const isSubFrozen = sub.status === 'frozen';
                    return (
                      <tr key={sub.id || idx}>
                        <td style={{ fontWeight: 600 }}>{sub.plan?.name || sub.plan_name || 'Standard Pass'}</td>
                        <td>{formatDisplayDate(sub.start_date || sub.created_at)}</td>
                        <td>{formatDisplayDate(sub.end_date || sub.expires_at)}</td>
                        <td>
                          <span className={`mem-status-pill ${isSubActive ? 'active' : isSubFrozen ? 'frozen' : 'expired'}`}>
                            {isSubActive && <span className="mem-status-dot" />}
                            {isSubActive ? 'Active' : isSubFrozen ? 'Frozen' : 'Expired'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Fitness Motivational Banner */}
        <div className="mem-motivation-card">
          <div className="mem-motivation-corner-ribbon" />
          <div className="mem-motivation-content">
            <div className="mem-motivation-title-wrap">
              <span className="mem-motivation-title-main">Your Fitness</span>
              <span className="mem-motivation-title-accent">Our Priority</span>
            </div>
            <p className="mem-motivation-sub">Stay consistent, achieve more!</p>
          </div>

          {onNavigate && (
            <button
              type="button"
              className="mem-motivation-btn"
              onClick={() => onNavigate('progress')}
              title="View your workout and fitness progress"
            >
              <span>View Your Progress</span>
              <Icons.ArrowRight size={14} />
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
