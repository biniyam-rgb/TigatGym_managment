import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import AuditLogViewer from './AuditLogViewer';
import ReceptionDashboard from './ReceptionDashboard';
import TrainerDashboard from './TrainerDashboard';
import MemberDashboard from './MemberDashboard';
import ActionMenu from './ActionMenu';
import { SkeletonBox, ChartSkeleton, ListStreamSkeleton } from './SkeletonUI';
import './TrainerManagement.css';

// ─── SVG Icon Library ────────────────────────────────────────────────────────

function AlertTriangleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  );
}

function ChartIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" />
      <line x1="12" y1="20" x2="12" y2="4" />
      <line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}

function UsersIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ShieldIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function ActivityIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  );
}

function CreditCardIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  );
}

function ClockIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

function CheckCircleIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function CalendarIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function UserPlusIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" /><line x1="23" y1="11" x2="17" y2="11" />
    </svg>
  );
}

function ArrowUpRightIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="7" y1="17" x2="17" y2="7" />
      <polyline points="7 7 17 7 17 17" />
    </svg>
  );
}

function XIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function CheckIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function TrendingUpIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  );
}

function TrendingDownIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  );
}

function TrendNeutralIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function ProfitIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function WarningClockIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function UserCheckIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <polyline points="17 11 19 13 23 9" />
    </svg>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function safeArray(val) {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  if (typeof val === 'object') return Object.values(val);
  return [];
}

