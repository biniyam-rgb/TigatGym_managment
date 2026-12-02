import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import { validateWorkoutSetMetrics, FieldError } from '../utils/validation';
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
  Plus: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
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
  const [activeRoutine, setActiveRoutine] = useState(null);
  const [selectedDay, setSelectedDay] = useState(1);
  const [recentLogs, setRecentLogs] = useState([]);
  const [upcomingClasses, setUpcomingClasses] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [toast, setToast] = useState(null);

  // Modals
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [loggingExercise, setLoggingExercise] = useState(null);
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);
  const [logForm, setLogForm] = useState({
    set_number: 1,
    reps_completed: 10,
    weight_used: 50,
    weight_unit: 'kg',
    rpe: 8,
    notes: '',
  });

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  // Fetch Member Dashboard Data
  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [subsRes, plansRes, assignRes, logsRes, classesRes, attRes] = await Promise.allSettled([
        apiClient.getSubscriptions({ status: 'active' }),
        apiClient.getWorkoutPlans(),
        apiClient.getWorkoutAssignments(),
        apiClient.getWorkoutLogs({ member_id: user?.id }),
        apiClient.getFitnessClasses(),
        apiClient.getAttendance({ per_page: 30 }),
      ]);

      // 1. Subscription
      if (subsRes.status === 'fulfilled' && subsRes.value?.data) {
        const subs = Array.isArray(subsRes.value.data) ? subsRes.value.data : [subsRes.value.data];
        const active = subs.find((s) => s.status === 'active' || s.status === 'expiring_soon') || subs[0] || null;
        setActiveSubscription(active);
      }

      // 2. Active Routine Assignment
      if (assignRes.status === 'fulfilled' && assignRes.value?.data) {
        const assignments = Array.isArray(assignRes.value.data) ? assignRes.value.data : [];
        const myAssignment = assignments.find((a) => String(a.member_id) === String(user?.id) && a.status === 'active') || assignments[0];
        if (myAssignment?.workout_plan) {
          setActiveRoutine(myAssignment.workout_plan);
        } else if (plansRes.status === 'fulfilled' && plansRes.value?.data) {
          const plans = Array.isArray(plansRes.value.data) ? plansRes.value.data : [];
          const assignedPlan = plans.find((p) => String(p.target_member_id) === String(user?.id) || p.id === myAssignment?.workout_plan_id);
          setActiveRoutine(assignedPlan || plans[0] || null);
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
  }, [user?.id]);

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
    if (!activeSubscription?.expires_at) return null;
    const exp = new Date(activeSubscription.expires_at);
    const now = new Date();
    const diff = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }, [activeSubscription]);

  // Active Day Exercises
  const activeDayExercises = useMemo(() => {
    if (!activeRoutine) return [];
    const exercises = activeRoutine.plan_exercises || activeRoutine.planExercises || [];
    return exercises.filter((ex) => Number(ex.day_number) === Number(selectedDay));
  }, [activeRoutine, selectedDay]);

  const routineDays = useMemo(() => {
    if (!activeRoutine) return [1];
    const exercises = activeRoutine.plan_exercises || activeRoutine.planExercises || [];
    const daysSet = new Set(exercises.map((e) => Number(e.day_number)));
    if (daysSet.size === 0) return [1, 2, 3];
    return Array.from(daysSet).sort((a, b) => a - b);
  }, [activeRoutine]);

  // Assigned Coach
  const assignedCoach = useMemo(() => {
    return user?.assigned_trainer || activeRoutine?.creator || null;
  }, [user, activeRoutine]);

  const modalFieldErrors = useMemo(
    () => validateWorkoutSetMetrics(logForm),
    [logForm]
  );

  // Quick Set Log Submit
  const handleLogSetSubmit = async (e) => {
    e.preventDefault();
    if (!loggingExercise) return;

    const firstError = Object.values(modalFieldErrors)[0];
    if (firstError) {
      showToast(firstError, 'error');
      return;
    }

    if (logForm.body_weight !== '' && logForm.body_weight !== null && logForm.body_weight !== undefined) {
      const bw = Number(logForm.body_weight);
      if (isNaN(bw) || bw < 0) {
        showToast('Body weight must not be less than 0.', 'error');
        return;
      }
      if (bw < 20 || bw > 400) {
        showToast('Body weight must be between 20 kg and 400 kg.', 'error');
        return;
      }
    }

    if (logForm.body_height !== '' && logForm.body_height !== null && logForm.body_height !== undefined) {
      const bh = Number(logForm.body_height);
      if (isNaN(bh) || bh < 0) {
        showToast('Body height must not be less than 0.', 'error');
        return;
      }
      if (bh < 50 || bh > 280) {
        showToast('Body height must be between 50 cm and 280 cm.', 'error');
        return;
      }
    }

    setIsSubmittingLog(true);
    try {
      const payload = {
        member_id: user?.id,
        exercise_id: loggingExercise.exercise_id || loggingExercise.id,
        exercise_name: loggingExercise.exercise_name || loggingExercise.name,
        logged_date: new Date().toISOString().split('T')[0],
        set_number: Number(logForm.set_number),
        reps_completed: Number(logForm.reps_completed),
        weight_used: Number(logForm.weight_used),
        weight_unit: logForm.weight_unit || 'kg',
        body_weight: logForm.body_weight !== '' && logForm.body_weight !== null && logForm.body_weight !== undefined ? Number(logForm.body_weight) : undefined,
        body_height: logForm.body_height !== '' && logForm.body_height !== null && logForm.body_height !== undefined ? Number(logForm.body_height) : undefined,
        rpe: logForm.rpe !== '' && logForm.rpe !== null && logForm.rpe !== undefined ? Number(logForm.rpe) : null,
        notes: logForm.notes || null,
      };

      const res = await apiClient.logWorkoutSet(payload);
      showToast(`Logged set for "${payload.exercise_name}" (${payload.weight_used} kg × ${payload.reps_completed} reps)!`);
      if (res?.data) {
        setRecentLogs((prev) => [res.data, ...prev.slice(0, 4)]);
      }
      setLoggingExercise(null);
    } catch (err) {
      showToast(err.message || 'Failed to log exercise set', 'error');
    } finally {
      setIsSubmittingLog(false);
    }
  };

  if (isLoading) {
    return <MemberDashboardSkeleton />;
  }

  return (
    <div className="member-portal-wrapper">
      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 24,
            right: 24,
            zIndex: 100000,
            background: toast.type === 'error' ? '#ef4444' : '#10b981',
            color: '#ffffff',
            padding: '12px 20px',
            borderRadius: 10,
            boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
            fontWeight: 700,
            fontSize: 13,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            animation: 'memberFadeIn 0.2s ease-out',
          }}
        >
          {toast.type === 'error' ? <Icons.X size={16} /> : <Icons.CheckCircle size={16} />}
          <span>{toast.msg}</span>
        </div>
      )}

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
          <div className="kpi-value" title={activeSubscription?.plan?.name || 'Active Member'}>
            {activeSubscription?.plan?.name || 'Standard Pass'}
          </div>
          <span className={`kpi-trend ${daysRemaining !== null && daysRemaining <= 7 ? 'trend-negative' : 'trend-positive'}`}>
            {daysRemaining !== null ? `${daysRemaining} days remaining` : 'Lifetime Access'}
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
          {/* Today's Training Routine Panel */}
          <div className="member-panel">
            <div className="member-panel-header">
              <div className="member-panel-title-wrap">
                <div style={{ width: 32, height: 32, borderRadius: 8, background: 'rgba(255, 122, 0, 0.12)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Dumbbell size={16} />
                </div>
                <div>
                  <h3>Today's Workout Program</h3>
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

            {/* Day Selector Strip */}
            <div className="member-day-strip">
              {routineDays.map((d) => (
                <button
                  key={d}
                  type="button"
                  className={`member-day-pill ${selectedDay === d ? 'active' : ''}`}
                  onClick={() => setSelectedDay(d)}
                >
                  Day {d} Session
                </button>
              ))}
            </div>

            {/* Exercise Movements in Selected Day */}
            {activeDayExercises.length === 0 ? (
              <div style={{ padding: '36px 16px', textAlign: 'center', color: 'var(--gym-text-muted, #64748b)', background: 'var(--gym-surface-subtle, #f8fafc)', borderRadius: 12, border: '1.5px dashed var(--gym-border, #e2e8f0)' }}>
                <Icons.Dumbbell size={28} color="#94a3b8" />
                <div style={{ fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)', marginTop: 8, fontSize: 14 }}>
                  Rest Day or Routine in Preparation
                </div>
                <p style={{ margin: '4px 0 14px', fontSize: 12.5 }}>
                  No specific exercises scheduled for Day {selectedDay}. Enjoy your recovery or consult with your coach.
                </p>
                {onNavigate && (
                  <button
                    type="button"
                    className="member-btn-primary"
                    onClick={() => onNavigate('workouts')}
                    style={{ fontSize: 12, padding: '7px 14px' }}
                  >
                    <span>View Weekly Program</span>
                  </button>
                )}
              </div>
            ) : (
              <div>
                {activeDayExercises.map((ex, idx) => (
                  <div key={ex.id || idx} className="member-exercise-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span className="member-seq-badge">#{idx + 1}</span>
                      <div>
                        <strong style={{ fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)' }}>
                          {ex.exercise_name || ex.exercise?.name || 'Movement'}
                        </strong>
                        <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                          <span style={{ color: '#ff7a00', fontWeight: 600 }}>{ex.muscle_group || ex.exercise?.muscle_group || 'General'}</span>
                          <span>•</span>
                          <span>{ex.sets || 3} sets × {ex.reps_min || 8}–{ex.reps_max || 12} reps</span>
                          {ex.target_weight && (
                            <>
                              <span>•</span>
                              <strong style={{ color: '#10b981' }}>{ex.target_weight} kg</strong>
                            </>
                          )}
                        </div>
                        {ex.notes && (
                          <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #94a3b8)', marginTop: 2, fontStyle: 'italic' }}>
                            Coach cue: {ex.notes}
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => {
                        setLoggingExercise(ex);
                        setLogForm({
                          set_number: 1,
                          reps_completed: ex.reps_min || 10,
                          weight_used: ex.target_weight || 50,
                          weight_unit: 'kg',
                          body_weight: user?.current_weight || user?.member_profile?.current_weight || '',
                          body_height: user?.current_height || user?.member_profile?.current_height || '',
                          rpe: 8,
                          notes: '',
                        });
                      }}
                      style={{
                        borderColor: '#ff7a00',
                        color: '#ff7a00',
                        fontWeight: 700,
                        fontSize: 11.5,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        padding: '6px 12px',
                        whiteSpace: 'nowrap',
                      }}
                      title="Log completed set for this movement"
                    >
                      <Icons.Plus size={12} />
                      <span>Log Set</span>
                    </button>
                  </div>
                ))}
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
                No working sets logged yet. Complete today's workout above and click "Log Set" to build your training history!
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

      {/* ─── MODAL: Quick Log Exercise Set ───────────────────────────────── */}
      {loggingExercise && (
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
          onClick={() => setLoggingExercise(null)}
        >
          <div
            className="gym-modal-card"
            style={{
              width: '100%',
              maxWidth: 440,
              background: 'var(--gym-surface, #ffffff)',
              borderRadius: 16,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--gym-border, #e2e8f0)',
              overflow: 'hidden',
              animation: 'memberFadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 20px',
                borderBottom: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface-subtle, #f8fafc)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: 'rgba(255, 122, 0, 0.12)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Dumbbell size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Log Set: {loggingExercise.exercise_name || loggingExercise.name}
                  </h3>
                  <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    Day {selectedDay} Workout Session
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoggingExercise(null)}
                style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4 }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            {/* Modal Form */}
            <form noValidate onSubmit={handleLogSetSubmit} style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                    Set Number
                  </label>
                  <input
                    type="number"
                    step="1"
                    className="filter-input-search"
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 8,
                      fontSize: 13,
                      ...(modalFieldErrors.set_number ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.set_number}
                    onChange={(e) => setLogForm({ ...logForm, set_number: e.target.value })}
                  />
                  <FieldError error={modalFieldErrors.set_number} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                    Reps Done
                  </label>
                  <input
                    type="number"
                    step="1"
                    className="filter-input-search"
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 8,
                      fontSize: 13,
                      ...(modalFieldErrors.reps_completed ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.reps_completed}
                    onChange={(e) => setLogForm({ ...logForm, reps_completed: e.target.value })}
                  />
                  <FieldError error={modalFieldErrors.reps_completed} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                    Load (kg)
                  </label>
                  <input
                    type="number"
                    step="any"
                    className="filter-input-search"
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 8,
                      fontSize: 13,
                      ...(modalFieldErrors.weight_used ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.weight_used}
                    onChange={(e) => setLogForm({ ...logForm, weight_used: e.target.value })}
                  />
                  <FieldError error={modalFieldErrors.weight_used} />
                </div>
              </div>

              {/* Body Measurements */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                    Body Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="any"
                    className="filter-input-search"
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 8,
                      fontSize: 13,
                      ...(logForm.body_weight !== '' && logForm.body_weight !== undefined && Number(logForm.body_weight) < 0 ? { borderColor: '#ef4444' } : {}),
                    }}
                    placeholder="e.g. 72.5"
                    value={logForm.body_weight || ''}
                    onChange={(e) => setLogForm({ ...logForm, body_weight: e.target.value })}
                  />
                  {logForm.body_weight !== '' && logForm.body_weight !== undefined && Number(logForm.body_weight) < 0 && (
                    <FieldError error="Body weight must not be less than 0." />
                  )}
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                    Body Height (cm)
                  </label>
                  <input
                    type="number"
                    step="any"
                    className="filter-input-search"
                    style={{
                      width: '100%',
                      height: 36,
                      borderRadius: 8,
                      fontSize: 13,
                      ...(logForm.body_height !== '' && logForm.body_height !== undefined && Number(logForm.body_height) < 0 ? { borderColor: '#ef4444' } : {}),
                    }}
                    placeholder="e.g. 178"
                    value={logForm.body_height || ''}
                    onChange={(e) => setLogForm({ ...logForm, body_height: e.target.value })}
                  />
                  {logForm.body_height !== '' && logForm.body_height !== undefined && Number(logForm.body_height) < 0 && (
                    <FieldError error="Body height must not be less than 0." />
                  )}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                  Effort Rating (RPE 1-10)
                </label>
                <input
                  type="number"
                  step="any"
                  className="filter-input-search"
                  style={{
                    width: '100%',
                    height: 36,
                    borderRadius: 8,
                    fontSize: 13,
                    ...(modalFieldErrors.rpe ? { borderColor: '#ef4444' } : {}),
                  }}
                  value={logForm.rpe}
                  onChange={(e) => setLogForm({ ...logForm, rpe: e.target.value })}
                  placeholder="8 (2 reps in reserve)"
                />
                <FieldError error={modalFieldErrors.rpe} />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-muted, #64748b)' }}>
                  Personal Notes / Feelings
                </label>
                <textarea
                  className="filter-input-search"
                  rows="2"
                  style={{ width: '100%', borderRadius: 8, fontSize: 12.5, padding: '8px 10px', resize: 'none' }}
                  value={logForm.notes}
                  onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                  placeholder="Felt smooth, clean lockouts..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 6 }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setLoggingExercise(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="member-btn-primary"
                  disabled={isSubmittingLog}
                  style={{ fontSize: 12.5, padding: '7px 16px' }}
                >
                  <Icons.CheckCircle size={14} />
                  <span>{isSubmittingLog ? 'Saving...' : 'Save to Progress'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
