import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import QRCodeDisplay from './QRCodeDisplay';
import './MemberAttendanceHistory.css';

// Crisp theme-aware SVG icons
const Icons = {
  CalendarCheck: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8 2v4" />
      <path d="M16 2v4" />
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <path d="M3 10h18" />
      <path d="m9 16 2 2 4-4" />
    </svg>
  ),
  Clock: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  QrCode: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="5" height="5" x="3" y="3" rx="1" />
      <rect width="5" height="5" x="16" y="3" rx="1" />
      <rect width="5" height="5" x="3" y="16" rx="1" />
      <path d="M21 16h-3a2 2 0 0 0-2 2v3" />
      <path d="M21 21v.01" />
      <path d="M12 7v3a2 2 0 0 1-2 2H7" />
      <path d="M3 12h.01" />
      <path d="M12 3h.01" />
      <path d="M12 16v.01" />
      <path d="M16 12h1" />
      <path d="M21 12v.01" />
      <path d="M12 21v-1" />
    </svg>
  ),
  Refresh: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  ),
  Search: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  TrendingUp: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  Activity: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  CheckCircle: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  X: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

function formatVisitDate(dateStr) {
  if (!dateStr) return { primary: '—', sub: '' };
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return { primary: String(dateStr), sub: '' };
  const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
  const formatted = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return { primary: `${weekday}, ${formatted}`, sub: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) };
}

function formatVisitTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return String(dateStr);
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
}

function calculateDuration(checkIn, checkOut) {
  if (!checkIn) return '—';
  const inTime = new Date(checkIn);
  if (isNaN(inTime.getTime())) return '—';

  const outTime = checkOut ? new Date(checkOut) : new Date();
  if (isNaN(outTime.getTime())) return '—';

  const diffMs = outTime.getTime() - inTime.getTime();
  if (diffMs <= 0) return 'Just started';

  const diffMins = Math.floor(diffMs / (1000 * 60));
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;

  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
}