/** Format a trend percentage with sign and label */
function TrendBadge({ value, suffix = '% vs last month', zeroLabel = 'No change' }) {
  if (value === null || value === undefined) return null;
  const num = Number(value);
  if (isNaN(num)) return null;

  if (num === 0) {
    return (
      <span className="kpi-trend trend-neutral" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
        <TrendNeutralIcon size={12} />
        {zeroLabel}
      </span>
    );
  }
  if (num > 0) {
    return (
      <span className="kpi-trend trend-positive" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
        <TrendingUpIcon size={12} />
        +{Math.abs(num)}%{suffix ? ' ' + suffix : ''}
      </span>
    );
  }
  return (
    <span className="kpi-trend trend-negative" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <TrendingDownIcon size={12} />
      -{Math.abs(num)}%{suffix ? ' ' + suffix : ''}
    </span>
  );
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

const ACTIVITY_ICONS = {
  check_in: '✓',
  registration: '＋',
  payment: '₿',
  default: '•',
};

const ACTIVITY_COLORS = {
  check_in: '#10b981',
  registration: '#3b82f6',
  payment: '#f59e0b',
  default: '#94a3b8',
};

function ActivityFeedItem({ item }) {
  const color = ACTIVITY_COLORS[item.category] || ACTIVITY_COLORS.default;
  const icon = ACTIVITY_ICONS[item.category] || ACTIVITY_ICONS.default;
  return (
    <div className="dash-activity-item">
      <div className="dash-activity-dot" style={{ background: color, color: '#fff' }}>
        <span style={{ fontSize: 10, fontWeight: 700 }}>{icon}</span>
      </div>
      <div className="dash-activity-body">
        <div className="dash-activity-title">{item.title}</div>
        <div className="dash-activity-desc">{item.description}</div>
      </div>
      <div className="dash-activity-time">{item.time_formatted || '—'}</div>
    </div>
  );
}

// ─── Class Schedule Item ──────────────────────────────────────────────────────

function ClassScheduleItem({ cls }) {
  const fillPct = cls.capacity > 0 ? Math.min(100, Math.round((cls.booking_count / cls.capacity) * 100)) : 0;
  const fillColor = cls.is_full ? '#ef4444' : fillPct >= 70 ? '#f59e0b' : '#10b981';

  return (
    <div className="dash-class-item">
      <div className="dash-class-time">
        <span className="dash-class-time-start">{cls.start_time}</span>
        <span className="dash-class-time-end">{cls.end_time}</span>
      </div>
      <div className="dash-class-body">
        <div className="dash-class-name">{cls.name}</div>
        <div className="dash-class-meta">
          <span>{cls.trainer_name}</span>
          <span className="dash-class-sep">·</span>
          <span>{cls.room || 'Main Studio'}</span>
        </div>
        <div className="dash-class-capacity-bar">
          <div
            className="dash-class-capacity-fill"
            style={{ width: `${fillPct}%`, background: fillColor }}
          />
        </div>
        <div className="dash-class-capacity-label">
          {cls.booking_count}/{cls.capacity} booked
          {cls.is_full && <span className="dash-class-full-badge"> Full</span>}
        </div>
      </div>
    </div>
  );
}

const OWNER_DASHBOARD_CACHE_KEY = 'gymcore_owner_dashboard_cache';

function readOwnerDashboardSnapshot() {
  try {
    const raw = localStorage.getItem(OWNER_DASHBOARD_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    // ignore storage errors
  }
  const peeked = apiClient.peek('/reception/dashboard');
  if (peeked?.data) return peeked.data;
  return null;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function RoleDashboard({ onNavigate }) {
  const { hasRole, hasPermission, hasAnyPermission, primaryRole } = useAuth();
  const [activeTab, setActiveTab] = useState('finance');
  const [initialSnapshot] = useState(() => readOwnerDashboardSnapshot());
  const lastFetchAtRef = useRef(0);

  const isOwner = hasRole('owner');
  const isAdmin = hasRole('admin');
  const canViewAudit = isOwner || hasPermission('audit.view');
  const canViewExpenses = isOwner || hasAnyPermission(['expenses.view', 'expenses.create', 'expenses.approve', 'expenses.delete']);
  const canCreateExpense = isOwner || hasPermission('expenses.create');
  const canApproveExpense = isOwner || hasPermission('expenses.approve');
  const canCreateMember = isOwner || hasPermission('members.create');
  const canManageClasses = isOwner || hasPermission('classes.manage');

  // ── Operational Metrics (instant SWR hydration from cached snapshot) ───────
  const [metrics, setMetrics] = useState(() => {
    const s = initialSnapshot?.stats;
    const o = initialSnapshot?.owner_overview?.stats;
    if (s) {
      return {
        totalMembers: Number(s.active_members ?? 0),
        activeSubscriptions: Number(o?.active_subscriptions ?? 0),
        totalTrainers: Number(o?.total_trainers ?? 0),
        todayCheckIns: Number(s.today_check_ins ?? 0),
        upcomingClasses: Number(s.upcoming_classes ?? safeArray(initialSnapshot?.today_classes).length),
        monthRevenue: Number(s.revenue_this_month ?? 0),
        monthExpenses: Number(o?.month_expenses ?? 0),
        pendingExpensesCount: Number(o?.pending_expenses_count ?? 0),
        pendingExpensesAmount: Number(o?.pending_expenses_amount ?? 0),
        expiringMemberships: Number(s.expiring_memberships ?? 0),
        signupsLast30Days: Number(s.signups_last_30_days ?? 0),
        currentlyInside: Number(s.currently_inside ?? 0),
        capacityLimit: Number(s.capacity_limit ?? 100),
        isLoading: false,
      };
    }
    return {
      totalMembers: 0,
      activeSubscriptions: 0,
      totalTrainers: 0,
      todayCheckIns: 0,
      upcomingClasses: 0,
      monthRevenue: 0,
      monthExpenses: 0,
      pendingExpensesCount: 0,
      pendingExpensesAmount: 0,
      expiringMemberships: 0,
      signupsLast30Days: 0,
      currentlyInside: 0,
      capacityLimit: 100,
      isLoading: true,
    };
  });

  // Real trend values from consolidated owner_overview / monthly-summary
  const [trends, setTrends] = useState(() => {
    const t = initialSnapshot?.owner_overview?.monthly_summary?.trends;
    if (t) {
      return {
        revenue: t.revenue_vs_last_month ?? null,
        expenses: t.expenses_vs_last_month ?? null,
        checkIns: t.checkins_vs_yesterday ?? null,
        signups: t.signups_vs_prior_30d ?? null,
        isLoading: false,
      };
    }
    return {
      revenue: null,
      expenses: null,
      checkIns: null,
      signups: null,
      isLoading: true,
    };
  });

  // Real monthly chart series from API
  const [monthlyData, setMonthlyData] = useState(() => safeArray(initialSnapshot?.owner_overview?.monthly_summary?.series));
  const [chartLoading, setChartLoading] = useState(() => !initialSnapshot?.owner_overview?.monthly_summary?.series);
  const [chartRange, setChartRange] = useState('8m');
  const [hoveredMonthKey, setHoveredMonthKey] = useState(null);

  const [trainersList, setTrainersList] = useState(() => safeArray(initialSnapshot?.owner_overview?.trainers).slice(0, 3));
  const [failedCoachAvatars, setFailedCoachAvatars] = useState(() => new Set());
  const [alerts, setAlerts] = useState(() => safeArray(initialSnapshot?.membership_alerts));
  const [activityNotifications, setActivityNotifications] = useState(() => safeArray(initialSnapshot?.activity_notifications));
  const [systemNotifications, setSystemNotifications] = useState(() => safeArray(initialSnapshot?.notifications));

  // Today's activities for the feed
  const [todayActivities, setTodayActivities] = useState(() => safeArray(initialSnapshot?.today_activities));
  // Today's classes for schedule widget
  const [todayClasses, setTodayClasses] = useState(() => safeArray(initialSnapshot?.today_classes));
  // Member retention watchlist (attendance drops + expiring memberships)
  const [retention, setRetention] = useState(() => {
    const r = initialSnapshot?.retention;
    if (r) {
      return {
        expiring_count: Number(r.expiring_count ?? 0),
        attendance_drop_count: Number(r.attendance_drop_count ?? 0),
        at_risk_total: Number(r.at_risk_total ?? 0),
        expiring_members: safeArray(r.expiring_members),
        attendance_drops: safeArray(r.attendance_drops),
      };
    }
    return {
      expiring_count: 0,
      attendance_drop_count: 0,
      at_risk_total: 0,
      expiring_members: [],
      attendance_drops: [],
    };
  });
  const [retentionTab, setRetentionTab] = useState('drops');

  const alertsList = safeArray(alerts);
  const activityList = safeArray(activityNotifications);
  const systemList = safeArray(systemNotifications);
  const suspendedAlerts = alertsList.filter((a) => a && a.type === 'suspended');
  const expiredAlerts = alertsList.filter((a) => a && a.type === 'expired');

  // ── Seen Urgent Alert Tracking ────────────────────────────────────────────
  const [seenUrgentIds, setSeenUrgentIds] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('tigat_seen_urgent_ids') || '[]'));
    } catch {
      return new Set();
    }
  });

  const markUrgentAsSeen = (id) => {
    setSeenUrgentIds((prev) => {
      const next = new Set(prev).add(id);
      localStorage.setItem('tigat_seen_urgent_ids', JSON.stringify([...next]));
      return next;
    });
  };

  const markAllUrgentAsSeen = (ids) => {
    setSeenUrgentIds((prev) => {
      const next = new Set([...prev, ...ids]);
      localStorage.setItem('tigat_seen_urgent_ids', JSON.stringify([...next]));
      return next;
    });
  };

  const urgentAlerts = [
    ...suspendedAlerts.map((sub) => ({
      id: `urgent_susp_${sub.id}`,
      severity: 'danger',
      badge: 'Account Suspended',
      title: sub.member_name,
      code: sub.member_code,
      desc: `Reason: "${sub.reason || 'Administrative policy hold'}"`,
      meta: `Suspended by ${sub.suspended_by || 'Management'} • ${sub.suspended_at || 'Recently'}`,
      view: 'members',
      navParams: sub.member_code
        ? { search: sub.member_code, memberId: sub.member_id, action: 'followup' }
        : (sub.member_name ? { search: sub.member_name, memberId: sub.member_id, action: 'followup' } : null),
      actionText: 'Review Member',
    })),
    ...systemList
      .filter((n) => n && (n.id === 'notif_denied' || n.type === 'error'))
      .map((denial) => ({
        id: `urgent_${denial.id}_${denial.message || ''}`,
        severity: 'danger',
        badge: 'Turnstile Block',
        title: denial.title,
        code: 'SECURITY',
        desc: denial.message,
        meta: 'Turnstile entry denied today • Front-desk check required',
        view: 'attendance',
        actionText: 'Turnstile Logs',
      })),
    ...expiredAlerts.map((exp) => ({
      id: `urgent_exp_${exp.id}`,
      severity: 'warning',
      badge: 'Membership Expired',
      title: exp.member_name,
      code: exp.member_code,
      desc: `${exp.plan_name || 'Membership'} has expired. Access denied at turnstile.`,
      meta: `Expired: ${exp.expiration_date || 'Recently'}`,
      view: 'memberships',
      navParams: {
        search: exp.member_code || exp.member_name || '',
        subscriptionId: exp.id,
        openRenew: true,
      },
      actionText: 'Renew Subscription',
    })),
    ...systemList
      .filter((n) => n && n.id === 'notif_capacity')
      .map((cap) => ({
        id: `urgent_${cap.id}_${cap.message || ''}`,
        severity: 'warning',
        badge: 'Capacity Alert',
        title: cap.title,
        code: 'FLOOR-LIMIT',
        desc: cap.message,
        meta: 'Admissions monitoring recommended',
        view: 'attendance',
        actionText: 'View Floor',
      })),
  ];

  const unseenUrgentAlerts = urgentAlerts.filter((item) => !seenUrgentIds.has(item.id));
  const unseenIdsRef = useRef([]);

  useEffect(() => {
    unseenIdsRef.current = unseenUrgentAlerts.map((a) => a.id);
  }, [unseenUrgentAlerts]);

  useEffect(() => {
    if (unseenIdsRef.current.length > 0) {
      const timer = setTimeout(() => {
        try {
          const stored = new Set(JSON.parse(localStorage.getItem('tigat_seen_urgent_ids') || '[]'));
          unseenIdsRef.current.forEach((id) => stored.add(id));
          localStorage.setItem('tigat_seen_urgent_ids', JSON.stringify([...stored]));
        } catch { /* ignore */ }
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [unseenUrgentAlerts.length]);

  useEffect(() => {
    return () => {
      if (unseenIdsRef.current.length > 0) {
        try {
          const stored = new Set(JSON.parse(localStorage.getItem('tigat_seen_urgent_ids') || '[]'));
          unseenIdsRef.current.forEach((id) => stored.add(id));
          localStorage.setItem('tigat_seen_urgent_ids', JSON.stringify([...stored]));
        } catch { /* ignore */ }
      }
    };
  }, []);

  // ── Main Data Fetch (Single Consolidated Dashboard Call) ──────────────────
  useEffect(() => {
    if (
      primaryRole === 'receptionist' ||
      primaryRole === 'trainer' ||
      primaryRole === 'member' ||
      hasRole('trainer') ||
      hasRole('receptionist') ||
      (hasRole('member') && !hasRole('admin') && !hasRole('owner'))
    ) return;

    let ignore = false;

    const applyDashboardPayload = (rec, extra = {}) => {
      const ownerOverview = rec?.owner_overview || null;
      const trainers = ownerOverview?.trainers ?? extra.trainers;
      const monthly = ownerOverview?.monthly_summary ?? extra.monthly;
      const pay = extra.pay || {};
      const mem = extra.mem || {};
      const sub = extra.sub || {};

      if (Array.isArray(trainers)) {
        setTrainersList(trainers.slice(0, 3));
      }

      if (rec?.membership_alerts) setAlerts(safeArray(rec.membership_alerts));
      if (rec?.activity_notifications) setActivityNotifications(safeArray(rec.activity_notifications));
      if (rec?.notifications) setSystemNotifications(safeArray(rec.notifications));
      if (rec?.today_activities) setTodayActivities(safeArray(rec.today_activities));
      if (rec?.today_classes) setTodayClasses(safeArray(rec.today_classes));
      if (rec?.retention) {
        setRetention({
          expiring_count: Number(rec.retention.expiring_count ?? 0),
          attendance_drop_count: Number(rec.retention.attendance_drop_count ?? 0),
          at_risk_total: Number(rec.retention.at_risk_total ?? 0),
          expiring_members: safeArray(rec.retention.expiring_members),
          attendance_drops: safeArray(rec.retention.attendance_drops),
        });
      }

      if (monthly) {
        if (Array.isArray(monthly.series) && monthly.series.length > 0) {
          setMonthlyData(monthly.series);
        }
        if (monthly.trends) {
          setTrends({
            revenue: monthly.trends.revenue_vs_last_month ?? null,
            expenses: monthly.trends.expenses_vs_last_month ?? null,
            checkIns: monthly.trends.checkins_vs_yesterday ?? null,
            signups: monthly.trends.signups_vs_prior_30d ?? null,
            isLoading: false,
          });
        }
        setChartLoading(false);
      }

      setMetrics((prev) => ({
        ...prev,
        totalMembers: rec?.stats?.active_members ?? (mem?.total || prev.totalMembers),
        activeSubscriptions: ownerOverview?.stats?.active_subscriptions ?? (sub?.total || prev.activeSubscriptions),
        totalTrainers: ownerOverview?.stats?.total_trainers ?? (Array.isArray(trainers) ? trainers.length : prev.totalTrainers),
        todayCheckIns: rec?.stats?.today_check_ins ?? prev.todayCheckIns,
        upcomingClasses: rec?.stats?.upcoming_classes ?? (Array.isArray(rec?.today_classes) ? rec.today_classes.length : prev.upcomingClasses),
        monthRevenue: rec?.stats?.revenue_this_month ?? (pay?.month_revenue || pay?.total_revenue || prev.monthRevenue),
        monthExpenses: ownerOverview?.stats?.month_expenses ?? pay?.month_expenses ?? prev.monthExpenses,
        pendingExpensesCount: ownerOverview?.stats?.pending_expenses_count ?? prev.pendingExpensesCount,
        pendingExpensesAmount: ownerOverview?.stats?.pending_expenses_amount ?? prev.pendingExpensesAmount,
        expiringMemberships: rec?.stats?.expiring_memberships ?? prev.expiringMemberships,
        signupsLast30Days: rec?.stats?.signups_last_30_days ?? prev.signupsLast30Days,
        currentlyInside: rec?.stats?.currently_inside ?? prev.currentlyInside,
        capacityLimit: rec?.stats?.capacity_limit ?? prev.capacityLimit,
        isLoading: false,
      }));
    };

    const fetchAllData = async (force = false) => {
      lastFetchAtRef.current = Date.now();
      try {
        const recRes = await apiClient.getReceptionDashboard(force ? { refresh: 1 } : {});
        if (ignore) return;

        const rec = recRes?.data || recRes || {};

        if (rec?.owner_overview) {
          applyDashboardPayload(rec);
          try {
            localStorage.setItem(OWNER_DASHBOARD_CACHE_KEY, JSON.stringify(rec));
          } catch {
            // ignore quota errors
          }
          return;
        }

        // Backward-compatible fallback if older backend does not include owner_overview
        const [payRes, memRes, subRes, trainRes, monthRes] = await Promise.allSettled([
          apiClient.getPaymentSummary(),
          apiClient.getMembers({ compact: 1, per_page: 1 }),
          apiClient.getSubscriptions({ status: 'active', per_page: 1 }),
          apiClient.getTrainers(),
          apiClient.getPaymentMonthlySummary(),
        ]);
        if (ignore) return;

        const pay = payRes.status === 'fulfilled' ? (payRes.value?.data || payRes.value || {}) : {};
        const mem = memRes.status === 'fulfilled' ? (memRes.value?.meta || memRes.value || {}) : {};
        const sub = subRes.status === 'fulfilled' ? (subRes.value?.meta || subRes.value || {}) : {};
        const trainers = trainRes.status === 'fulfilled' ? (trainRes.value?.data || trainRes.value || []) : [];
        const monthly = monthRes.status === 'fulfilled' ? (monthRes.value?.data || monthRes.value || {}) : {};

        applyDashboardPayload(rec, { pay, mem, sub, trainers, monthly });
      } catch {
        if (!ignore) {
          setMetrics((prev) => ({ ...prev, isLoading: false }));
          setTrends((prev) => ({ ...prev, isLoading: false }));
          setChartLoading(false);
        }
      }
    };

    fetchAllData(false);
    const intervalId = setInterval(() => fetchAllData(false), 60000);
    const handleFocus = () => {
      if (Date.now() - lastFetchAtRef.current > 30000) {
        fetchAllData(false);
      }
    };
    const handleCustomRefresh = (event) => {
      fetchAllData(Boolean(event?.detail?.force));
    };

    window.addEventListener('gymcore:refresh', handleCustomRefresh);
    window.addEventListener('focus', handleFocus);
    return () => {
      ignore = true;
      clearInterval(intervalId);
      window.removeEventListener('gymcore:refresh', handleCustomRefresh);
      window.removeEventListener('focus', handleFocus);
    };
  }, [primaryRole, hasRole]);

  // ── Listen for real-time coach/trainer photo updates ─────────────────────
  useEffect(() => {
    const handleTrainerUpdated = (e) => {
      const updated = e.detail?.trainer;
      if (!updated?.id) return;
      setTrainersList((prev) =>
        prev.map((t) => (t.id === updated.id ? { ...t, ...updated, avatar: updated.avatar || t.avatar } : t))
      );
    };
    window.addEventListener('gymcore:trainer-updated', handleTrainerUpdated);
    return () => window.removeEventListener('gymcore:trainer-updated', handleTrainerUpdated);
  }, []);

  const getInitials = (name = '') => {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'PT';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  };

  const displayTrainers = trainersList.slice(0, 3).map((t, idx) => ({
    ...t,
    id: t.id || `coach_${idx}`,
    name: t.name || 'Personal Trainer',
    initials: getInitials(t.name || 'PT'),
    specialization: t.profile?.specialization || t.specialization || 'Strength & Conditioning',
    avatar: t.avatar || null,
    active_clients: Number(t.active_clients_count ?? t.active_clients ?? t.clients ?? 0),
    status: t.status || 'active',
    profile: t.profile || {},
    monthly_fee: Number(t.profile?.monthly_fee ?? t.monthly_fee ?? 0),
    shift: t.profile?.shift || t.shift || 'full_day',
    trainer_code: t.profile?.trainer_code || `TR-${String(t.id || idx + 1).padStart(3, '0')}`,
    bio: t.profile?.bio || 'Certified Tigat Gym coach specialized in strength & athlete conditioning.',
    phone: t.phone || '',
    email: t.email || '',
  }));

  // Computed profit
  const netProfit = Number(metrics.monthRevenue || 0) - Number(metrics.monthExpenses || 0);
  const isProfit = netProfit >= 0;

  // Occupancy percentage
  const occupancyPct = metrics.capacityLimit > 0
    ? Math.min(100, Math.round((metrics.currentlyInside / metrics.capacityLimit) * 100))
    : 0;
  const occupancyColor = occupancyPct >= 80 ? '#ef4444' : occupancyPct >= 60 ? '#f59e0b' : '#10b981';

  // Chart helpers & visible series calculation
  const formatCompactEtb = (val) => {
    const n = Number(val || 0);
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(n % 1000 >= 100 ? 1 : 0).replace(/\.0$/, '')}k`;
    return Math.round(n).toLocaleString();
  };

  const visibleChartData = (() => {
    const base = monthlyData.length > 0 ? monthlyData : Array(8).fill({ month: '—', rev: 0, exp: 0 });
    if (chartRange === '4m') return base.slice(-4);
    if (chartRange === 'active') {
      const nonZero = base.filter((d) => Number(d.rev || 0) > 0 || Number(d.exp || 0) > 0);
      return nonZero.length > 0 ? nonZero : base.slice(-4);
    }
    return base;
  })();

  const rawChartPeak = Math.max(...visibleChartData.map((d) => Math.max(Number(d.rev || 0), Number(d.exp || 0))), 0);
  const maxChartVal = (() => {
    if (rawChartPeak <= 0) return 10000;
    const rawStep = rawChartPeak / 4;
    const mag = 10 ** Math.floor(Math.log10(rawStep));
    const norm = rawStep / mag;
    const niceUnit = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
    return Math.ceil(niceUnit * mag) * 4;
  })();

  const periodRevenue = visibleChartData.reduce((sum, d) => sum + Number(d.rev || 0), 0);
  const periodExpense = visibleChartData.reduce((sum, d) => sum + Number(d.exp || 0), 0);
  const periodNet = periodRevenue - periodExpense;

  // Receptionist view
  if (primaryRole === 'receptionist' || hasRole('receptionist')) {
    return <ReceptionDashboard onNavigate={onNavigate} />;
  }

  // Trainer / Fitness Coach view
  if (primaryRole === 'trainer' || hasRole('trainer')) {
    return <TrainerDashboard onNavigate={onNavigate} />;
  }

  // Member / Athlete Portal view
  if (primaryRole === 'member' || (!hasRole('admin') && !hasRole('owner') && !hasRole('receptionist') && !hasRole('trainer') && hasRole('member'))) {
    return <MemberDashboard onNavigate={onNavigate} />;
  }

  return (
    <div className="iron-dashboard-wrapper">

      {/* ── Tabs (Owner or permitted Admin: Revenue & Analytics / Audit Trail) ── */}
      {canViewAudit && (
        <div className="iron-dashboard-subtabs">
          <button type="button" className={`subtab-pill ${activeTab === 'finance' ? 'active' : ''}`} onClick={() => setActiveTab('finance')}>
            <ChartIcon size={16} /><span>Revenue & Analytics</span>
          </button>
          <button type="button" className={`subtab-pill ${activeTab === 'audit' ? 'active' : ''}`} onClick={() => setActiveTab('audit')}>
            <ShieldIcon size={16} /><span>Audit Trail</span>
          </button>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════════════
          FINANCE & ANALYTICS TAB
         ══════════════════════════════════════════════════════════════════════ */}
      {(activeTab === 'finance' || (!isOwner && !isAdmin)) && (
        <>
          {/* Header Banner */}
          <div className="reception-header-banner" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14, marginBottom: 20 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <h2 className="reception-welcome-title" style={{ margin: 0 }}>Gym Operations & Performance Overview</h2>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: 'rgba(34,197,94,0.12)', color: '#16a34a', border: '1px solid rgba(34,197,94,0.25)' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }}></span>
                  Live Updates Active
                </span>
              </div>
              <p className="reception-welcome-desc" style={{ marginTop: 4 }}>
                Real-time operational metrics, turnstile attendance, and gym performance.
              </p>
            </div>
            <div className="clean-dash-actions">
              {canCreateExpense && (
                <button
                  type="button"
                  className="btn-clean-schedule"
                  onClick={() => onNavigate && onNavigate('expenses', { openRecordExpense: true })}
                  title="Record operating expense"
                >
                  <CreditCardIcon size={15} /><span>Record Expense</span>
                </button>
              )}
              {canManageClasses && (
                <button type="button" className="btn-clean-schedule" onClick={() => onNavigate && onNavigate('classes', { openSchedule: true })} title="Schedule a group fitness class">
                  <CalendarIcon size={15} /><span>Schedule Class</span>
                </button>
              )}
              {canCreateMember && (
                <button type="button" className="btn-clean-add-member" onClick={() => onNavigate && onNavigate('members', { openRegister: true })} title="Register new gym member">
                  <UserPlusIcon size={15} /><span>Add New Member</span>
                </button>
              )}
            </div>
          </div>

          {/* ── Pending Expense Approval Banner (Owner approval alert / Admin status notice) ── */}
          {canViewExpenses && metrics.pendingExpensesCount > 0 && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
                padding: '12px 18px',
                marginBottom: 16,
                borderRadius: 12,
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.32)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ color: '#d97706', display: 'flex' }}><WarningClockIcon size={18} /></span>
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 800, color: '#b45309' }}>
                    {canApproveExpense
                      ? `${metrics.pendingExpensesCount} Operating Expense${metrics.pendingExpensesCount === 1 ? '' : 's'} Awaiting Your Approval (${Number(metrics.pendingExpensesAmount || 0).toLocaleString()} ETB)`
                      : `${metrics.pendingExpensesCount} Operating Expense${metrics.pendingExpensesCount === 1 ? '' : 's'} Pending Owner Approval (${Number(metrics.pendingExpensesAmount || 0).toLocaleString()} ETB)`}
                  </div>
                  <div style={{ fontSize: 12, color: '#92400e', opacity: 0.9 }}>
                    {canApproveExpense
                      ? 'Review staff-submitted expenses before adding them to paid operating expenditures.'
                      : 'Expenses recorded without approval permission remain held until approved by the Gym Owner.'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-clean-schedule"
                onClick={() => onNavigate && onNavigate('expenses')}
                style={{ borderColor: 'rgba(217, 119, 6, 0.45)', color: '#b45309', fontWeight: 700 }}
              >
                <span>{canApproveExpense ? 'Review & Approve' : 'View Expenses'}</span>
                <ArrowUpRightIcon size={13} />
              </button>
            </div>
          )}

          {/* ── Urgent Alerts ── */}
          {(() => {
            const totalFeedCount = activityList.length + alertsList.length + systemList.length;
            if (unseenUrgentAlerts.length === 0) {
              return (
                <div className="urgent-allclear-strip">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <CheckCircleIcon size={20} />
                    <div>
                      <div className="urgent-allclear-title">Security & Turnstile Access: All Normal</div>
                      <div className="urgent-allclear-desc">0 active turnstile denials, 0 account suspensions, and no critical operational blocks.</div>
                    </div>
                  </div>
                  <button type="button" className="urgent-alerts-viewall-btn" onClick={() => onNavigate && onNavigate('notifications')}>
                    <span>Notification Feed ({totalFeedCount})</span><ArrowUpRightIcon size={13} />
                  </button>
                </div>
              );
            }
            return (
              <div className="urgent-alerts-container">
                <div className="urgent-alerts-panel">
                  <div className="urgent-alerts-topbar">
                    <div className="urgent-alerts-title-wrap">
                      <div className="urgent-alert-icon-pulse"><AlertTriangleIcon size={18} /></div>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <h3 className="urgent-alerts-heading">Urgent Security & Operational Alerts</h3>
                          <span className="urgent-badge danger">{unseenUrgentAlerts.length} Action Needed</span>
                        </div>
                        <p className="urgent-alerts-subtext">Critical turnstile access blocks, suspended accounts, and expired passes requiring staff action.</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <button type="button" className="urgent-markall-btn" onClick={() => markAllUrgentAsSeen(unseenUrgentAlerts.map((a) => a.id))}>
                        <CheckIcon size={13} /><span>Mark All as Seen</span>
                      </button>
                      <button type="button" className="urgent-alerts-viewall-btn" onClick={() => onNavigate && onNavigate('notifications')}>
                        <span>Full Notification Feed ({totalFeedCount})</span><ArrowUpRightIcon size={13} />
                      </button>
                    </div>
                  </div>
                  <div className="urgent-alerts-grid">
                    {unseenUrgentAlerts.map((item, idx) => (
                      <div key={item.id || `urgent_${idx}`} className={`urgent-item-card ${item.severity}`}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <span className={`urgent-badge ${item.severity}`}>{item.badge}</span>
                              <span className="urgent-member-name">{item.title}</span>
                              {item.code && <span className="urgent-member-code">{item.code}</span>}
                            </div>
                            <div className="urgent-item-desc">{item.desc}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <div className="urgent-item-meta">{item.meta}</div>
                          <ActionMenu
                            ariaLabel={`Actions for alert ${item.title}`}
                            title="Alert Actions"
                            items={[
                              {
                                id: 'open-alert',
                                label: item.actionText || 'Review Alert',
                                icon: <ArrowUpRightIcon size={13} />,
                                tone: item.severity === 'danger' ? 'danger' : 'primary',
                                onClick: () => {
                                  markUrgentAsSeen(item.id);
                                  if (item.view && onNavigate) onNavigate(item.view, item.navParams || null);
                                },
                              },
                              {
                                id: 'dismiss-alert',
                                label: 'Dismiss Alert',
                                icon: <XIcon size={13} />,
                                dividerBefore: true,
                                onClick: () => markUrgentAsSeen(item.id),
                              },
                            ]}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* ── KPI Cards Row 1: Core Metrics ── */}
          <section className="clean-kpi-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)', marginBottom: 16 }}>

            {/* Card 1: Total Active Members */}
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Total Active Members</span>
                <div className="clean-kpi-icon"><UsersIcon size={16} /></div>
              </div>
              <div className="kpi-value">
                {metrics.isLoading ? <SkeletonBox width={64} height={26} radius={6} /> : (metrics.totalMembers ?? 0)}
              </div>
              <TrendBadge value={trends.signups} suffix="% sign-ups vs prior 30d" zeroLabel="Stable growth" />
            </div>

            {/* Card 2: Checked-In Today */}
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Checked-In Today</span>
                <div className="clean-kpi-icon"><CheckCircleIcon size={16} /></div>
              </div>
              <div className="kpi-value">
                {metrics.isLoading ? <SkeletonBox width={54} height={26} radius={6} /> : (metrics.todayCheckIns ?? 0)}
              </div>
              <TrendBadge value={trends.checkIns} suffix="% vs yesterday" zeroLabel="Same as yesterday" />
            </div>

            {/* Card 3: Upcoming Classes */}
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Upcoming Classes</span>
                <div className="clean-kpi-icon"><CalendarIcon size={16} /></div>
              </div>
              <div className="kpi-value">
                {metrics.isLoading ? <SkeletonBox width={54} height={26} radius={6} /> : (metrics.upcomingClasses ?? 0)}
              </div>
              <span className="kpi-trend" style={{ color: '#94a3b8', fontSize: 12 }}>Scheduled today</span>
            </div>

            {/* Card 4: Revenue This Month */}
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Revenue This Month</span>
                <div className="clean-kpi-icon"><CreditCardIcon size={16} /></div>
              </div>
              <div className="kpi-value">
                {metrics.isLoading ? <SkeletonBox width={110} height={26} radius={6} /> : `${Number(metrics.monthRevenue || 0).toLocaleString()} ETB`}
              </div>
              <TrendBadge value={trends.revenue} suffix="% vs last month" zeroLabel="Same as last month" />
            </div>
          </section>

          {/* ── KPI Cards Row 2: Business Health ── */}
          <section className="clean-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>

            {/* Card 5: Net Profit */}
            <div className="clean-kpi-card" style={{ borderLeft: `3px solid ${isProfit ? '#10b981' : '#ef4444'}` }}>
              <div className="clean-kpi-top">
                <span className="kpi-label">Net Profit This Month</span>
                <div className="clean-kpi-icon" style={{ background: isProfit ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: isProfit ? '#10b981' : '#ef4444' }}>
                  <ProfitIcon size={16} />
                </div>
              </div>
              <div className="kpi-value" style={{ color: isProfit ? '#10b981' : '#ef4444' }}>
                {metrics.isLoading ? (
                  <SkeletonBox width={118} height={26} radius={6} />
                ) : (
                  <>{isProfit ? '+' : '-'}{Math.abs(netProfit).toLocaleString()} ETB</>
                )}
              </div>
              <span className="kpi-trend" style={{ color: '#94a3b8', fontSize: 12 }}>
                {metrics.isLoading
                  ? <SkeletonBox width={170} height={12} radius={4} />
                  : `Revenue ${Number(metrics.monthRevenue || 0).toLocaleString()} − Expenses ${Number(metrics.monthExpenses || 0).toLocaleString()}`}
              </span>
            </div>

            {/* Card 6: Expiring Memberships */}
            <div className="clean-kpi-card" style={{ borderLeft: metrics.expiringMemberships > 0 ? '3px solid #f59e0b' : undefined }}>
              <div className="clean-kpi-top">
                <span className="kpi-label">Expiring in 7 Days</span>
                <div className="clean-kpi-icon" style={metrics.expiringMemberships > 0 ? { background: 'rgba(245,158,11,0.12)', color: '#f59e0b' } : {}}>
                  <WarningClockIcon size={16} />
                </div>
              </div>
              <div className="kpi-value" style={metrics.expiringMemberships > 0 ? { color: '#f59e0b' } : {}}>
                {metrics.isLoading ? <SkeletonBox width={54} height={26} radius={6} /> : (metrics.expiringMemberships ?? 0)}
              </div>
              <button
                type="button"
                onClick={() => onNavigate && onNavigate('memberships')}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 12, color: metrics.expiringMemberships > 0 ? '#f59e0b' : '#94a3b8' }}
              >
                <span>{metrics.expiringMemberships > 0 ? 'View expiring' : 'All memberships current'}</span>
                {metrics.expiringMemberships > 0 && <ArrowUpRightIcon size={11} />}
              </button>
            </div>

            {/* Card 7: New Sign-ups */}
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">New Sign-ups (30d)</span>
                <div className="clean-kpi-icon"><UserCheckIcon size={16} /></div>
              </div>
              <div className="kpi-value">
                {metrics.isLoading ? <SkeletonBox width={54} height={26} radius={6} /> : (metrics.signupsLast30Days ?? 0)}
              </div>
              <TrendBadge value={trends.signups} suffix="% vs prior 30 days" zeroLabel="Stable" />
            </div>
          </section>

          {/* ── Live Occupancy Bar ── */}
          <div className="iron-card-panel" style={{ marginBottom: 24, padding: '18px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <h3 className="panel-title" style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>Live Floor Occupancy</h3>
                <p style={{ margin: '2px 0 0', fontSize: 12, color: '#94a3b8' }}>Members currently inside the gym floor right now</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 22, fontWeight: 800, color: occupancyColor }}>
                  {metrics.currentlyInside}
                </span>
                <span style={{ fontSize: 14, color: '#94a3b8' }}>/ {metrics.capacityLimit} capacity</span>
                <span style={{
                  fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
                  background: occupancyPct >= 80 ? 'rgba(239,68,68,0.12)' : occupancyPct >= 60 ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)',
                  color: occupancyColor,
                  border: `1px solid ${occupancyColor}30`,
                }}>
                  {occupancyPct}%
                </span>
              </div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.08)', borderRadius: 999, height: 10, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)' }}>
              <div
                style={{
                  height: '100%',
                  width: `${occupancyPct}%`,
                  background: occupancyPct >= 80
                    ? 'linear-gradient(90deg, #ef4444, #f87171)'
                    : occupancyPct >= 60
                    ? 'linear-gradient(90deg, #f59e0b, #fcd34d)'
                    : 'linear-gradient(90deg, #10b981, #34d399)',
                  borderRadius: 999,
                  transition: 'width 0.6s cubic-bezier(0.4,0,0.2,1)',
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>0</span>
              <span style={{ fontSize: 11, color: occupancyPct >= 80 ? '#ef4444' : '#94a3b8' }}>
                {occupancyPct >= 80 ? 'Near capacity — monitor admissions' : occupancyPct >= 60 ? 'Moderate — approaching busy' : 'Low traffic'}
              </span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>{metrics.capacityLimit}</span>
            </div>
          </div>

          {/* ── Member Retention & Churn Watchlist (Expiring 7d + Attendance Drops) ── */}
          {(() => {
            const activeRows = retentionTab === 'drops'
              ? retention.attendance_drops.map((item) => ({
                  id: item.id,
                  name: item.member_name,
                  code: item.member_code,
                  subtitle: `${item.plan_name}${item.phone ? ` · ${item.phone}` : ''}`,
                  detail: item.last_visit_label === 'Never visited' ? 'Last visit: Never visited' : `Last visit: ${item.last_visit_label}`,
                  badge: item.risk_label,
                  severity: item.severity || 'medium',
                  actionLabel: 'Follow Up',
                  onAction: () => onNavigate && onNavigate('members', {
                    search: item.member_code || item.member_name,
                    memberId: item.member_id,
                    action: 'followup',
                  }),
                }))
              : retention.expiring_members.map((item) => ({
                  id: item.id,
                  name: item.member_name,
                  code: item.member_code,
                  subtitle: `${item.plan_name}${item.phone ? ` · ${item.phone}` : ''}`,
                  detail: `Expires ${item.expiration_date}`,
                  badge: item.status_label,
                  severity: item.severity || 'medium',
                  actionLabel: 'Renew Plan',
                  onAction: () => onNavigate && onNavigate('memberships', {
                    search: item.member_code || item.member_name,
                    subscriptionId: item.id,
                    openRenew: true,
                  }),
                }));

            return (
              <div className="iron-card-panel retention-watchlist-panel" style={{ marginBottom: 24 }}>
                <div className="retention-header-row">
                  <div className="retention-title-group">
                    <div className="retention-header-icon">
                      <AlertTriangleIcon size={18} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <h3 className="panel-title" style={{ margin: 0, fontSize: 15.5, fontWeight: 800 }}>
                          Member Retention Watchlist
                        </h3>
                        <span className="retention-summary-pill">
                          {retention.at_risk_total} at-risk member{retention.at_risk_total === 1 ? '' : 's'}
                        </span>
                      </div>
                      <p className="retention-subtitle">
                        Members who are visiting less often or whose plans end within 7 days
                      </p>
                    </div>
                  </div>

                  <div className="retention-tab-pills" role="tablist" aria-label="Member retention watchlists">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={retentionTab === 'drops'}
                      className={`retention-tab-btn ${retentionTab === 'drops' ? 'active' : ''}`}
                      onClick={() => setRetentionTab('drops')}
                    >
                      <span>Low Attendance</span>
                      <span className="retention-count-badge">{retention.attendance_drop_count}</span>
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={retentionTab === 'expiring'}
                      className={`retention-tab-btn ${retentionTab === 'expiring' ? 'active' : ''}`}
                      onClick={() => setRetentionTab('expiring')}
                    >
                      <span>Expiring in 7 days</span>
                      <span className="retention-count-badge">{retention.expiring_count}</span>
                    </button>
                  </div>
                </div>

                {activeRows.length === 0 ? (
                  <div className="retention-empty-state">
                    <CheckCircleIcon size={20} />
                    <span>
                      {retentionTab === 'drops'
                        ? 'All active members are visiting regularly.'
                        : 'No active memberships are expiring within the next 7 days.'}
                    </span>
                  </div>
                ) : (
                  <div className="retention-list-grid">
                    {activeRows.map((row) => (
                      <div key={row.id} className={`retention-member-row severity-${row.severity}`}>
                        <div className="retention-member-main">
                          <span className="retention-avatar-badge" aria-hidden="true">
                            {(row.name || 'M').trim().slice(0, 2).toUpperCase()}
                          </span>
                          <div className="retention-member-copy">
                            <div className="retention-member-name-line">
                              <strong>{row.name}</strong>
                              <span className="retention-code-pill">{row.code}</span>
                            </div>
                            <div className="retention-member-subline">{row.subtitle}</div>
                          </div>
                        </div>

                        <div className="retention-member-metrics">
                          <span className="retention-detail-text">{row.detail}</span>
                          <span className={`retention-risk-badge severity-${row.severity}`}>
                            {row.badge}
                          </span>
                          <ActionMenu
                            ariaLabel={`Actions for ${row.name}`}
                            title="Retention Actions"
                            items={[
                              {
                                id: 'retention-act',
                                label: row.actionLabel,
                                icon: <ArrowUpRightIcon size={13} />,
                                tone: 'primary',
                                onClick: row.onAction,
                              },
                            ]}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {/* ── Revenue Analytics Chart (real data) + Today's Schedule (side by side) ── */}
          <div className="iron-analytics-grid">

            {/* Revenue Chart */}
            <div className="iron-card-panel iron-revenue-panel">
              <div className="panel-header rev-panel-header">
                <div>
                  <h3 className="panel-title">Revenue & Expense Analytics</h3>
                  <span className="panel-subtitle">
                    {chartLoading ? (
                      <SkeletonBox width={145} height={12} radius={4} style={{ display: 'inline-block', verticalAlign: 'middle' }} />
                    ) : visibleChartData.length > 0 ? (
                      `${visibleChartData[0]?.month} – ${visibleChartData[visibleChartData.length - 1]?.month} (ETB)`
                    ) : (
                      'Monthly Overview (ETB)'
                    )}
                  </span>
                </div>

                <div className="rev-header-right">
                  <div className="rev-range-pills" role="group" aria-label="Chart period view">
                    {[
                      { id: '8m', label: '8M' },
                      { id: '4m', label: '4M' },
                      { id: 'active', label: 'Active' },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        className={`rev-range-pill ${chartRange === opt.id ? 'active' : ''}`}
                        onClick={() => setChartRange(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <div className="chart-legend">
                    <span className="legend-item"><span className="legend-dot dot-orange"></span><span>Revenue</span></span>
                    <span className="legend-item"><span className="legend-dot dot-grey"></span><span>Expense</span></span>
                  </div>
                </div>
              </div>

              {/* Compact Financial Totals Strip */}
              {!chartLoading && (
                <div className="rev-summary-strip">
                  <div className="rev-stat-chip">
                    <span className="rev-stat-dot rev-dot-rev" />
                    <span className="rev-stat-label">Revenue</span>
                    <strong>{periodRevenue.toLocaleString()} ETB</strong>
                  </div>
                  <div className="rev-stat-chip">
                    <span className="rev-stat-dot rev-dot-exp" />
                    <span className="rev-stat-label">Expenses</span>
                    <strong>{periodExpense.toLocaleString()} ETB</strong>
                  </div>
                  <div className={`rev-stat-chip ${periodNet >= 0 ? 'is-positive' : 'is-negative'}`}>
                    <span className="rev-stat-label">Net</span>
                    <strong>{periodNet >= 0 ? '+' : '-'}{Math.abs(periodNet).toLocaleString()} ETB</strong>
                  </div>
                </div>
              )}

              {chartLoading ? (
                <ChartSkeleton columns={chartRange === '4m' ? 4 : 8} height={205} />
              ) : (
                <div className="revenue-chart-container rev-chart-upgraded">
                  <div className="chart-y-axis">
                    {[1.0, 0.75, 0.5, 0.25, 0].map((pct, i) => (
                      <span key={i}>{formatCompactEtb(maxChartVal * pct)}</span>
                    ))}
                  </div>
                  <div className="chart-bars-wrap">
                    <div className="chart-gridlines" aria-hidden="true">
                      <div className="gridline"></div><div className="gridline"></div>
                      <div className="gridline"></div><div className="gridline"></div>
                      <div className="gridline"></div>
                    </div>
                    <div className="chart-columns-flex">
                      {visibleChartData.map((item, idx) => {
                        const revVal = Number(item.rev || 0);
                        const expVal = Number(item.exp || 0);
                        const netVal = revVal - expVal;
                        const revHeight = maxChartVal > 0 && revVal > 0 ? Math.max(4, (revVal / maxChartVal) * 100) : 0;
                        const expHeight = maxChartVal > 0 && expVal > 0 ? Math.max(4, (expVal / maxChartVal) * 100) : 0;
                        const colKey = `${item.month || 'm'}_${idx}`;
                        const hasActivity = revVal > 0 || expVal > 0;
                        const isHovered = hoveredMonthKey === colKey;

                        return (
                          <div
                            key={colKey}
                            className={`monthly-column-group ${hasActivity ? 'has-activity' : 'is-empty'} ${isHovered ? 'is-hovered' : ''}`}
                            onMouseEnter={() => setHoveredMonthKey(colKey)}
                            onMouseLeave={() => setHoveredMonthKey(null)}
                            onFocus={() => setHoveredMonthKey(colKey)}
                            onBlur={() => setHoveredMonthKey(null)}
                            tabIndex={0}
                          >
                            {isHovered && (
                              <div className="chart-hover-tooltip" role="tooltip">
                                <div className="tooltip-month">{item.month}</div>
                                <div className="tooltip-row">
                                  <span className="tooltip-dot rev" />
                                  <span>Rev:</span>
                                  <strong>{revVal.toLocaleString()} ETB</strong>
                                </div>
                                <div className="tooltip-row">
                                  <span className="tooltip-dot exp" />
                                  <span>Exp:</span>
                                  <strong>{expVal.toLocaleString()} ETB</strong>
                                </div>
                                <div className={`tooltip-net ${netVal >= 0 ? 'pos' : 'neg'}`}>
                                  Net: {netVal >= 0 ? '+' : '-'}{Math.abs(netVal).toLocaleString()} ETB
                                </div>
                              </div>
                            )}

                            <div className="bars-pair">
                              <div className="bar-slot">
                                {revVal > 0 && <span className="bar-val-tag rev">{formatCompactEtb(revVal)}</span>}
                                <div
                                  className={`bar bar-revenue ${revVal === 0 ? 'is-zero' : ''}`}
                                  style={{ height: revVal > 0 ? `${revHeight}%` : '4px' }}
                                />
                              </div>
                              <div className="bar-slot">
                                {expVal > 0 && <span className="bar-val-tag exp">{formatCompactEtb(expVal)}</span>}
                                <div
                                  className={`bar bar-expense ${expVal === 0 ? 'is-zero' : ''}`}
                                  style={{ height: expVal > 0 ? `${expHeight}%` : '4px' }}
                                />
                              </div>
                            </div>
                            <span className={`month-label ${hasActivity ? 'is-active' : ''}`}>{item.month}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Today's Class Schedule */}
            <div className="iron-card-panel" style={{ padding: '20px 20px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <div>
                  <h3 className="panel-title" style={{ margin: 0, fontSize: 15 }}>Today's Classes</h3>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>Live booking status</span>
                </div>
                <button
                  type="button"
                  className="view-all-link-btn"
                  onClick={() => onNavigate && onNavigate('classes')}
                  style={{ fontSize: 12 }}
                >
                  <span>All Classes</span><ArrowUpRightIcon size={12} />
                </button>
              </div>

              {todayClasses.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '28px 0', color: '#94a3b8', fontSize: 13 }}>
                  <CalendarIcon size={28} />
                  <div style={{ marginTop: 8 }}>No classes scheduled today</div>
                  <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('classes', { openSchedule: true })}
                    style={{ marginTop: 10, background: 'none', border: '1px solid #e2e8f0', borderRadius: 8, padding: '5px 14px', fontSize: 12, cursor: 'pointer', color: '#f59e0b' }}
                  >
                    + Schedule a class
                  </button>
                </div>
              ) : (
                <div className="dash-class-list">
                  {todayClasses.map((cls) => (
                    <ClassScheduleItem key={cls.id} cls={cls} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Recent Activity Feed ── */}
          <div className="iron-card-panel" style={{ marginBottom: 28, padding: '20px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <h3 className="panel-title" style={{ margin: 0, fontSize: 15 }}>Today's Activity Feed</h3>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>Check-ins, registrations, and payments — chronological</span>
              </div>
              <button type="button" className="view-all-link-btn" onClick={() => onNavigate && onNavigate('notifications')} style={{ fontSize: 12 }}>
                <span>Full Feed</span><ArrowUpRightIcon size={12} />
              </button>
            </div>

            {metrics.isLoading && todayActivities.length === 0 ? (
              <ListStreamSkeleton count={4} hasAvatar />
            ) : todayActivities.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '20px 0', color: '#94a3b8', fontSize: 13 }}>
                <ActivityIcon size={26} />
                <div style={{ marginTop: 8 }}>No activity recorded yet today</div>
              </div>
            ) : (
              <div className="dash-activity-list">
                {todayActivities.slice(0, 8).map((item, idx) => (
                  <ActivityFeedItem key={item.id || `act_${idx}`} item={item} />
                ))}
              </div>
            )}
          </div>

          {/* ── Featured Coaches ── */}
          <div className="iron-trainers-section">
            <div className="trainers-section-header">
              <div>
                <h3 className="section-heading">Featured Personal Trainers</h3>
                <p className="section-subheading">Certified fitness coaches, shift schedules, and active mentorship load</p>
              </div>
              <button type="button" className="view-all-link-btn" onClick={() => onNavigate && onNavigate('trainers')}>
                <span>View All Coaches</span><ArrowUpRightIcon size={14} />
              </button>
            </div>

            {metrics.isLoading && displayTrainers.length === 0 ? (
              <div className="classes-grid iron-featured-trainers-grid">
                {[1, 2, 3].map((sk) => (
                  <div key={sk} className="class-card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="skeleton-pulse" style={{ width: '100%', height: 156, borderRadius: 0 }} />
                    <div className="class-card-body" style={{ gap: 12 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div className="skeleton-pulse" style={{ width: '58%', height: 18, borderRadius: 5 }} />
                        <div className="skeleton-pulse" style={{ width: 56, height: 18, borderRadius: 999 }} />
                      </div>
                      <div className="skeleton-pulse" style={{ width: '90%', height: 12, borderRadius: 4 }} />
                      <div className="skeleton-pulse" style={{ width: '100%', height: 48, borderRadius: 8 }} />
                      <div className="skeleton-pulse" style={{ width: '100%', height: 22, borderRadius: 6 }} />
                      <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                        <div className="skeleton-pulse" style={{ flex: 1, height: 32, borderRadius: 8 }} />
                        <div className="skeleton-pulse" style={{ width: 100, height: 32, borderRadius: 8 }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : displayTrainers.length === 0 ? (
              <div
                className="iron-card-panel"
                style={{
                  textAlign: 'center',
                  padding: '32px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: 'rgba(230, 124, 0, 0.12)',
                    color: '#E67C00',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <UsersIcon size={22} />
                </div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>No personal trainers registered yet</div>
                <div style={{ fontSize: 12.5, color: '#64748b', maxWidth: 420 }}>
                  Add your gym coaching staff to assign members, track active mentorship rosters, and monitor shift schedules.
                </div>
                <button
                  type="button"
                  className="btn-book-class"
                  style={{ marginTop: 4, padding: '8px 16px' }}
                  onClick={() => onNavigate && onNavigate('trainers')}
                >
                  <UserPlusIcon size={14} />
                  <span>Manage Coaches</span>
                </button>
              </div>
            ) : (
            <div className="classes-grid iron-featured-trainers-grid">
              {displayTrainers.map((t, idx) => {
                const prof = t.profile || {};
                const monthlyFee = Number(prof.monthly_fee ?? t.monthly_fee ?? 0);
                const clientsCount = Number(t.active_clients ?? t.active_clients_count ?? 0);
                const shiftKey = prof.shift || t.shift || 'full_day';
                const shiftLabel = shiftKey === 'morning' ? 'Morning Shift' : shiftKey === 'evening' ? 'Evening Shift' : 'Full Day Shift';
                const shiftHours = shiftKey === 'morning' ? '6:00 AM – 2:00 PM' : shiftKey === 'evening' ? '2:00 PM – 10:00 PM' : '6:00 AM – 10:00 PM';
                const rawContact = t.phone || t.email || 'Staff Desk';
                const formattedContact = (t.phone && t.phone.startsWith('+251') && t.phone.length === 13)
                  ? `+251 ${t.phone.slice(4, 6)} ${t.phone.slice(6, 9)} ${t.phone.slice(9)}`
                  : rawContact;
                const showPhoto = Boolean(t.avatar) && !failedCoachAvatars.has(String(t.id));

                return (
                  <div key={t.id || idx} className="class-card">
                    {/* Hero Visual Cover matching Class Dashboard */}
                    <div className="class-card-hero">
                      {showPhoto ? (
                        <img
                          src={t.avatar}
                          alt={t.name}
                          className="class-card-hero-img"
                          onError={() => {
                            setFailedCoachAvatars((prev) => {
                              const next = new Set(prev);
                              next.add(String(t.id));
                              return next;
                            });
                          }}
                        />
                      ) : (
                        <div
                          className="class-card-hero-img"
                          style={{
                            background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 60%, #7c2d12 100%)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <div
                            style={{
                              width: 58,
                              height: 58,
                              borderRadius: '50%',
                              background: 'rgba(230, 124, 0, 0.22)',
                              border: '2px solid rgba(255, 138, 0, 0.55)',
                              color: '#ff9800',
                              fontSize: 20,
                              fontWeight: 800,
                              letterSpacing: '0.04em',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              marginBottom: 14,
                            }}
                          >
                            {t.initials || getInitials(t.name)}
                          </div>
                        </div>
                      )}
                      <div className="class-card-hero-overlay">
                        <div className="class-hero-top-row">
                          <div className="class-category-tag">
                            <UserCheckIcon size={12} />
                            <span>{prof.specialization || t.specialization || 'Personal Trainer'}</span>
                          </div>
                          <div className={`class-status-tag ${t.status === 'active' ? 'scheduled' : 'completed'}`}>
                            <span style={{ fontSize: 9 }}>●</span>
                            <span>{t.status === 'active' ? 'Active Coach' : 'Inactive'}</span>
                          </div>
                        </div>

                        <div className="class-hero-bottom-row">
                          <div className="class-room-pill">
                            <ClockIcon size={11} color="#ff7a00" />
                            <span>{shiftLabel}</span>
                          </div>
                          <div className="class-fee-pill paid">
                            {monthlyFee > 0 ? `${monthlyFee.toLocaleString()} ETB / mo` : 'Salaried Staff'}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Content Body */}
                    <div className="class-card-body">
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, marginBottom: 4 }}>
                          <h3 className="class-card-title">{t.name}</h3>
                          <span className="trainer-code-pill">
                            {prof.trainer_code || t.trainer_code || `TR-${String(t.id).replace(/\D/g, '').padStart(3, '0') || '001'}`}
                          </span>
                        </div>
                        <p className="class-card-desc">
                          {prof.bio || t.bio || 'Salaried Tigat Gym personal coach specialized in strength & athlete conditioning.'}
                        </p>
                      </div>

                      {/* Coach & Shift Schedule Strip */}
                      <div className="class-info-strip">
                        <div className="class-coach-info">
                          <div className="class-coach-avatar">
                            {t.name?.charAt(0).toUpperCase() || 'C'}
                          </div>
                          <div className="class-coach-text-col">
                            <div className="class-coach-sublabel">Contact Coach</div>
                            <strong className="class-coach-contact" title={rawContact}>
                              {formattedContact}
                            </strong>
                          </div>
                        </div>

                        <div className="class-schedule-box">
                          <div className="class-schedule-date">
                            <ClockIcon size={11} color="#ff7a00" />
                            <span>{shiftHours}</span>
                          </div>
                          <div className="class-schedule-time">
                            <span className="class-time-until-badge">
                              100% Salaried
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Active Athletes Mentorship Load Bar */}
                      <div className="class-capacity-box">
                        <div className="class-capacity-header">
                          <span style={{ color: '#64748b', fontWeight: 600 }}>Active Athletes Mentored</span>
                          <strong style={{ color: clientsCount > 0 ? '#ff7a00' : '#10b981' }}>
                            {clientsCount} Coached Members
                          </strong>
                        </div>
                        <div className="class-capacity-bar-track">
                          <div
                            className="class-capacity-bar-fill"
                            style={{
                              width: `${clientsCount > 0 ? Math.min(100, Math.max(8, clientsCount * 12)) : 0}%`,
                              background: clientsCount >= 10
                                ? 'linear-gradient(90deg, #ff7a00, #ea580c)'
                                : 'linear-gradient(90deg, #10b981, #059669)',
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="class-card-footer" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--gym-text-muted, #64748b)' }}>
                        {clientsCount} active athlete{clientsCount === 1 ? '' : 's'}
                      </span>
                      <ActionMenu
                        ariaLabel={`Actions for Coach ${t.name}`}
                        title="Coach Actions"
                        items={[
                          {
                            id: 'manage-coach',
                            label: 'Manage Coach Profile',
                            icon: <UsersIcon size={13} />,
                            onClick: () => onNavigate && onNavigate('trainers'),
                          },
                          {
                            id: 'view-roster',
                            label: 'View Full Coach Roster',
                            icon: <ArrowUpRightIcon size={13} />,
                            tone: 'primary',
                            onClick: () => onNavigate && onNavigate('trainers'),
                          },
                        ]}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            )}
          </div>
        </>
      )}

      {/* ── Audit Trail Tab ── */}
      {activeTab === 'audit' && isOwner && (
        <div className="subtab-pane">
          <AuditLogViewer />
        </div>
      )}
    </div>
  );
}
