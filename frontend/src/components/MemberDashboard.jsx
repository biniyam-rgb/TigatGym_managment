import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import QRCodeDisplay from './QRCodeDisplay';
import BrandLogo from './BrandLogo';
import './MemberDashboard.css';

// Crisp, consistent SVG icons
const Icons = {
  Flame: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  ),
  Dumbbell: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1a2 2 0 0 0-2.83 0l-1.41 1.41a2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 0-2.83 0L7 22.5" />
      <path d="m3 3 1 1a2 2 0 0 0 2.83 0l1.41-1.41a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 0 2.83 0L17 1.5" />
    </svg>
  ),
  QrCode: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
  Crown: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
    </svg>
  ),
  Calendar: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Clock: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  CheckCircle: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  User: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  ArrowRight: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  X: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Activity: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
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

function MemberDashboardSkeleton() {
  return (
    <div className="member-portal-wrapper" style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
      {/* Top Action Row Skeleton */}
      <section className="clean-dash-header-row" style={{ justifyContent: 'flex-end', marginBottom: 12 }}>
        <div className="clean-dash-actions" style={{ gap: 10 }}>
          <div className="skeleton-pulse" style={{ width: 140, height: 38, borderRadius: 10 }} />
          <div className="skeleton-pulse" style={{ width: 130, height: 38, borderRadius: 10 }} />
        </div>
      </section>

      {/* 4 Clean Reception-Style KPI Grid Skeleton */}
      <section className="clean-kpi-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="clean-kpi-card" style={{ gap: 8 }}>
            <div className="clean-kpi-top">
              <div className="skeleton-pulse" style={{ width: '55%', height: 13, borderRadius: 4 }} />
              <div className="skeleton-pulse" style={{ width: 28, height: 28, borderRadius: 8 }} />
            </div>
            <div className="skeleton-pulse" style={{ width: '70%', height: 24, borderRadius: 6, margin: '4px 0' }} />
            <div className="skeleton-pulse" style={{ width: '45%', height: 12, borderRadius: 4 }} />
          </div>
        ))}
      </section>

      {/* Main Two-Column Grid Skeleton */}
      <section className="member-content-grid">
        {/* Left Column: Routine & Sets */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="member-panel">
            <div className="member-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="skeleton-pulse" style={{ width: 32, height: 32, borderRadius: 8 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div className="skeleton-pulse" style={{ width: 180, height: 16, borderRadius: 4 }} />
                  <div className="skeleton-pulse" style={{ width: 120, height: 12, borderRadius: 4 }} />
                </div>
              </div>
              <div className="skeleton-pulse" style={{ width: 110, height: 26, borderRadius: 6 }} />
            </div>

            {/* Day Selector Strip */}
            <div className="member-day-strip" style={{ display: 'flex', gap: 8, margin: '12px 0' }}>
              {[1, 2, 3, 4].map((d) => (
                <div key={d} className="skeleton-pulse" style={{ width: 100, height: 32, borderRadius: 20 }} />
              ))}
            </div>

            {/* Exercise Movements Skeleton */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {[1, 2, 3].map((ex) => (
                <div key={ex} className="member-exercise-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="skeleton-pulse" style={{ width: 28, height: 28, borderRadius: 6 }} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div className="skeleton-pulse" style={{ width: 160, height: 14, borderRadius: 4 }} />
                      <div className="skeleton-pulse" style={{ width: 110, height: 11, borderRadius: 4 }} />
                    </div>
                  </div>
                  <div className="skeleton-pulse" style={{ width: 75, height: 28, borderRadius: 6 }} />
                </div>
              ))}
            </div>
          </div>

          {/* Recent Workout Sets Logged Skeleton */}
          <div className="member-panel">
            <div className="member-panel-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="skeleton-pulse" style={{ width: 32, height: 32, borderRadius: 8 }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <div className="skeleton-pulse" style={{ width: 160, height: 16, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: 100, height: 12, borderRadius: 4 }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
              <div className="skeleton-pulse" style={{ width: '100%', height: 32, borderRadius: 6 }} />
              {[1, 2, 3].map((r) => (
                <div key={r} className="skeleton-pulse" style={{ width: '100%', height: 28, borderRadius: 6 }} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Pass Preview, Coach & Upcoming Classes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Digital Access Pass Preview Card Skeleton */}
          <div className="member-pass-preview-card" style={{ height: 200, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div className="skeleton-pulse" style={{ width: 100, height: 22, borderRadius: 4 }} />
              <div className="skeleton-pulse" style={{ width: 90, height: 20, borderRadius: 12 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="skeleton-pulse" style={{ width: 110, height: 12, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: 140, height: 18, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: 80, height: 12, borderRadius: 4 }} />
              </div>
              <div className="skeleton-pulse" style={{ width: 72, height: 72, borderRadius: 8 }} />
            </div>
            <div className="skeleton-pulse" style={{ width: '100%', height: 30, borderRadius: 8 }} />
          </div>

          {/* Assigned Coach Box Skeleton */}
          <div className="member-panel">
            <div className="member-panel-header" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="skeleton-pulse" style={{ width: 32, height: 32, borderRadius: 8 }} />
              <div className="skeleton-pulse" style={{ width: 130, height: 16, borderRadius: 4 }} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 12 }}>
              <div className="skeleton-pulse" style={{ width: 44, height: 44, borderRadius: '50%' }} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="skeleton-pulse" style={{ width: 140, height: 14, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: 90, height: 12, borderRadius: 4 }} />
              </div>
            </div>
          </div>

          {/* Upcoming Classes Card Skeleton */}
          <div className="member-panel">
            <div className="member-panel-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="skeleton-pulse" style={{ width: 32, height: 32, borderRadius: 8 }} />
                <div className="skeleton-pulse" style={{ width: 130, height: 16, borderRadius: 4 }} />
              </div>
              <div className="skeleton-pulse" style={{ width: 70, height: 22, borderRadius: 6 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {[1, 2].map((c) => (
                <div key={c} className="skeleton-pulse" style={{ width: '100%', height: 48, borderRadius: 8 }} />
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function MemberDashboard({ onNavigate }) {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  // Core Data
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [latestSubscription, setLatestSubscription] = useState(null);
  const [activeRoutine, setActiveRoutine] = useState(null);
  const [activeAssignment, setActiveAssignment] = useState(null);
  const [selectedDay, setSelectedDay] = useState(1);
  const [recentLogs, setRecentLogs] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);

  // Modals
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);

  // Fetch Member Dashboard Data
  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [subsRes, plansRes, assignRes, logsRes, classesRes, attRes] = await Promise.allSettled([
        apiClient.getSubscriptions({ per_page: 20 }),
        apiClient.getWorkoutPlans(),
        apiClient.getWorkoutAssignments(),
        apiClient.getWorkoutLogs({ member_id: user?.id }),
        apiClient.getFitnessClasses(),
        apiClient.getAttendance({ per_page: 30 }),
      ]);

      // 1. Subscription (active pass vs cancelled/expired pass)
      if (subsRes.status === 'fulfilled' && subsRes.value?.data) {
        const subs = Array.isArray(subsRes.value.data) ? subsRes.value.data : [subsRes.value.data];
        const todayIso = new Date().toISOString().slice(0, 10);
        const active = subs.find(
          (s) => (s.status === 'active' || s.status === 'expiring_soon') && (!s.end_date || String(s.end_date).slice(0, 10) >= todayIso)
        ) || null;
        setActiveSubscription(active);
        setLatestSubscription(subs[0] || null);
      }

      // 2. Active Routine Assignment & Plan
      const assignmentsList =
        assignRes.status === 'fulfilled' && Array.isArray(assignRes.value?.data)
          ? assignRes.value.data
          : [];
      const plansList =
        plansRes.status === 'fulfilled' && Array.isArray(plansRes.value?.data)
          ? plansRes.value.data
          : [];

      const myAssignment =
        assignmentsList.find(
          (a) => String(a.member_id) === String(user?.id) && a.status === 'active'
        ) || null;
      setActiveAssignment(myAssignment);

      let resolvedPlan = null;
      if (myAssignment) {
        resolvedPlan =
          plansList.find((p) => p.id === myAssignment.workout_plan_id) ||
          myAssignment.plan ||
          myAssignment.workout_plan ||
          null;
      } else {
        const hasCoach = Boolean(user?.assigned_trainer?.id || user?.assigned_trainer?.name);
        if (!hasCoach) {
          resolvedPlan =
            plansList.find(
              (p) =>
                String(p.target_member_id) === String(user?.id) ||
                String(p.created_by) === String(user?.id)
            ) || null;
        }
      }
      setActiveRoutine(resolvedPlan);

      if (resolvedPlan) {
        const exercises = resolvedPlan.plan_exercises || resolvedPlan.planExercises || [];
        const dayNums = exercises
          .map((ex) => Number(ex.day_number))
          .filter((n) => !isNaN(n) && n >= 1)
          .sort((a, b) => a - b);
        if (dayNums.length > 0) {
          setSelectedDay((prev) => (dayNums.includes(prev) ? prev : dayNums[0]));
        }
      }

      // 3. Recent Workout Logs
      if (logsRes.status === 'fulfilled' && logsRes.value?.data) {
        const logs = Array.isArray(logsRes.value.data) ? logsRes.value.data : [];
        setRecentLogs(logs.slice(0, 5));
      }

      // 4. Classes
      if (classesRes.status === 'fulfilled' && classesRes.value?.data) {
        const classList = Array.isArray(classesRes.value.data) ? classesRes.value.data : [];
        setUpcomingClasses(classList.slice(0, 3));
      }

      // 5. Attendance
      if (attRes.status === 'fulfilled' && attRes.value?.data) {
        const records = Array.isArray(attRes.value.data) ? attRes.value.data : [];
        setAttendanceRecords(records);
      }
    } catch (err) {
      console.error('Failed to load member dashboard:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, user?.assigned_trainer?.id, user?.assigned_trainer?.name]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadDashboardData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDashboardData]);

  // Derived Stats
  const memberCode = user?.member_profile?.member_code || user?.member_code || `MEM-${String(user?.id || 1).padStart(5, '0')}`;
  const qrToken = `TIGAT-GYM-PASS:${memberCode}:${user?.id}`;

  const visitsThisMonth = useMemo(() => {
    const now = new Date();
    const currYear = now.getFullYear();
    const currMonth = now.getMonth();
    return attendanceRecords.filter((r) => {
      const d = new Date(r.check_in_time || r.created_at);
      return d.getFullYear() === currYear && d.getMonth() === currMonth;
    }).length;
  }, [attendanceRecords]);

  // Days left on subscription
  const daysRemaining = useMemo(() => {
    if (!activeSubscription) return null;
    if (typeof activeSubscription.days_remaining === 'number') {
      return Math.max(0, activeSubscription.days_remaining);
    }
    const expRaw = activeSubscription.end_date || activeSubscription.expires_at;
    if (!expRaw) return null;
    const exp = new Date(expRaw);
    const now = new Date();
    const diff = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [activeSubscription]);

  // Active Day Exercises
  const activeDayExercises = useMemo(() => {
    if (!activeRoutine) return [];
    const exercises = activeRoutine.plan_exercises || activeRoutine.planExercises || [];
    return exercises.filter((ex) => Number(ex.day_number || 1) === Number(selectedDay));
  }, [activeRoutine, selectedDay]);

  const routineDays = useMemo(() => {
    if (!activeRoutine) return [1];
    const exercises = activeRoutine.plan_exercises || activeRoutine.planExercises || [];
    const daysSet = new Set();
    const plannedDays = Number(activeRoutine.days_per_week || 0);
    for (let d = 1; d <= plannedDays; d += 1) {
      daysSet.add(d);
    }
    exercises.forEach((e) => {
      const dn = Number(e.day_number);
      if (!isNaN(dn) && dn >= 1) daysSet.add(dn);
    });
    if (daysSet.size === 0) return [1, 2, 3];
    return Array.from(daysSet).sort((a, b) => a - b);
  }, [activeRoutine]);

  // Assigned Coach
  const assignedCoach = useMemo(() => {
    return user?.assigned_trainer || activeAssignment?.trainer || activeRoutine?.creator || null;
  }, [user, activeAssignment, activeRoutine]);

  const hasAssignedTrainer = Boolean(
    user?.assigned_trainer?.id ||
      user?.assigned_trainer?.name ||
      activeAssignment?.trainer?.id ||
      activeAssignment?.trainer?.name
  );

  if (isLoading) {
    return <MemberDashboardSkeleton />;
  }

  return (
    <div className="member-portal-wrapper">
      {/* ─── Top Action Row: Quick Buttons ─────────────────────────────── */}
      <section className="clean-dash-header-row" style={{ justifyContent: 'flex-end', marginBottom: 12 }}>
        <div className="clean-dash-actions">
          <button
            type="button"
            className="btn-clean-add-member"
            onClick={() => setIsQRModalOpen(true)}
            title="Open digital turnstile access pass"
          >
            <Icons.QrCode size={15} />
            <span>Digital QR Pass</span>
          </button>

          {onNavigate && (
            <button
              type="button"
              className="btn-clean-schedule"
              onClick={() => onNavigate('workouts')}
              title="Open full workout program"
            >
              <Icons.Dumbbell size={15} />
              <span>My Routine</span>
            </button>
          )}
        </div>
      </section>

      {/* ─── Clean Reception-Style KPI Grid (Compact 4 Metric Cards) ──── */}
      <section className="clean-kpi-grid">
        {/* Card 1: Membership Pass */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Membership Status</span>
            <div className="clean-kpi-icon" title="Membership Status">
              <Icons.Crown size={15} />
            </div>
          </div>
          <div
            className="kpi-value"
            title={activeSubscription?.plan?.name || latestSubscription?.plan?.name || 'Membership Status'}
            style={!activeSubscription ? { color: latestSubscription?.status === 'frozen' ? '#d97706' : '#ef4444' } : undefined}
          >
            {activeSubscription
              ? (activeSubscription.plan?.name || 'Active Plan')
              : latestSubscription?.status === 'cancelled'
              ? 'Pass Cancelled'
              : latestSubscription?.status === 'frozen'
              ? 'Pass Frozen'
              : latestSubscription
              ? 'Pass Expired'
              : 'No Active Plan'}
          </div>
          <span className={`kpi-trend ${!activeSubscription || (daysRemaining !== null && daysRemaining <= 7) ? 'trend-negative' : 'trend-positive'}`}>
            {activeSubscription
              ? (daysRemaining !== null ? `${daysRemaining} days remaining` : 'Active pass')
              : latestSubscription?.status === 'cancelled'
              ? 'Subscription cancelled — renew at desk'
              : latestSubscription?.status === 'frozen'
              ? `Frozen until ${latestSubscription.frozen_until || 'resume date'}`
              : 'Renewal required for gym access'}
          </span>
        </div>

        {/* Card 2: Gym Visits & Streak */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Visits This Month</span>
            <div className="clean-kpi-icon" title="Visits This Month">
              <Icons.Flame size={15} />
            </div>
          </div>
          <div className="kpi-value">{visitsThisMonth} Sessions</div>
          <span className="kpi-trend trend-positive">
            {attendanceRecords.length > 0 ? 'Consistent check-ins' : 'First visit this month!'}
          </span>
        </div>

        {/* Card 3: Active Workout Program */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Training Routine</span>
            <div className="clean-kpi-icon" title="Training Routine">
              <Icons.Dumbbell size={15} />
            </div>
          </div>
          <div className="kpi-value" title={activeRoutine?.title || 'Personalized Split'}>
            {activeRoutine?.title || '4-Day Split Program'}
          </div>
          <span className="kpi-trend trend-positive">
            Day {selectedDay} · {activeDayExercises.length} Movements
          </span>
        </div>

        {/* Card 4: Next Scheduled Class */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Upcoming Class</span>
            <div className="clean-kpi-icon" title="Upcoming Class">
              <Icons.Calendar size={15} />
            </div>
          </div>
          <div className="kpi-value" title={upcomingClasses[0]?.name || 'Classes Available'}>
            {upcomingClasses[0]?.name || 'Group Fitness'}
          </div>
          <span className="kpi-trend trend-positive">
            {upcomingClasses[0]?.schedule_time || 'Schedule Live'}
          </span>
        </div>
      </section>

      {/* ─── Main Two-Column Grid ───────────────────────────────────────── */}
      <section className="member-content-grid">
        {/* LEFT COLUMN: Today's Routine & Set Logging */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* My Workout Plan Panel */}
          <div className="member-panel">
            <div className="member-panel-header">
              <div className="member-panel-title-wrap">
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255, 122, 0, 0.12)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Dumbbell size={16} />
                </div>
                <div>
                  <h3>My Workout Plan</h3>
                  <span>{activeRoutine?.title || 'Personalized Athlete Training'}</span>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => onNavigate('workouts')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
                >
                  <span>Open Full Program</span>
                  <Icons.ArrowRight size={12} />
                </button>
              )}
            </div>

            {activeRoutine ? (
              <>
                {/* Styled Program Overview Banner */}
                <div className="member-workout-hero">
                  <div className="member-workout-badges">
                    <span className="member-workout-goal-pill">
                      🎯 {activeRoutine.goal || 'Strength & Conditioning'}
                    </span>
                    <span className={`member-workout-diff-pill ${(activeRoutine.difficulty_level || 'intermediate').toLowerCase()}`}>
                      {activeRoutine.difficulty_level || 'Intermediate'}
                    </span>
                    <span className="member-workout-origin-pill">
                      <Icons.CheckCircle size={11} />
                      <span>{hasAssignedTrainer ? 'Coach-Assigned' : 'Self-Guided'}</span>
                    </span>
                  </div>

                  <h4 className="member-workout-title">{activeRoutine.title}</h4>
                  {activeRoutine.description && (
                    <p className="member-workout-desc">{activeRoutine.description}</p>
                  )}

                  <div className="member-workout-meta-grid">
                    <div className="member-workout-meta-item">
                      <span className="member-workout-meta-label">Duration</span>
                      <span className="member-workout-meta-value">
                        {activeRoutine.duration_weeks || 4} Weeks
                      </span>
                    </div>
                    <div className="member-workout-meta-item">
                      <span className="member-workout-meta-label">Weekly Split</span>
                      <span className="member-workout-meta-value">
                        {activeRoutine.days_per_week || routineDays.length} Days / Wk
                      </span>
                    </div>
                    {assignedCoach?.name && (
                      <div className="member-workout-meta-item">
                        <span className="member-workout-meta-label">Coach</span>
                        <span className="member-workout-meta-value">Coach {assignedCoach.name}</span>
                      </div>
                    )}
                    {activeAssignment?.start_date && (
                      <div className="member-workout-meta-item">
                        <span className="member-workout-meta-label">Timeline</span>
                        <span className="member-workout-meta-value">
                          {formatDisplayDate(activeAssignment.start_date)}
                          {activeAssignment.end_date ? ` → ${formatDisplayDate(activeAssignment.end_date)}` : ''}
                        </span>
                      </div>
                    )}
                  </div>

                  {activeAssignment?.custom_notes && (
                    <div className="member-workout-coach-note">
                      <strong>Coach Instructions:</strong>
                      <span>"{activeAssignment.custom_notes}"</span>
                    </div>
                  )}
                </div>

                {/* Day Selector Strip */}
                <div className="member-workout-day-strip">
                  {routineDays.map((d) => {
                    const allEx = activeRoutine.plan_exercises || activeRoutine.planExercises || [];
                    const dayCount = allEx.filter((ex) => Number(ex.day_number || 1) === Number(d)).length;
                    return (
                      <button
                        key={d}
                        type="button"
                        className={`member-workout-day-pill ${selectedDay === d ? 'active' : ''}`}
                        onClick={() => setSelectedDay(d)}
                      >
                        <span>Day {d}</span>
                        <span className="member-workout-day-count">{dayCount}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Exercise Movements in Selected Day */}
                {activeDayExercises.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--gym-text-muted, #64748b)', background: 'var(--gym-surface-subtle, #f8fafc)', borderRadius: 12, border: '1.5px dashed var(--gym-border, #e2e8f0)' }}>
                    <Icons.Dumbbell size={26} color="#94a3b8" />
                    <div style={{ fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)', marginTop: 8, fontSize: 14 }}>
                      Active Rest & Recovery Day
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 12.5 }}>
                      No exercises scheduled for Day {selectedDay}. Focus on hydration, mobility, and recovery.
                    </p>
                  </div>
                ) : (
                  <div className="member-workout-ex-list">
                    {activeDayExercises.map((ex, idx) => (
                      <div key={ex.id || idx} className="member-workout-ex-card">
                        <div className="member-workout-ex-main">
                          <span className="member-workout-seq">#{idx + 1}</span>
                          <div>
                            <div className="member-workout-ex-title-row">
                              <span className="member-workout-ex-name">
                                {ex.exercise_name || ex.exercise?.name || 'Movement'}
                              </span>
                              <span className="member-workout-muscle">
                                {ex.muscle_group || ex.exercise?.muscle_group || 'General'}
                              </span>
                              {(ex.equipment_needed || ex.exercise?.equipment_needed) &&
                                (ex.equipment_needed || ex.exercise?.equipment_needed) !== 'None' && (
                                  <span className="member-workout-equipment">
                                    ({ex.equipment_needed || ex.exercise?.equipment_needed})
                                  </span>
                                )}
                            </div>
                            {ex.notes && (
                              <div className="member-workout-ex-cue">
                                Coach cue: {ex.notes}
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="member-workout-metrics">
                          <span className="member-workout-metric-pill">
                            📊 {ex.sets || 3} Sets
                          </span>
                          <span className="member-workout-metric-pill">
                            🔁 {ex.reps_min || 8}
                            {ex.reps_max && ex.reps_max !== ex.reps_min ? `–${ex.reps_max}` : ''} Reps
                          </span>
                          <span className="member-workout-metric-pill">
                            ⏱️ {ex.rest_seconds || 60}s Rest
                          </span>
                          {ex.target_weight && (
                            <span className="member-workout-metric-pill target">
                              🎯 {ex.target_weight} kg
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ padding: '36px 18px', textAlign: 'center', color: 'var(--gym-text-muted, #64748b)', background: 'var(--gym-surface-subtle, #f8fafc)', borderRadius: 12, border: '1.5px dashed var(--gym-border, #e2e8f0)' }}>
                <Icons.Dumbbell size={28} color="#94a3b8" />
                <div style={{ fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)', marginTop: 10, fontSize: 14.5 }}>
                  {hasAssignedTrainer ? 'Workout Program in Preparation' : 'No Active Workout Plan Yet'}
                </div>
                <p style={{ margin: '6px auto 14px', maxWidth: 420, fontSize: 12.5, lineHeight: 1.5 }}>
                  {hasAssignedTrainer
                    ? `Coach ${assignedCoach?.name || 'your personal trainer'} is preparing your personalized training split. It will appear here as soon as it is assigned.`
                    : 'Create your own custom training split or activate a featured gym program from the Workouts tab.'}
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    className="member-btn-primary"
                    onClick={() => onNavigate('workouts')}
                    style={{ fontSize: 12, padding: '8px 16px' }}
                  >
                    <span>{hasAssignedTrainer ? 'View Workout Portal' : 'Choose a Workout Plan'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Recent Workout Sets Logged */}
          <div className="member-panel">
            <div className="member-panel-header">
              <div className="member-panel-title-wrap">
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Activity size={16} />
                </div>
                <div>
                  <h3>Recent Performance Logs</h3>
                  <span>Your latest logged exercise working sets</span>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  className="btn btn-secondary btn-xs"
                  onClick={() => onNavigate('progress')}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 600 }}
                >
                  <span>My Full Progress</span>
                  <Icons.ArrowRight size={12} />
                </button>
              )}
            </div>

            {recentLogs.length === 0 ? (
              <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--gym-text-muted, #94a3b8)', fontSize: 12.5 }}>
                {hasAssignedTrainer
                  ? 'No working sets recorded yet. Sets logged by your coach will appear here.'
                  : 'No working sets logged yet. Record your sets inside My Progress to build your training history.'}
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="gym-table" style={{ fontSize: 12 }}>
                  <thead>
                    <tr>
                      <th>Date & Time</th>
                      <th>Movement</th>
                      <th>Set</th>
                      <th>Volume</th>
                      <th>RPE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentLogs.map((l) => (
                      <tr key={l.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>
                            {formatDisplayDate(l.logged_date)}
                          </strong>
                          {l.created_at && (
                            <div style={{ fontSize: 10.5, color: 'var(--gym-text-muted, #94a3b8)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                              <Icons.Clock size={10} />
                              <span>{new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          )}
                        </td>
                        <td>
                          <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>
                            {l.exercise?.name || 'Exercise'}
                          </strong>
                        </td>
                        <td>
                          <span className="coach-tag" style={{ fontSize: 10.5, padding: '1px 6px' }}>
                            #{l.set_number}
                          </span>
                        </td>
                        <td>
                          <strong style={{ color: '#10b981' }}>
                            {l.reps_completed} reps × {l.weight_used} kg
                          </strong>
                        </td>
                        <td>
                          {l.rpe ? (
                            <span style={{ fontSize: 11, fontWeight: 700, color: '#a855f7' }}>
                              RPE {l.rpe}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Digital Pass, Assigned Coach & Upcoming Classes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Digital Access Pass Preview */}
          <div className="member-pass-preview-card">
            <div className="member-pass-top">
              <div className="member-pass-brand">
                <BrandLogo height={22} />
              </div>
              <span className="member-pass-badge">
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399' }} />
                <span>Turnstile Ready</span>
              </span>
            </div>

            <div className="member-pass-body">
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#ff9d42' }}>
                  Digital Access Pass
                </div>
                <div style={{ fontSize: 17, fontWeight: 800, color: '#ffffff', marginTop: 2 }}>
                  {user?.name || 'Member'}
                </div>
                <div style={{ fontFamily: 'monospace', fontSize: 12.5, color: '#cbd5e1', marginTop: 4 }}>
                  {memberCode}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 8 }}>
                  Plan: {activeSubscription?.plan?.name || 'TigatGym Membership'}
                </div>
              </div>

              <div
                className="member-pass-qr-frame"
                onClick={() => setIsQRModalOpen(true)}
                style={{ cursor: 'pointer' }}
                title="Click to expand QR Code"
              >
                <QRCodeDisplay value={qrToken} size={64} bare />
              </div>
            </div>

            <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>Tap QR to enlarge at turnstile</span>
              {onNavigate && (
                <button
                  type="button"
                  onClick={() => onNavigate('payments', { subTab: 'card' })}
                  style={{ background: 'none', border: 'none', color: '#ff9d42', fontSize: 11.5, fontWeight: 700, cursor: 'pointer', padding: 0, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <span>Full Card</span>
                  <Icons.ArrowRight size={11} />
                </button>
              )}
            </div>
          </div>

          {/* Assigned Coach Box */}
          <div className="member-panel">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255, 122, 0, 0.1)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icons.User size={15} />
              </div>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--gym-text-primary, #0f172a)' }}>
                Your Assigned Coach
              </h4>
            </div>

            <div className="member-coach-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="member-coach-avatar">
                  {assignedCoach?.avatar ? (
                    <img src={assignedCoach.avatar} alt={assignedCoach.name} />
                  ) : (
                    <span>{assignedCoach?.name?.charAt(0)?.toUpperCase() || 'C'}</span>
                  )}
                </div>
                <div>
                  <strong style={{ fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)', display: 'block' }}>
                    {assignedCoach?.name || 'TigatGym Head Coach'}
                  </strong>
                  <span style={{ fontSize: 11.5, color: '#ff7a00', fontWeight: 600 }}>
                    {assignedCoach?.specialties || 'Strength & Conditioning Specialist'}
                  </span>
                  <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {assignedCoach?.email || 'coach@tigatgym.com'}
                  </div>
                </div>
              </div>

              {assignedCoach?.phone && (
                <a
                  href={`tel:${assignedCoach.phone}`}
                  className="btn btn-secondary btn-xs"
                  style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}
                  title={`Call ${assignedCoach.name}`}
                >
                  Call Coach
                </a>
              )}
            </div>
          </div>

          {/* Upcoming Group Classes */}
          <div className="member-panel">
            <div className="member-panel-header">
              <div className="member-panel-title-wrap">
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Calendar size={15} />
                </div>
                <div>
                  <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Group Fitness Classes
                  </h4>
                </div>
              </div>

              {onNavigate && (
                <button
                  type="button"
                  className="member-kpi-link"
                  onClick={() => onNavigate('classes')}
                >
                  <span>All Classes</span>
                  <Icons.ArrowRight size={11} />
                </button>
              )}
            </div>

            {upcomingClasses.length === 0 ? (
              <div style={{ padding: '16px', textAlign: 'center', color: 'var(--gym-text-muted, #94a3b8)', fontSize: 12 }}>
                No group fitness classes scheduled today.
              </div>
            ) : (
              <div>
                {upcomingClasses.map((c) => (
                  <div key={c.id} className="member-class-card">
                    <div>
                      <strong style={{ fontSize: 13, color: 'var(--gym-text-primary, #0f172a)', display: 'block' }}>
                        {c.name}
                      </strong>
                      <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                        {c.schedule_time || 'Schedule Live'} · Coach {c.trainer?.name || 'On Duty'}
                      </div>
                    </div>

                    <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', background: 'rgba(34, 197, 94, 0.1)', padding: '3px 8px', borderRadius: 5 }}>
                      ● Scheduled
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── MODAL: Quick Digital QR Pass ─────────────────────────────────── */}
      {isQRModalOpen && (
        <div
          className="gym-modal-backdrop"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100000,
            padding: 16,
          }}
          onClick={() => setIsQRModalOpen(false)}
        >
          <div
            className="gym-modal-card"
            style={{
              width: '100%',
              maxWidth: 380,
              background: '#090d16',
              border: '1px solid rgba(255, 122, 0, 0.4)',
              borderRadius: 20,
              padding: 24,
              textAlign: 'center',
              color: '#ffffff',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              position: 'relative',
              animation: 'memberFadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsQRModalOpen(false)}
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
            >
              <Icons.X size={18} />
            </button>

            <BrandLogo height={26} />
            <h3 style={{ margin: '14px 0 2px', fontSize: 17, fontWeight: 800, color: '#ffffff' }}>
              Turnstile Access Pass
            </h3>
            <p style={{ margin: '0 0 18px', fontSize: 12, color: '#94a3b8' }}>
              Hold this QR code directly in front of the scanner gun or turnstile reader
            </p>

            <div
              style={{
                background: '#ffffff',
                padding: 16,
                borderRadius: 16,
                display: 'inline-flex',
                boxShadow: '0 10px 25px rgba(255, 122, 0, 0.25)',
                margin: '0 auto 16px',
              }}
            >
              <QRCodeDisplay value={qrToken} size={180} bare />
            </div>

            <div style={{ fontFamily: 'monospace', fontSize: 15, fontWeight: 800, letterSpacing: 1, color: '#ff9d42' }}>
              {memberCode}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
              {user?.name}
            </div>

            <div style={{ marginTop: 20, paddingTop: 14, borderTop: '1px solid rgba(255, 255, 255, 0.1)', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="member-btn-primary"
                onClick={() => setIsQRModalOpen(false)}
                style={{ width: '100%', justifyContent: 'center' }}
              >
                Close Pass
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
