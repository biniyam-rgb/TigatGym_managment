import { useMemo } from 'react';

function formatReadableDate(dateStr) {
  if (!dateStr) return '—';
  const dt = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

function addDaysToIso(isoDateStr, days) {
  const dt = new Date(`${isoDateStr}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '';
  dt.setDate(dt.getDate() + days);
  return dt.toISOString().split('T')[0];
}

function calculatePlanEndDate(startIso, plan) {
  if (!startIso || !plan) return '';
  const dt = new Date(`${startIso}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '';

  const value = Number(plan.duration_value || 0);
  const type = String(plan.duration_type || '').toLowerCase();

  if (value > 0 && type.startsWith('month')) {
    dt.setMonth(dt.getMonth() + value);
  } else if (value > 0 && type.startsWith('year')) {
    dt.setFullYear(dt.getFullYear() + value);
  } else if (value > 0 && type.startsWith('week')) {
    dt.setDate(dt.getDate() + value * 7);
  } else {
    const days = Number(plan.duration_in_days || (type.startsWith('day') ? value : 30)) || 30;
    dt.setDate(dt.getDate() + days);
  }
  return dt.toISOString().split('T')[0];
}

function getPlanDurationLabel(plan) {
  if (!plan) return '';
  if (plan.duration_label) return plan.duration_label;
  const val = Number(plan.duration_value || 1);
  const unit = plan.duration_type || 'month';
  return `${val} ${unit}${val > 1 ? 's' : ''}`;
}

export default function MembershipRenewModal({
  isOpen,
  onClose,
  onSubmit,
  isSubmitting = false,
  title = 'Renew Membership Pass',
  memberName = 'Member',
  memberCode = 'ID',
  currentPlanName = '',
  currentEndDate = '',
  isCurrentlyActive = false,
  plans = [],
  selectedPlanId = '',
  onPlanChange,
  startDate = '',
  onStartDateChange,
  showStartDateInput = false,
  discount = '0',
  onDiscountChange,
  showDiscountInput = false,
  notes = '',
  onNotesChange,
  errorMessage = '',
  submitLabel = 'Confirm & Renew',
}) {
  const activePlan = useMemo(
    () => plans.find((p) => String(p.id) === String(selectedPlanId)) || null,
    [plans, selectedPlanId]
  );

  const effectiveStartDate = useMemo(() => {
    if (showStartDateInput && startDate) return startDate;
    const todayIso = new Date().toISOString().split('T')[0];
    if (isCurrentlyActive && currentEndDate) {
      const cleanEnd = String(currentEndDate).slice(0, 10);
      return addDaysToIso(cleanEnd, 1) || todayIso;
    }
    return todayIso;
  }, [showStartDateInput, startDate, isCurrentlyActive, currentEndDate]);

  const projectedEndDate = useMemo(
    () => calculatePlanEndDate(effectiveStartDate, activePlan),
    [effectiveStartDate, activePlan]
  );

  if (!isOpen) return null;

  const basePrice = Number(activePlan?.price || 0);
  const numericDiscount = showDiscountInput ? Math.min(basePrice, Math.max(0, Number(discount) || 0)) : 0;
  const netPayable = Math.max(0, basePrice - numericDiscount);
  const currency = activePlan?.currency || 'ETB';
  const notePresets = ['Cash received at reception', 'Telebirr transfer verified', 'CBE Bank transfer'];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card renew-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="renew-modal-header">
          <div className="renew-header-left">
            <div className="renew-header-icon">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                <path d="M16 21h5v-5" />
              </svg>
            </div>
            <div>
              <h3 className="renew-header-title">{title}</h3>
              <div className="renew-header-sub">
                <strong>{memberName}</strong>
                <span className="renew-code-pill">{memberCode}</span>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close renew modal"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <form onSubmit={onSubmit} noValidate>
          <div className="renew-layout-grid">
            {/* Left Column: Package Selection & Coverage Timeline */}
            <div className="renew-col">
              <div>
                <div className="renew-section-label">
                  <span>Choose Membership Package *</span>
                  <span style={{ fontWeight: 500, fontSize: 11, color: '#64748b' }}>
                    {plans.length} available {plans.length === 1 ? 'tier' : 'tiers'}
                  </span>
                </div>

                {plans.length === 0 ? (
                  <div style={{ padding: 14, borderRadius: 10, background: 'rgba(148,163,184,0.1)', fontSize: 12.5, color: '#64748b' }}>
                    No active membership plans found. Create a membership plan first.
                  </div>
                ) : (
                  <div className="renew-plan-grid">
                    {plans.map((p) => {
                      const isSelected = String(p.id) === String(selectedPlanId);
                      const durationLbl = getPlanDurationLabel(p);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          className={`renew-plan-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => onPlanChange(String(p.id))}
                        >
                          <div className="renew-plan-top">
                            <span className="renew-plan-name">{p.name}</span>
                            <span className="renew-plan-duration">{durationLbl}</span>
                          </div>
                          <div className="renew-plan-price-row">
                            <span className="renew-plan-price">
                              {Number(p.price || 0).toLocaleString()} {p.currency || 'ETB'}
                            </span>
                            {isSelected && (
                              <span className="renew-plan-check" aria-hidden="true">
                                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}

                {errorMessage && (
                  <div style={{ color: '#ef4444', fontSize: 12, fontWeight: 600, marginTop: 6 }}>
                    {errorMessage}
                  </div>
                )}
              </div>

              {activePlan && (
                <div className="renew-timeline-box">
                  <div className="renew-timeline-col">
                    <span className="renew-timeline-lbl">Coverage Starts</span>
                    <span className="renew-timeline-date">{formatReadableDate(effectiveStartDate)}</span>
                  </div>
                  <span className="renew-timeline-pill">+ {getPlanDurationLabel(activePlan)}</span>
                  <div className="renew-timeline-col end">
                    <span className="renew-timeline-lbl">New Expiry Date</span>
                    <span className="renew-timeline-date" style={{ color: '#10b981' }}>
                      {formatReadableDate(projectedEndDate)}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Current Status, Options, Notes & Payable Total */}
            <div className="renew-col">
              <div className={`renew-status-banner ${isCurrentlyActive ? '' : 'is-expired'}`}>
                <div>
                  <div style={{ fontWeight: 700 }}>
                    {currentPlanName ? `Current Plan: ${currentPlanName}` : 'No active membership on file'}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 2 }}>
                    {currentEndDate
                      ? `${isCurrentlyActive ? 'Current expiry' : 'Expired on'}: ${formatReadableDate(currentEndDate)}`
                      : 'Assign a package to grant instant turnstile access'}
                  </div>
                </div>
                <span className={`renew-status-badge ${isCurrentlyActive ? 'active' : 'expired'}`}>
                  {isCurrentlyActive ? 'Seamless (+1d Extension)' : 'Starts Immediately'}
                </span>
              </div>

              <div className={showStartDateInput || showDiscountInput ? 'renew-fields-grid' : undefined}>
                {showStartDateInput && (
                  <div>
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, display: 'block' }}>
                      Start Date *
                    </label>
                    <input
                      type="date"
                      className="reg-control"
                      style={{ width: '100%', height: 38, borderRadius: 8, padding: '0 10px', fontSize: 13 }}
                      value={startDate}
                      onChange={(e) => onStartDateChange?.(e.target.value)}
                      required
                    />
                  </div>
                )}

                {showDiscountInput && (
                  <div>
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, display: 'block' }}>
                      Discount ({currency})
                    </label>
                    <input
                      type="number"
                      min="0"
                      max={basePrice || undefined}
                      step="1"
                      className="form-input"
                      style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                      value={discount}
                      onChange={(e) => onDiscountChange?.(e.target.value)}
                      placeholder="0"
                    />
                  </div>
                )}

                <div>
                  <label className="form-label" style={{ fontSize: 12, fontWeight: 700, marginBottom: 4, display: 'block' }}>
                    Front-Desk Notes
                  </label>
                  <input
                    type="text"
                    className="form-input reg-control"
                    style={{ width: '100%', height: 38, borderRadius: 8, padding: '0 12px', fontSize: 13 }}
                    placeholder="Payment reference or remarks..."
                    value={notes}
                    onChange={(e) => onNotesChange?.(e.target.value)}
                  />
                  <div className="renew-note-chips">
                    {notePresets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className="renew-note-chip"
                        onClick={() => onNotesChange?.(preset)}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {activePlan && (
                <div className="renew-summary-strip">
                  <div className="renew-summary-breakdown">
                    <span>
                      Package: <strong>{basePrice.toLocaleString()} {currency}</strong>
                    </span>
                    {numericDiscount > 0 && (
                      <span style={{ color: '#10b981', fontWeight: 700 }}>
                        Discount: -{numericDiscount.toLocaleString()} {currency}
                      </span>
                    )}
                  </div>
                  <div className="renew-summary-total">
                    <div className="renew-summary-total-lbl">Total Payable</div>
                    <div className="renew-summary-total-val">
                      {netPayable.toLocaleString()} {currency}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="renew-modal-footer">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onClose}
              disabled={isSubmitting}
              style={{ padding: '8px 16px', fontSize: 13 }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="renew-btn-primary"
              disabled={isSubmitting || !selectedPlanId}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>{isSubmitting ? 'Processing...' : submitLabel}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