export default function MemberAttendanceHistory() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'inside' | 'completed'
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  // Derived user identifiers
  const memberCode = user?.member_profile?.member_code || user?.member_code || `MEM-${String(user?.id || 1).padStart(5, '0')}`;
  const qrToken = `TIGAT-GYM-PASS:${memberCode}:${user?.id}`;

  const loadAttendanceData = useCallback(async () => {
    setIsLoading(true);
    try {
      const recRes = await apiClient.getAttendance({ page, per_page: 25, search: search.trim() || undefined });

      if (recRes?.data) {
        setRecords(Array.isArray(recRes.data) ? recRes.data : []);
        if (recRes.meta) {
          setMeta(recRes.meta);
        }
      }
    } catch (err) {
      console.error('Failed to load member attendance:', err);
    } finally {
      setIsLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAttendanceData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAttendanceData]);

  // Check if member is currently checked in (open check-in today with no check_out_time)
  const currentOpenVisit = useMemo(() => {
    return records.find((r) => !r.check_out_time && (r.status === 'admitted' || r.status === 'inside')) || null;
  }, [records]);

  // Derived KPIs
  const totalVisits = meta.total || records.length;
  const visitsThisMonth = useMemo(() => {
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth();
    return records.filter((r) => {
      const d = new Date(r.check_in_time || r.created_at);
      return d.getFullYear() === currYear && d.getMonth() === currMonth;
    }).length;
  }, [records]);

  // Calculate average session duration
  const avgDurationFormatted = useMemo(() => {
    const completed = records.filter((r) => r.check_in_time && r.check_out_time);
    if (completed.length === 0) return '—';

    let totalMins = 0;
    completed.forEach((r) => {
      const start = new Date(r.check_in_time);
      const end = new Date(r.check_out_time);
      const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60));
      if (diff > 0 && diff < 600) {
        totalMins += diff;
      }
    });

    const avg = Math.round(totalMins / completed.length);
    const hrs = Math.floor(avg / 60);
    const mins = avg % 60;
    return hrs > 0 ? `${hrs}h ${mins}m` : `${mins}m`;
  }, [records]);

  // Filtered Records based on status filter
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      if (statusFilter === 'inside') {
        return !r.check_out_time && (r.status === 'admitted' || r.status === 'inside');
      }
      if (statusFilter === 'completed') {
        return Boolean(r.check_out_time) || r.status === 'completed';
      }
      return true;
    });
  }, [records, statusFilter]);

  return (
    <div className="member-attendance-container">
      {/* Top Action: My Digital Pass */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 4 }}>
        <button
          type="button"
          className="member-att-qr-btn"
          onClick={() => setIsQRModalOpen(true)}
          title="Open Turnstile Optical Pass QR"
        >
          <Icons.QrCode size={16} />
          <span>My Digital Pass</span>
        </button>
      </div>

      {/* 4 Attendance KPI Summary Cards */}
      <div className="member-att-kpis">
        {/* Total Visits */}
        <div className="member-att-kpi-card">
          <div className="member-att-kpi-top">
            <span className="member-att-kpi-label">Total Gym Visits</span>
            <div className="member-att-kpi-icon" style={{ background: 'rgba(255, 138, 0, 0.1)', color: '#ff8a00' }}>
              <Icons.Activity size={17} />
            </div>
          </div>
          <div className="member-att-kpi-val">
            {isLoading ? <div className="skeleton-pulse" style={{ width: 45, height: 26, borderRadius: 4 }} /> : totalVisits}
          </div>
          <span className="member-att-kpi-sub">
            <Icons.CheckCircle size={12} color="#10b981" />
            <span>All-time verified check-ins</span>
          </span>
        </div>

        {/* This Month */}
        <div className="member-att-kpi-card">
          <div className="member-att-kpi-top">
            <span className="member-att-kpi-label">This Month</span>
            <div className="member-att-kpi-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
              <Icons.TrendingUp size={17} />
            </div>
          </div>
          <div className="member-att-kpi-val">
            {isLoading ? <div className="skeleton-pulse" style={{ width: 45, height: 26, borderRadius: 4 }} /> : visitsThisMonth}
          </div>
          <span className="member-att-kpi-sub">
            <span>Current monthly workout cadence</span>
          </span>
        </div>

        {/* Average Duration */}
        <div className="member-att-kpi-card">
          <div className="member-att-kpi-top">
            <span className="member-att-kpi-label">Avg. Workout Duration</span>
            <div className="member-att-kpi-icon" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7' }}>
              <Icons.Clock size={17} />
            </div>
          </div>
          <div className="member-att-kpi-val">
            {isLoading ? <div className="skeleton-pulse" style={{ width: 70, height: 26, borderRadius: 4 }} /> : avgDurationFormatted}
          </div>
          <span className="member-att-kpi-sub">
            <span>Average stay per gym session</span>
          </span>
        </div>

        {/* Live Facility Floor Status */}
        <div className="member-att-kpi-card">
          <div className="member-att-kpi-top">
            <span className="member-att-kpi-label">Floor Status</span>
            <div className="member-att-kpi-icon" style={{ background: currentOpenVisit ? 'rgba(34, 197, 94, 0.15)' : 'rgba(148, 163, 184, 0.1)', color: currentOpenVisit ? '#22c55e' : '#94a3b8' }}>
              <Icons.CalendarCheck size={17} />
            </div>
          </div>
          <div style={{ marginTop: 6 }}>
            {isLoading ? (
              <div className="skeleton-pulse" style={{ width: 95, height: 24, borderRadius: 12 }} />
            ) : currentOpenVisit ? (
              <span className="member-att-live-pill inside">
                <span className="pulse-dot" />
                <span>On Floor ({calculateDuration(currentOpenVisit.check_in_time)})</span>
              </span>
            ) : (
              <span className="member-att-live-pill outside">
                <span>Not in Gym</span>
              </span>
            )}
          </div>
          <span className="member-att-kpi-sub" style={{ marginTop: 4 }}>
            {isLoading ? (
              <div className="skeleton-pulse" style={{ width: 140, height: 12, borderRadius: 4, marginTop: 4 }} />
            ) : currentOpenVisit ? (
              `Checked in at ${formatVisitTime(currentOpenVisit.check_in_time)}`
            ) : (
              'Scan QR at turnstile for entry'
            )}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="member-att-filter-card">
        <div className="member-att-search-wrap">
          <div className="member-att-search-icon">
            <Icons.Search size={15} />
          </div>
          <input
            type="text"
            className="member-att-search-input"
            placeholder="Search by pass name, notes, or turnstile method..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <div className="member-att-filter-group">
          <select
            className="member-att-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Visits ({records.length})</option>
            <option value="inside">Active Floor Visits</option>
            <option value="completed">Completed Sessions</option>
          </select>
        </div>
      </div>

      {/* Visits Table */}
      <div className="member-att-table-card">
        {isLoading ? (
          <div style={{ overflowX: 'auto', padding: '12px 16px' }}>
            <table className="member-att-table">
              <thead>
                <tr>
                  <th>Visit Date</th>
                  <th>Check-In Time</th>
                  <th>Check-Out Time</th>
                  <th>Session Duration</th>
                  <th>Membership Pass</th>
                  <th>Verification Status</th>
                </tr>
              </thead>
              <tbody>
                {[1, 2, 3, 4, 5].map((i) => (
                  <tr key={i}>
                    <td><div className="skeleton-pulse" style={{ width: 110, height: 16, borderRadius: 4 }} /></td>
                    <td><div className="skeleton-pulse" style={{ width: 90, height: 16, borderRadius: 4 }} /></td>
                    <td><div className="skeleton-pulse" style={{ width: 80, height: 16, borderRadius: 4 }} /></td>
                    <td><div className="skeleton-pulse" style={{ width: 75, height: 22, borderRadius: 12 }} /></td>
                    <td><div className="skeleton-pulse" style={{ width: 130, height: 16, borderRadius: 4 }} /></td>
                    <td><div className="skeleton-pulse" style={{ width: 85, height: 22, borderRadius: 12 }} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="member-att-empty">
            <div className="member-att-empty-icon">
              <Icons.CalendarCheck size={28} />
            </div>
            <h4>No Attendance Records Found</h4>
            <p>
              Your check-ins at the Tigat Gym optical turnstiles and front desk will automatically appear here. Present your Digital QR Pass to record your next visit!
            </p>
            <button
              type="button"
              className="member-att-qr-btn"
              onClick={() => setIsQRModalOpen(true)}
              style={{ marginTop: 8 }}
            >
              <Icons.QrCode size={15} />
              <span>Show My QR Pass</span>
            </button>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="member-att-table">
              <thead>
                <tr>
                  <th>Visit Date</th>
                  <th>Check-In Time</th>
                  <th>Check-Out Time</th>
                  <th>Session Duration</th>
                  <th>Membership Pass</th>
                  <th>Verification Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((r) => {
                  const dateInfo = formatVisitDate(r.check_in_time || r.created_at);
                  const inTime = formatVisitTime(r.check_in_time);
                  const outTime = r.check_out_time ? formatVisitTime(r.check_out_time) : null;
                  const isCurrent = !r.check_out_time && (r.status === 'admitted' || r.status === 'inside');
                  const duration = calculateDuration(r.check_in_time, r.check_out_time);
                  const planName = r.subscription?.plan?.name || r.notes || 'Standard Gym Pass';
                  const isTurnstile = (r.verification_method || '').toLowerCase().includes('qr') || (r.notes || '').toLowerCase().includes('turnstile');

                  return (
                    <tr key={r.id}>
                      <td>
                        <div className="att-date-col">
                          <span className="att-date-primary">{dateInfo.primary}</span>
                          <span className="att-date-sub">{dateInfo.sub}</span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          <span style={{ fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>{inTime}</span>
                          <span style={{ fontSize: 10.5, color: 'var(--gym-text-muted, #64748b)' }}>
                            {isTurnstile ? 'Turnstile QR Entry' : 'Front Desk Check-in'}
                          </span>
                        </div>
                      </td>
                      <td>
                        {outTime ? (
                          <span style={{ fontWeight: 600, color: 'var(--gym-text-secondary, #334155)' }}>{outTime}</span>
                        ) : isCurrent ? (
                          <span style={{ color: '#22c55e', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
                            <span className="pulse-dot" style={{ width: 6, height: 6 }} />
                            Still Active
                          </span>
                        ) : (
                          <span style={{ color: 'var(--gym-text-muted, #64748b)' }}>—</span>
                        )}
                      </td>
                      <td>
                        <span className="att-duration-badge">
                          <Icons.Clock size={11} />
                          <span>{duration}</span>
                        </span>
                      </td>
                      <td>
                        <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--gym-text-primary, #0f172a)' }}>
                          {planName}
                        </span>
                      </td>
                      <td>
                        {isCurrent ? (
                          <span className="att-status-badge admitted">
                            <span className="pulse-dot" style={{ width: 5, height: 5 }} />
                            Admitted
                          </span>
                        ) : r.status === 'denied' ? (
                          <span className="att-status-badge denied">
                            Denied
                          </span>
                        ) : (
                          <span className="att-status-badge completed">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QR Code Quick Pass Modal */}
      {isQRModalOpen && (
        <div className="member-att-modal-overlay" onClick={() => setIsQRModalOpen(false)}>
          <div className="member-att-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="member-att-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icons.QrCode size={18} color="#ff8a00" />
                <h3>Digital Turnstile Entry Pass</h3>
              </div>
              <button
                type="button"
                className="member-att-modal-close"
                onClick={() => setIsQRModalOpen(false)}
              >
                <Icons.X size={18} />
              </button>
            </div>

            <div className="member-att-modal-body">
              <div style={{
                background: '#ffffff',
                padding: '16px',
                borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
                marginBottom: '16px',
              }}>
                <QRCodeDisplay
                  value={qrToken}
                  memberCode={memberCode}
                  memberName={user?.name}
                  size={210}
                  bare
                />
              </div>

              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--gym-text-primary, #0f172a)', marginBottom: 4 }}>
                {user?.name}
              </div>
              <div style={{
                fontFamily: 'monospace',
                fontSize: 13,
                fontWeight: 700,
                color: '#ff8a00',
                background: 'rgba(255, 138, 0, 0.1)',
                padding: '3px 10px',
                borderRadius: 6,
                marginBottom: 14,
              }}>
                {memberCode}
              </div>

              <p style={{ margin: 0, fontSize: 12, color: 'var(--gym-text-muted, #64748b)', lineHeight: 1.5, maxWidth: 320 }}>
                Present this high-contrast optical QR code at the turnstile scanner gun or front desk iPad to verify your admission.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
