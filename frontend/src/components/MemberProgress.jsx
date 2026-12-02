import { useState, useEffect, useCallback, useMemo } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/useAuth';
import { validateWorkoutSetMetrics, FieldError } from '../utils/validation';
import './TrainerDashboard.css';

const Icons = {
  Activity: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  TrendingUp: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  ),
  Users: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Dumbbell: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1a2 2 0 0 0-2.83 0l-1.41 1.41a2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 0-2.83 0L7 22.5" />
      <path d="m3 3 1 1a2 2 0 0 0 2.83 0l1.41-1.41a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 0 2.83 0L17 1.5" />
    </svg>
  ),
  Award: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="7" />
      <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
    </svg>
  ),
  CheckCircle: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Search: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Plus: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Clock: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  Calendar: ({ size = 15, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Eye: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  FileText: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  ),
  X: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
};

function MemberProgressSkeleton({ isMember = false } = {}) {
  return (
    <div className="clean-reception-dashboard" style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
      {/* Top Header Action Row Skeleton */}
      <section className="clean-dash-header-row" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="trainer-skeleton-pulse" style={{ width: 220, height: 26, borderRadius: 6 }} />
          <div className="trainer-skeleton-pulse" style={{ width: 340, height: 14, borderRadius: 4 }} />
        </div>
        <div className="clean-dash-actions" style={{ gap: 10 }}>
          <div className="trainer-skeleton-pulse" style={{ width: 130, height: 36, borderRadius: 8 }} />
          <div className="trainer-skeleton-pulse" style={{ width: 140, height: 36, borderRadius: 8 }} />
        </div>
      </section>

      {/* Athlete Selector Strip Skeleton (Trainers only) */}
      {!isMember && (
        <div className="coach-tab-panel" style={{ padding: '16px 20px', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="trainer-skeleton-pulse" style={{ width: 90, height: 16, borderRadius: 4 }} />
              <div className="trainer-skeleton-pulse" style={{ width: 280, height: 38, borderRadius: 8 }} />
            </div>
            <div className="trainer-skeleton-pulse" style={{ width: 180, height: 18, borderRadius: 4 }} />
          </div>
        </div>
      )}

      {/* 4 Performance KPI Badges Skeleton */}
      <section className="clean-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: 16 }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="clean-kpi-card" style={{ gap: 10 }}>
            <div className="clean-kpi-top">
              <div className="trainer-skeleton-pulse" style={{ width: '55%', height: 14, borderRadius: 4 }} />
              <div className="trainer-skeleton-pulse" style={{ width: 32, height: 32, borderRadius: 8 }} />
            </div>
            <div className="trainer-skeleton-pulse" style={{ width: '45%', height: 28, borderRadius: 6, margin: '6px 0' }} />
            <div className="trainer-skeleton-pulse" style={{ width: '60%', height: 12, borderRadius: 4 }} />
          </div>
        ))}
      </section>

      {/* 2-Column Split: Log Form Card & Workout History Table Skeleton */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 18 }}>
        <div className="coach-tab-panel" style={{ padding: '20px' }}>
          <div className="trainer-skeleton-pulse" style={{ width: '45%', height: 20, borderRadius: 6, marginBottom: 16 }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="trainer-skeleton-pulse" style={{ width: '100%', height: 38, borderRadius: 8 }} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div className="trainer-skeleton-pulse" style={{ height: 38, borderRadius: 8 }} />
              <div className="trainer-skeleton-pulse" style={{ height: 38, borderRadius: 8 }} />
            </div>
            <div className="trainer-skeleton-pulse" style={{ width: '100%', height: 60, borderRadius: 8 }} />
            <div className="trainer-skeleton-pulse" style={{ width: '100%', height: 40, borderRadius: 8, marginTop: 6 }} />
          </div>
        </div>

        <div className="coach-tab-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div className="trainer-skeleton-pulse" style={{ width: '35%', height: 20, borderRadius: 6 }} />
            <div className="trainer-skeleton-pulse" style={{ width: 140, height: 30, borderRadius: 6 }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="trainer-skeleton-pulse" style={{ width: '100%', height: 36, borderRadius: 6 }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatWorkoutDate(dateStr) {
  if (!dateStr) return '—';
  const clean = String(dateStr).split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const d = parseInt(parts[2], 10);
    const dateObj = new Date(y, m, d);
    if (!isNaN(dateObj.getTime())) {
      return dateObj.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }
  const fallback = new Date(dateStr);
  return isNaN(fallback.getTime()) ? clean : fallback.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function MemberProgress({ initialMemberId = null, initialExerciseId = null, onNavigate }) {
  const { user, primaryRole, hasRole } = useAuth();
  const isMember = (primaryRole === 'member' || hasRole('member')) && !hasRole('admin') && !hasRole('owner') && !hasRole('trainer');

  // Dynamic Trainer Assignment State
  const [assignedTrainer, setAssignedTrainer] = useState(user?.assigned_trainer || null);
  const hasAssignedTrainer = isMember ? Boolean(assignedTrainer) : false;

  // State: Assigned athletes list
  const [assignedAthletes, setAssignedAthletes] = useState([]);
  const [selectedAthleteId, setSelectedAthleteId] = useState(initialMemberId || '');
  const [isLoadingAthletes, setIsLoadingAthletes] = useState(true);

  // State: Workout logs for selected athlete
  const [logs, setLogs] = useState([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedLog(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // State: Exercise Library list for dropdown
  const [exercises, setExercises] = useState([]);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  // Toast
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3500);
  };

  // State: Record Set form
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);
  const [additionalExercises, setAdditionalExercises] = useState([]);
  const [logForm, setLogForm] = useState({
    exercise_id: initialExerciseId || '',
    logged_date: new Date().toISOString().split('T')[0],
    set_number: 1,
    reps_completed: 10,
    weight_used: 50,
    weight_unit: 'kg',
    body_weight: '',
    body_height: '',
    rpe: 8,
    notes: '',
  });

  // 1. Load athletes (or self if member) and verify trainer assignment dynamically
  const loadAssignedAthletes = useCallback(async () => {
    setIsLoadingAthletes(true);
    if (isMember && user) {
      if (user?.assigned_trainer) {
        setAssignedTrainer(user.assigned_trainer);
      }
      try {
        const authRes = await apiClient.getAuthUser();
        if (authRes?.data?.user?.assigned_trainer) {
          setAssignedTrainer(authRes.data.user.assigned_trainer);
        }
      } catch (e) {
        console.warn('Could not refresh auth user for trainer info:', e);
      }

      const selfAthlete = {
        member_id: user.id,
        name: user.name,
        email: user.email,
        member_code: user.member_code || user.member_profile?.member_code || `MEM-${String(user.id).padStart(5, '0')}`,
        plan_name: user.subscription?.plan?.name || user.active_subscription?.plan?.name || 'Active Membership',
        days_remaining: user.subscription?.days_remaining ?? 'Active',
        current_weight: user.current_weight || user.member_profile?.current_weight || null,
        current_height: user.current_height || user.member_profile?.current_height || null,
      };
      setAssignedAthletes([selfAthlete]);
      setSelectedAthleteId(String(user.id));
      setIsLoadingAthletes(false);
      return;
    }

    try {
      const res = await apiClient.getTrainerDashboard();
      const athletes = Array.isArray(res?.data?.assigned_members) ? res.data.assigned_members : [];
      setAssignedAthletes(athletes);

      if (athletes.length > 0) {
        // If initialMemberId is provided and exists in assigned list, select it; otherwise default to first
        const found = initialMemberId ? athletes.find((a) => String(a.member_id) === String(initialMemberId)) : null;
        setSelectedAthleteId(found ? String(found.member_id) : String(athletes[0].member_id));
      }
    } catch (err) {
      console.error('Failed to load assigned athletes:', err);
      showToast('Could not load assigned athletes list', 'error');
    } finally {
      setIsLoadingAthletes(false);
    }
  }, [initialMemberId, isMember, user]);

  // 2. Load exercise library for dropdown
  const loadExercises = useCallback(async () => {
    try {
      const res = await apiClient.getExercises();
      const list = Array.isArray(res?.data) ? res.data : [];
      setExercises(list);
      if (list.length > 0 && !logForm.exercise_id) {
        setLogForm((prev) => ({ ...prev, exercise_id: initialExerciseId || list[0].id }));
      }
    } catch (err) {
      console.error('Failed to load exercises for progress tracker:', err);
    }
  }, [initialExerciseId, logForm.exercise_id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadAssignedAthletes();
      loadExercises();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAssignedAthletes, loadExercises]);

  // 3. Load workout logs whenever selected athlete changes
  const loadMemberLogs = useCallback(async (mId) => {
    if (!mId) {
      setLogs([]);
      return;
    }
    setIsLoadingLogs(true);
    try {
      const res = await apiClient.getWorkoutLogs({ member_id: mId });
      setLogs(Array.isArray(res?.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to load athlete workout logs:', err);
      showToast(err.message || 'Failed to load athlete logs', 'error');
      setLogs([]);
    } finally {
      setIsLoadingLogs(false);
    }
  }, []);

  useEffect(() => {
    if (selectedAthleteId) {
      const timer = setTimeout(() => {
        loadMemberLogs(selectedAthleteId);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [selectedAthleteId, loadMemberLogs]);

  // Selected athlete object
  const selectedAthlete = useMemo(() => {
    return assignedAthletes.find((a) => String(a.member_id) === String(selectedAthleteId)) || null;
  }, [assignedAthletes, selectedAthleteId]);

  // Pre-fill body metrics from athlete profile or latest log entry
  useEffect(() => {
    if (!selectedAthlete) return;
    const recentLogWithWeight = logs.find((l) => l.body_weight !== null && l.body_weight !== undefined);
    const recentLogWithHeight = logs.find((l) => l.body_height !== null && l.body_height !== undefined);

    const latestWeight = selectedAthlete.current_weight || selectedAthlete.member_profile?.current_weight || recentLogWithWeight?.body_weight || '';
    const latestHeight = selectedAthlete.current_height || selectedAthlete.member_profile?.current_height || recentLogWithHeight?.body_height || '';

    const timer = setTimeout(() => {
      setLogForm((prev) => ({
        ...prev,
        body_weight: latestWeight ? String(latestWeight) : prev.body_weight,
        body_height: latestHeight ? String(latestHeight) : prev.body_height,
      }));
    }, 0);
    return () => clearTimeout(timer);
  }, [selectedAthlete, logs]);

  // Athlete Progress KPI calculations
  const metrics = useMemo(() => {
    if (logs.length === 0) {
      return { totalSets: 0, maxWeight: 0, totalVolume: 0, avgRpe: 0, topExercise: '—' };
    }

    let maxWeight = 0;
    let totalVolume = 0;
    let rpeSum = 0;
    let rpeCount = 0;
    const exCountMap = {};

    logs.forEach((l) => {
      const weight = Number(l.weight_used) || 0;
      const reps = Number(l.reps_completed) || 0;
      if (weight > maxWeight) maxWeight = weight;
      totalVolume += weight * reps;

      if (l.rpe) {
        rpeSum += Number(l.rpe);
        rpeCount++;
      }

      const exName = l.exercise?.name || 'Exercise';
      exCountMap[exName] = (exCountMap[exName] || 0) + 1;
    });

    let topExercise = '—';
    let topCount = 0;
    Object.entries(exCountMap).forEach(([name, count]) => {
      if (count > topCount) {
        topCount = count;
        topExercise = name;
      }
    });

    return {
      totalSets: logs.length,
      maxWeight,
      totalVolume,
      avgRpe: rpeCount > 0 ? (rpeSum / rpeCount).toFixed(1) : '—',
      topExercise,
    };
  }, [logs]);

  // Live inline validation for main set form (never restricts typing; warns immediately on < 0 or invalid values)
  const primaryFieldErrors = useMemo(
    () => validateWorkoutSetMetrics(logForm),
    [logForm]
  );

  // Handle Log Set Submit
  const handleLogSetSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAthleteId || !logForm.exercise_id) return;

    const mainErrors = validateWorkoutSetMetrics(logForm);
    const firstMainError = Object.values(mainErrors)[0];
    if (firstMainError) {
      showToast(firstMainError, 'error');
      return;
    }

    for (let i = 0; i < additionalExercises.length; i++) {
      const ae = additionalExercises[i];
      if (!ae.exercise_id) {
        showToast(`Please select an exercise movement for Movement #${i + 2}`, 'error');
        return;
      }
      const aeErrors = validateWorkoutSetMetrics(ae);
      const firstAeError = Object.values(aeErrors)[0];
      if (firstAeError) {
        showToast(`Movement #${i + 2}: ${firstAeError}`, 'error');
        return;
      }
    }

    if (logForm.body_weight !== '' && logForm.body_weight !== null) {
      const bw = Number(logForm.body_weight);
      if (isNaN(bw) || bw < 0) {
        showToast('Body weight must not be less than 0', 'error');
        return;
      }
      if (bw < 20 || bw > 400) {
        showToast('Body weight must be between 20 kg and 400 kg', 'error');
        return;
      }
    }

    if (logForm.body_height !== '' && logForm.body_height !== null) {
      const bh = Number(logForm.body_height);
      if (isNaN(bh) || bh < 0) {
        showToast('Body height must not be less than 0', 'error');
        return;
      }
      if (bh < 50 || bh > 280) {
        showToast('Body height must be between 50 cm and 280 cm', 'error');
        return;
      }
    }

    setIsSubmittingLog(true);
    try {
      const payload = {
        member_id: Number(selectedAthleteId),
        exercise_id: Number(logForm.exercise_id),
        logged_date: logForm.logged_date || new Date().toISOString().split('T')[0],
        set_number: Number(logForm.set_number),
        reps_completed: Number(logForm.reps_completed),
        weight_used: Number(logForm.weight_used),
        weight_unit: logForm.weight_unit || 'kg',
        body_weight: logForm.body_weight !== '' && logForm.body_weight !== null ? Number(logForm.body_weight) : undefined,
        body_height: logForm.body_height !== '' && logForm.body_height !== null ? Number(logForm.body_height) : undefined,
        rpe: logForm.rpe !== '' && logForm.rpe !== null ? Number(logForm.rpe) : null,
        notes: logForm.notes || '',
      };

      if (additionalExercises.length > 0) {
        payload.exercises = [
          {
            exercise_id: Number(logForm.exercise_id),
            set_number: Number(logForm.set_number),
            reps_completed: Number(logForm.reps_completed),
            weight_used: Number(logForm.weight_used),
            weight_unit: logForm.weight_unit || 'kg',
            rpe: logForm.rpe !== '' && logForm.rpe !== null ? Number(logForm.rpe) : null,
            notes: logForm.notes || '',
          },
          ...additionalExercises.map((ae) => ({
            exercise_id: Number(ae.exercise_id),
            set_number: Number(ae.set_number),
            reps_completed: Number(ae.reps_completed),
            weight_used: Number(ae.weight_used),
            weight_unit: ae.weight_unit || 'kg',
            rpe: ae.rpe !== '' && ae.rpe !== null ? Number(ae.rpe) : null,
            notes: ae.notes || '',
          })),
        ];
      }

      const res = await apiClient.logWorkoutSet(payload);
      showToast(res?.message || ('Workout set recorded for ' + (selectedAthlete?.name || 'Athlete')));

      const newLogs = res?.created_logs || (res?.data ? [res.data] : []);
      if (newLogs.length > 0) {
        setLogs((prev) => [...newLogs, ...prev]);
      } else {
        loadMemberLogs(selectedAthleteId);
      }

      setAdditionalExercises([]);
      // Increment set number for next entry
      setLogForm((prev) => ({
        ...prev,
        set_number: Number(prev.set_number) + 1,
        notes: '',
      }));
    } catch (err) {
      console.error('Failed to log workout set:', err);
      showToast(err.message || 'Failed to record workout set', 'error');
    } finally {
      setIsSubmittingLog(false);
    }
  };

  // Filter logs by search query and date
  const filteredLogs = useMemo(() => {
    return logs.filter((l) => {
      // Date filter check
      if (dateFilter) {
        const logDate = l.logged_date ? String(l.logged_date).split('T')[0] : '';
        if (logDate !== dateFilter) {
          return false;
        }
      }

      // Exercise search check
      if (exerciseSearch.trim()) {
        const q = exerciseSearch.toLowerCase();
        const exName = (l.exercise?.name || '').toLowerCase();
        const notes = (l.notes || '').toLowerCase();
        const muscle = (l.exercise?.muscle_group || '').toLowerCase();
        if (!exName.includes(q) && !notes.includes(q) && !muscle.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [logs, dateFilter, exerciseSearch]);

  if (isLoadingAthletes) {
    return <MemberProgressSkeleton isMember={isMember} />;
  }

  return (
    <div className="clean-reception-dashboard" style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
      {/* Toast Alert */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            top: 20,
            right: 20,
            zIndex: 99999,
            background: toast.type === 'error' ? '#ef4444' : '#10b981',
            color: '#ffffff',
            padding: '10px 18px',
            borderRadius: 8,
            fontWeight: 700,
            fontSize: 13,
            boxShadow: '0 4px 14px rgba(0,0,0,0.18)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <span>✓ {toast.msg}</span>
        </div>
      )}

      {/* No Assigned Athletes Case */}
      {assignedAthletes.length === 0 ? (
        <div className="coach-empty-box" style={{ padding: '60px 20px', background: 'var(--gym-card-bg, #ffffff)' }}>
          <div className="coach-empty-icon" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6' }}>
            <Icons.Users size={32} />
          </div>
          <strong style={{ fontSize: 16, color: 'var(--gym-text-primary, #0f172a)' }}>
            No Assigned Athletes on Your Roster
          </strong>
          <p style={{ margin: '8px 0 14px', fontSize: 13, color: 'var(--gym-text-muted, #64748b)', maxWidth: 420 }}>
            You can only access progress records for members actively assigned to you. When reception staff or gym management assigns athletes to your coaching roster, their profiles, logs, and progression metrics will appear here automatically.
          </p>
        </div>
      ) : (
        <>
          {/* Athlete Selector Strip (Trainers / Admin only) */}
          {!isMember && (
            <div className="coach-tab-panel" style={{ padding: '16px 20px', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="coach-athlete-selector-label" style={{ fontSize: 13, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Active Athlete:
                  </span>
                  <select
                    className="filter-input-search"
                    style={{ minWidth: 260, height: 38, fontSize: 13, borderRadius: 8, fontWeight: 600 }}
                    value={selectedAthleteId}
                    onChange={(e) => setSelectedAthleteId(e.target.value)}
                  >
                    {assignedAthletes.map((a) => (
                      <option key={a.member_id} value={a.member_id}>
                        {a.name} ({a.member_code || `ID-${a.member_id}`}) · {a.plan_name || 'Standard Pass'}
                      </option>
                    ))}
                  </select>
                </div>

                {selectedAthlete && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>
                    <span>Plan: <strong style={{ color: '#ff7a00' }}>{selectedAthlete.plan_name}</strong></span>
                    <span>•</span>
                    <span>Days Left: <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>{selectedAthlete.days_remaining ?? 'Active'}</strong></span>
                  </div>
                )}

                {onNavigate && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onNavigate('exercises')}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
                    >
                      <Icons.Dumbbell size={14} />
                      <span>Exercise Library</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4 Performance KPI Badges for Selected Athlete */}
          <section className="clean-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', marginBottom: 16 }}>
            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Logged Sets</span>
                <div className="clean-kpi-icon" title="Sets Recorded" style={{ color: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)' }}>
                  <Icons.Activity size={16} />
                </div>
              </div>
              <div className="kpi-value">{metrics.totalSets}</div>
              <span className="kpi-trend trend-positive">Recorded working sets</span>
            </div>

            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Heaviest Lift (PR)</span>
                <div className="clean-kpi-icon" title="Peak Weight" style={{ color: '#ff7a00', background: 'rgba(255, 122, 0, 0.1)' }}>
                  <Icons.Award size={16} />
                </div>
              </div>
              <div className="kpi-value">{metrics.maxWeight} <span style={{ fontSize: 14 }}>kg</span></div>
              <span className="kpi-trend trend-positive">Max load logged</span>
            </div>

            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Total Volume Lifted</span>
                <div className="clean-kpi-icon" title="Tonnage" style={{ color: '#10b981', background: 'rgba(16, 185, 129, 0.1)' }}>
                  <Icons.TrendingUp size={16} />
                </div>
              </div>
              <div className="kpi-value">{metrics.totalVolume.toLocaleString()} <span style={{ fontSize: 14 }}>kg</span></div>
              <span className="kpi-trend trend-positive">Cumulative work capacity</span>
            </div>

            <div className="clean-kpi-card">
              <div className="clean-kpi-top">
                <span className="kpi-label">Avg Workout RPE</span>
                <div className="clean-kpi-icon" title="Effort Rating" style={{ color: '#a855f7', background: 'rgba(168, 85, 247, 0.1)' }}>
                  <Icons.Dumbbell size={16} />
                </div>
              </div>
              <div className="kpi-value">{metrics.avgRpe} <span style={{ fontSize: 14 }}>/ 10</span></div>
              <span className="kpi-trend trend-neutral">Perceived exertion rating</span>
            </div>
          </section>

          {/* Stacked Layout: Progression Form (Top) & Historical Progress Table (Below) */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Top Section: Record Workout Set OR Coach Supervised Notice */}
            {isMember && hasAssignedTrainer ? (
              <div className="coach-tab-panel" style={{ padding: '22px 24px', background: 'var(--gym-card-bg, #ffffff)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 46,
                      height: 46,
                      borderRadius: 12,
                      background: 'rgba(255, 122, 0, 0.12)',
                      border: '1px solid rgba(255, 122, 0, 0.3)',
                      color: '#ff7a00',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <Icons.Award size={22} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                          Personal Trainer Supervised Progress
                        </h4>
                        <span className="coach-tag" style={{ background: 'rgba(16, 185, 129, 0.12)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: 10.5, fontWeight: 700, padding: '2px 8px' }}>
                          Coach Assigned
                        </span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--gym-text-muted, #64748b)', maxWidth: 640, lineHeight: 1.5 }}>
                        Your workout sets and progressive overload milestones are recorded directly by your personal coach, <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>Coach {assignedTrainer.name}</strong>. Self-service recording is disabled to ensure certified performance records.
                      </p>
                    </div>
                  </div>

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    padding: '10px 16px',
                    borderRadius: 10,
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}>
                    {assignedTrainer.avatar ? (
                      <img src={assignedTrainer.avatar} alt={assignedTrainer.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ff7a00', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13 }}>
                        {assignedTrainer.name?.charAt(0)?.toUpperCase() || 'C'}
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>Coach {assignedTrainer.name}</div>
                      <div style={{ fontSize: 11, color: '#ff7a00', fontWeight: 600 }}>{assignedTrainer.specialization || 'Personal Trainer'}</div>
                      {assignedTrainer.email && (
                        <div style={{ fontSize: 10.5, color: 'var(--gym-text-muted, #64748b)' }}>{assignedTrainer.email}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="coach-tab-panel" style={{ padding: 20 }}>
                <div className="coach-panel-header" style={{ marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--gym-card-border, #e2e8f0)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(255, 122, 0, 0.1)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icons.Plus size={15} />
                    </div>
                    <div>
                      <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                        Record Set for {isMember ? 'My Workout' : (selectedAthlete?.name || 'Athlete')}
                      </h4>
                      <span style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)' }}>Log progressive overload milestones</span>
                    </div>
                  </div>
                </div>

                <form noValidate onSubmit={handleLogSetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {/* Athlete Current Body Measurements Strip */}
                  <div style={{
                    padding: '12px 16px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ fontSize: 16 }}>🧍</span>
                        <strong style={{ fontSize: 13, color: 'var(--gym-text-primary, #0f172a)' }}>
                          Athlete Current Body Measurements (Weight + Height)
                        </strong>
                      </div>
                      {(() => {
                        const w = parseFloat(logForm.body_weight);
                        const h = parseFloat(logForm.body_height);
                        if (!isNaN(w) && w > 0 && !isNaN(h) && h > 0) {
                          const bmi = (w / Math.pow(h / 100, 2)).toFixed(1);
                          const bmiCategory = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese';
                          const bmiColor = bmi < 18.5 ? '#f59e0b' : bmi < 25 ? '#10b981' : bmi < 30 ? '#ff7a00' : '#ef4444';
                          return (
                            <span className="coach-tag" style={{ background: `${bmiColor}18`, color: bmiColor, border: `1px solid ${bmiColor}33`, fontSize: 11, fontWeight: 700 }}>
                              Calculated BMI: {bmi} ({bmiCategory})
                            </span>
                          );
                        }
                        return (
                          <span style={{ fontSize: 11, color: 'var(--gym-text-muted, #94a3b8)' }}>
                            Enter body weight & height to auto-track BMI & progressive body stats
                          </span>
                        );
                      })()}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
                      <div>
                        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-primary, #0f172a)' }}>
                          Current Body Weight (kg)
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
                            ...(logForm.body_weight !== '' && Number(logForm.body_weight) < 0 ? { borderColor: '#ef4444' } : {}),
                          }}
                          placeholder="e.g. 72.5"
                          value={logForm.body_weight}
                          onChange={(e) => setLogForm({ ...logForm, body_weight: e.target.value })}
                        />
                        {logForm.body_weight !== '' && Number(logForm.body_weight) < 0 && (
                          <FieldError error="Body weight must not be less than 0." />
                        )}
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4, color: 'var(--gym-text-primary, #0f172a)' }}>
                          Current Body Height (cm)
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
                            ...(logForm.body_height !== '' && Number(logForm.body_height) < 0 ? { borderColor: '#ef4444' } : {}),
                          }}
                          placeholder="e.g. 178"
                          value={logForm.body_height}
                          onChange={(e) => setLogForm({ ...logForm, body_height: e.target.value })}
                        />
                        {logForm.body_height !== '' && Number(logForm.body_height) < 0 && (
                          <FieldError error="Body height must not be less than 0." />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Primary Movement */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Select Exercise Movement #1 *
                      </label>
                      <select
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={logForm.exercise_id}
                        onChange={(e) => {
                          const newExId = e.target.value;
                          const setsDoneToday = logs.filter(
                            (l) => String(l.exercise_id) === String(newExId) &&
                                   (l.logged_date ? String(l.logged_date).split('T')[0] : '') === (logForm.logged_date || new Date().toISOString().split('T')[0])
                          ).length;
                          setLogForm((prev) => ({
                            ...prev,
                            exercise_id: newExId,
                            set_number: setsDoneToday + 1,
                          }));
                        }}
                        required
                      >
                        <option value="">-- Choose Movement from Library --</option>
                        {exercises.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            {ex.name} ({ex.muscle_group} · {ex.category})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        <Icons.Calendar size={13} color="#ff7a00" />
                        <span>Workout Date *</span>
                      </label>
                      <input
                        type="date"
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={logForm.logged_date}
                        onChange={(e) => setLogForm({ ...logForm, logged_date: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Set #
                      </label>
                      <input
                        type="number"
                        step="1"
                        className="filter-input-search"
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          fontSize: 13,
                          ...(primaryFieldErrors.set_number ? { borderColor: '#ef4444' } : {}),
                        }}
                        value={logForm.set_number}
                        onChange={(e) => setLogForm({ ...logForm, set_number: e.target.value })}
                        placeholder="e.g. 1"
                      />
                      <FieldError error={primaryFieldErrors.set_number} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Reps *
                      </label>
                      <input
                        type="number"
                        step="1"
                        className="filter-input-search"
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          fontSize: 13,
                          ...(primaryFieldErrors.reps_completed ? { borderColor: '#ef4444' } : {}),
                        }}
                        value={logForm.reps_completed}
                        onChange={(e) => setLogForm({ ...logForm, reps_completed: e.target.value })}
                        placeholder="e.g. 10"
                      />
                      <FieldError error={primaryFieldErrors.reps_completed} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Working Weight (kg) *
                      </label>
                      <input
                        type="number"
                        step="any"
                        className="filter-input-search"
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          fontSize: 13,
                          ...(primaryFieldErrors.weight_used ? { borderColor: '#ef4444' } : {}),
                        }}
                        value={logForm.weight_used}
                        onChange={(e) => setLogForm({ ...logForm, weight_used: e.target.value })}
                        placeholder="e.g. 50"
                      />
                      <FieldError error={primaryFieldErrors.weight_used} />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        RPE Rating (1-10)
                      </label>
                      <input
                        type="number"
                        step="any"
                        className="filter-input-search"
                        style={{
                          width: '100%',
                          height: 38,
                          borderRadius: 8,
                          fontSize: 13,
                          ...(primaryFieldErrors.rpe ? { borderColor: '#ef4444' } : {}),
                        }}
                        value={logForm.rpe}
                        onChange={(e) => setLogForm({ ...logForm, rpe: e.target.value })}
                        placeholder="e.g. 8.5"
                      />
                      <FieldError error={primaryFieldErrors.rpe} />
                    </div>
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                      Coach Technique & Effort Notes
                    </label>
                    <textarea
                      rows={2}
                      className="filter-input-search"
                      style={{ width: '100%', borderRadius: 8, fontSize: 13, padding: 8 }}
                      value={logForm.notes}
                      onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                      placeholder="Tempo, bar speed, technical adjustments..."
                    />
                  </div>

                  {/* ── Additional Exercises List if recording multiple movements ── */}
                  {additionalExercises.map((ae, aIdx) => {
                    const aeErrors = validateWorkoutSetMetrics(ae);
                    return (
                    <div key={ae.uid || aIdx} style={{
                      padding: '14px 16px',
                      borderRadius: 10,
                      background: 'var(--gym-surface-subtle, #f8fafc)',
                      border: '1px solid var(--gym-border, #e2e8f0)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: 12.5, fontWeight: 700, color: '#ff7a00' }}>
                          Movement #{aIdx + 2} in this Workout Session
                        </span>
                        <button
                          type="button"
                          onClick={() => setAdditionalExercises((prev) => prev.filter((_, i) => i !== aIdx))}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ef4444',
                            cursor: 'pointer',
                            fontSize: 12,
                            fontWeight: 600,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <Icons.X size={13} />
                          <span>Remove</span>
                        </button>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
                        <div>
                          <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                            Select Exercise Movement *
                          </label>
                          <select
                            className="filter-input-search"
                            style={{ width: '100%', height: 36, borderRadius: 8, fontSize: 12.5 }}
                            value={ae.exercise_id}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAdditionalExercises((prev) => prev.map((item, i) => i === aIdx ? { ...item, exercise_id: val } : item));
                            }}
                            required
                          >
                            <option value="">-- Choose Movement --</option>
                            {exercises.map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {ex.name} ({ex.muscle_group})
                              </option>
                            ))}
                          </select>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Sets</label>
                            <input
                              type="number"
                              step="1"
                              className="filter-input-search"
                              style={{
                                width: '100%',
                                height: 36,
                                borderRadius: 8,
                                fontSize: 12.5,
                                ...(aeErrors.set_number ? { borderColor: '#ef4444' } : {}),
                              }}
                              value={ae.set_number}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAdditionalExercises((prev) => prev.map((item, i) => i === aIdx ? { ...item, set_number: val } : item));
                              }}
                            />
                            <FieldError error={aeErrors.set_number} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Reps</label>
                            <input
                              type="number"
                              step="1"
                              className="filter-input-search"
                              style={{
                                width: '100%',
                                height: 36,
                                borderRadius: 8,
                                fontSize: 12.5,
                                ...(aeErrors.reps_completed ? { borderColor: '#ef4444' } : {}),
                              }}
                              value={ae.reps_completed}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAdditionalExercises((prev) => prev.map((item, i) => i === aIdx ? { ...item, reps_completed: val } : item));
                              }}
                            />
                            <FieldError error={aeErrors.reps_completed} />
                          </div>
                          <div>
                            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Weight (kg)</label>
                            <input
                              type="number"
                              step="any"
                              className="filter-input-search"
                              style={{
                                width: '100%',
                                height: 36,
                                borderRadius: 8,
                                fontSize: 12.5,
                                ...(aeErrors.weight_used ? { borderColor: '#ef4444' } : {}),
                              }}
                              value={ae.weight_used}
                              onChange={(e) => {
                                const val = e.target.value;
                                setAdditionalExercises((prev) => prev.map((item, i) => i === aIdx ? { ...item, weight_used: val } : item));
                              }}
                            />
                            <FieldError error={aeErrors.weight_used} />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                  })}

                  {/* Add Another Movement Button */}
                  <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                    <button
                      type="button"
                      className="coach-btn-secondary"
                      onClick={() => {
                        const defaultEx = exercises.find((ex) => String(ex.id) !== String(logForm.exercise_id) && !additionalExercises.some((ae) => String(ae.exercise_id) === String(ex.id))) || exercises[0];
                        setAdditionalExercises((prev) => [
                          ...prev,
                          {
                            uid: 'ae_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
                            exercise_id: defaultEx?.id || '',
                            set_number: 1,
                            reps_completed: 10,
                            weight_used: 50,
                            weight_unit: 'kg',
                            rpe: 8,
                            notes: '',
                          },
                        ]);
                      }}
                      style={{ height: 32, fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
                    >
                      <Icons.Plus size={13} color="#ff7a00" />
                      <span>+ Add Another Exercise Movement (Record Multiple Exercises)</span>
                    </button>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                    <button
                      type="submit"
                      className="coach-btn-primary"
                      disabled={isSubmittingLog || !logForm.exercise_id}
                      style={{ height: 38, minWidth: 200, justifyContent: 'center' }}
                    >
                      <Icons.CheckCircle size={15} />
                      <span>
                        {isSubmittingLog
                          ? 'Recording Workout...'
                          : additionalExercises.length > 0
                          ? `Save ${1 + additionalExercises.length} Exercise Records`
                          : 'Save Workout Set'}
                      </span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Bottom Section: Historical Progress Log Table */}
            <div className="coach-tab-panel" style={{ padding: 20 }}>
              <div className="coach-panel-header" style={{ marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--gym-card-border, #e2e8f0)', flexWrap: 'wrap', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: 6, background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icons.TrendingUp size={15} />
                  </div>
                  <div>
                    <h4 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                      Performance History
                    </h4>
                    <span style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)' }}>
                      {isMember && hasAssignedTrainer
                        ? `${filteredLogs.length} verified sets recorded by Coach ${assignedTrainer?.name || 'Trainer'}`
                        : `${filteredLogs.length} sets logged for ${isMember ? 'your workouts' : (selectedAthlete?.name || 'Athlete')}`}
                      {dateFilter ? ` on ${formatWorkoutDate(dateFilter)}` : ''}
                    </span>
                  </div>
                </div>

                {/* Filter Controls: Date Presets + Date Picker + Lift Search */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {/* Quick Preset Buttons */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <button
                      type="button"
                      className={`btn btn-xs ${!dateFilter ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setDateFilter('')}
                      style={{
                        height: 30,
                        fontSize: 11.5,
                        fontWeight: 600,
                        padding: '0 10px',
                        borderRadius: 6,
                        ...(dateFilter ? {} : { background: '#ff7a00', color: '#fff', borderColor: '#ff7a00' }),
                      }}
                      title="Show entire performance history"
                    >
                      All Dates
                    </button>
                    <button
                      type="button"
                      className={`btn btn-xs ${dateFilter === new Date().toISOString().split('T')[0] ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setDateFilter(new Date().toISOString().split('T')[0])}
                      style={{
                        height: 30,
                        fontSize: 11.5,
                        fontWeight: 600,
                        padding: '0 10px',
                        borderRadius: 6,
                        ...(dateFilter === new Date().toISOString().split('T')[0] ? { background: '#ff7a00', color: '#fff', borderColor: '#ff7a00' } : {}),
                      }}
                      title="Filter lifts logged today"
                    >
                      Today
                    </button>
                  </div>

                  {/* Date Picker Input with clear action */}
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => setDateFilter(e.target.value)}
                      className="form-input"
                      style={{
                        height: 30,
                        fontSize: 11.5,
                        paddingLeft: 28,
                        paddingRight: dateFilter ? 24 : 8,
                        borderRadius: 6,
                        border: '1px solid var(--gym-border, #e2e8f0)',
                        background: 'var(--gym-surface, #ffffff)',
                        color: 'var(--gym-text-primary, #0f172a)',
                      }}
                      title="Filter lifts by specific date"
                    />
                    <span style={{ position: 'absolute', left: 8, pointerEvents: 'none', color: '#ff7a00', display: 'flex' }}>
                      <Icons.Calendar size={13} />
                    </span>
                    {dateFilter && (
                      <button
                        type="button"
                        onClick={() => setDateFilter('')}
                        style={{
                          position: 'absolute',
                          right: 6,
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 2,
                          color: 'var(--gym-text-muted, #94a3b8)',
                          display: 'flex',
                        }}
                        title="Clear date filter"
                      >
                        <Icons.X size={12} />
                      </button>
                    )}
                  </div>

                  {/* Filter Lifts Search */}
                  <div className="search-bar-wrapper" style={{ position: 'relative', width: 160 }}>
                    <input
                      type="text"
                      placeholder="Filter lifts..."
                      value={exerciseSearch}
                      onChange={(e) => setExerciseSearch(e.target.value)}
                      className="form-input search-input-field"
                      style={{ height: 30, fontSize: 11.5, paddingLeft: 28, paddingRight: exerciseSearch ? 22 : 8, borderRadius: 6 }}
                    />
                    <span style={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                      <Icons.Search size={12} />
                    </span>
                    {exerciseSearch && (
                      <button
                        type="button"
                        onClick={() => setExerciseSearch('')}
                        style={{
                          position: 'absolute',
                          right: 6,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'transparent',
                          border: 'none',
                          cursor: 'pointer',
                          padding: 2,
                          color: 'var(--gym-text-muted, #94a3b8)',
                          display: 'flex',
                        }}
                        title="Clear search"
                      >
                        <Icons.X size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {isLoadingLogs ? (
                <div style={{ padding: '16px 8px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} style={{ display: 'grid', gridTemplateColumns: '80px 1.5fr 60px 100px 50px 1fr', gap: 12, alignItems: 'center' }}>
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                      <div className="trainer-skeleton-pulse" style={{ height: 16, borderRadius: 4 }} />
                    </div>
                  ))}
                </div>
              ) : filteredLogs.length === 0 ? (
                <div className="coach-empty-box" style={{ padding: '36px 16px' }}>
                  <Icons.Activity size={24} color="#94a3b8" />
                  <strong style={{ fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)', marginTop: 6 }}>
                    {dateFilter || exerciseSearch
                      ? 'No Matching Sets Found'
                      : isMember && hasAssignedTrainer
                      ? 'No Coach-Recorded Sets Yet'
                      : 'No Working Sets Recorded Yet'}
                  </strong>
                  <p style={{ margin: 0, fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>
                    {dateFilter
                      ? `No sets logged for ${isMember ? 'your workout' : (selectedAthlete?.name || 'Athlete')} on ${formatWorkoutDate(dateFilter)}.`
                      : exerciseSearch
                      ? `No lifts matching "${exerciseSearch}".`
                      : isMember && hasAssignedTrainer
                      ? `Coach ${assignedTrainer?.name || 'your personal trainer'} has not recorded any workout sets for your account yet. Progress sets recorded during your personal training sessions will appear here.`
                      : `Use the form above to log your first exercise set for ${isMember ? 'your workout' : (selectedAthlete?.name || 'Athlete')}.`}
                  </p>
                  {(dateFilter || exerciseSearch) && (
                    <button
                      type="button"
                      className="coach-btn-secondary"
                      onClick={() => {
                        setDateFilter('');
                        setExerciseSearch('');
                      }}
                      style={{ height: 32, padding: '0 14px', fontSize: 12, marginTop: 10 }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <div style={{ maxHeight: 420, overflowY: 'auto' }}>
                  <table className="gym-table" style={{ fontSize: 12.5 }}>
                    <thead>
                      <tr>
                        <th>Date & Time</th>
                        <th>Exercise</th>
                        <th>Set</th>
                        <th>Reps × Weight</th>
                        <th>Body Stats</th>
                        <th>RPE</th>
                        <th style={{ textAlign: 'right', minWidth: 90 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredLogs.map((l) => (
                        <tr key={l.id}>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                              {formatWorkoutDate(l.logged_date)}
                            </div>
                            {l.created_at ? (
                              <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                                <Icons.Clock size={11} color="var(--gym-text-muted, #64748b)" />
                                <span>{new Date(l.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            ) : null}
                          </td>
                          <td>
                            <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>
                              {l.exercise?.name || 'Movement'}
                            </strong>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2, flexWrap: 'wrap' }}>
                              <span style={{ fontSize: 10.5, color: '#ff7a00', fontWeight: 600 }}>
                                {l.exercise?.muscle_group}
                              </span>
                              {l.trainer?.name && (
                                <span className="coach-tag" style={{ background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', border: '1px solid rgba(59, 130, 246, 0.25)', fontSize: 9.5, padding: '1px 5px', fontWeight: 600 }}>
                                  Coach {l.trainer.name}
                                </span>
                              )}
                            </div>
                          </td>
                          <td>
                            <span className="coach-tag" style={{ fontSize: 10.5, padding: '1px 6px' }}>
                              #{l.set_number}
                            </span>
                          </td>
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <strong style={{ color: '#10b981' }}>
                              {l.reps_completed} reps × {l.weight_used} kg
                            </strong>
                          </td>
                          <td>
                            {l.body_weight || l.body_height ? (
                              <span className="coach-tag" style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', border: '1px solid rgba(16, 185, 129, 0.25)', fontSize: 11, fontWeight: 600 }}>
                                🧍 {l.body_weight ? `${Number(l.body_weight)} kg` : ''}{l.body_weight && l.body_height ? ' · ' : ''}{l.body_height ? `${Number(l.body_height)} cm` : ''}
                              </span>
                            ) : (
                              <span style={{ color: 'var(--gym-text-muted, #94a3b8)', fontSize: 11 }}>—</span>
                            )}
                          </td>
                          <td>
                            {l.rpe ? (
                              <span className="coach-tag" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', border: '1px solid rgba(168, 85, 247, 0.25)', fontSize: 10.5 }}>
                                RPE {l.rpe}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-xs"
                              onClick={() => setSelectedLog(l)}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontWeight: 600,
                                fontSize: 11.5,
                              }}
                              title="View set details & coach notes"
                            >
                              <Icons.Eye size={12} />
                              <span>Details</span>
                              {l.notes && (
                                <span
                                  style={{
                                    width: 6,
                                    height: 6,
                                    borderRadius: '50%',
                                    background: '#ff7a00',
                                    display: 'inline-block',
                                    marginLeft: 2,
                                  }}
                                  title="Has coach notes"
                                />
                              )}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* ─── MODAL: Set Details & Coach Notes ───────────────────────── */}
      {selectedLog && (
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
            zIndex: 99999,
            padding: 16,
          }}
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="gym-modal-card"
            style={{
              width: '100%',
              maxWidth: 520,
              background: 'var(--gym-surface, #ffffff)',
              borderRadius: 16,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--gym-border, #e2e8f0)',
              overflow: 'hidden',
              animation: 'trainerHubFadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 24px',
                borderBottom: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface-subtle, #f8fafc)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: 10,
                    background: 'rgba(255, 122, 0, 0.12)',
                    color: '#ff7a00',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icons.Dumbbell size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    {selectedLog.exercise?.name || 'Workout Movement'}
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    Set #{selectedLog.set_number} · {selectedLog.trainer?.name ? `Recorded by Coach ${selectedLog.trainer.name}` : `Logged for ${selectedAthlete?.name || 'Athlete'}`}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  color: 'var(--gym-text-muted, #94a3b8)',
                  padding: 4,
                  display: 'flex',
                }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Quick Metrics Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gym-text-muted, #64748b)', letterSpacing: '0.04em', marginBottom: 4 }}>
                    Date & Time
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)' }}>
                    {formatWorkoutDate(selectedLog.logged_date)}
                  </div>
                  {selectedLog.created_at && (
                    <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                      {new Date(selectedLog.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>

                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gym-text-muted, #64748b)', letterSpacing: '0.04em', marginBottom: 4 }}>
                    Workload & Volume
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: '#10b981' }}>
                    {selectedLog.reps_completed} reps × {selectedLog.weight_used} kg
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    Tonnage: {(selectedLog.reps_completed * selectedLog.weight_used).toLocaleString()} kg
                  </div>
                </div>

                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gym-text-muted, #64748b)', letterSpacing: '0.04em', marginBottom: 4 }}>
                    Target Muscle & Category
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: '#ff7a00' }}>
                    {selectedLog.exercise?.muscle_group || 'General'}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {selectedLog.exercise?.category || 'Standard Gear'}
                  </div>
                </div>

                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gym-text-muted, #64748b)', letterSpacing: '0.04em', marginBottom: 4 }}>
                    Effort / RPE
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: '#a855f7' }}>
                    {selectedLog.rpe ? `RPE ${selectedLog.rpe} / 10` : 'Not Rated'}
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {Number(selectedLog.rpe) >= 9 ? 'Near Maximum Effort' : Number(selectedLog.rpe) >= 7 ? 'Moderate-Heavy Load' : 'Warm-up / Deload'}
                  </div>
                </div>

                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: 'var(--gym-surface-subtle, #f8fafc)',
                    border: '1px solid var(--gym-border, #e2e8f0)',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', color: 'var(--gym-text-muted, #64748b)', letterSpacing: '0.04em', marginBottom: 4 }}>
                    Athlete Body Metrics
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)' }}>
                    {selectedLog.body_weight ? `${Number(selectedLog.body_weight)} kg` : 'Weight not set'}
                    {selectedLog.body_weight && selectedLog.body_height ? ' · ' : ''}
                    {selectedLog.body_height ? `${Number(selectedLog.body_height)} cm` : ''}
                  </div>
                  <div style={{ fontSize: 11.5, color: '#10b981', marginTop: 2, fontWeight: 600 }}>
                    {selectedLog.body_weight && selectedLog.body_height
                      ? `BMI: ${(Number(selectedLog.body_weight) / Math.pow(Number(selectedLog.body_height) / 100, 2)).toFixed(1)} (${
                          (Number(selectedLog.body_weight) / Math.pow(Number(selectedLog.body_height) / 100, 2)) < 18.5
                            ? 'Underweight'
                            : (Number(selectedLog.body_weight) / Math.pow(Number(selectedLog.body_height) / 100, 2)) < 25
                            ? 'Normal weight'
                            : (Number(selectedLog.body_weight) / Math.pow(Number(selectedLog.body_height) / 100, 2)) < 30
                            ? 'Overweight'
                            : 'Obese'
                        })`
                      : 'Physical body stats'}
                  </div>
                </div>
              </div>

              {/* Coach Technique & Effort Notes Card */}
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: 12,
                  background: 'var(--gym-surface-subtle, #f8fafc)',
                  border: '1px solid var(--gym-border, #e2e8f0)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 8 }}>
                  <Icons.FileText size={16} color="#ff7a00" />
                  <h4 style={{ margin: 0, fontSize: 13.5, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Coach Technique & Effort Notes
                  </h4>
                </div>
                {selectedLog.notes ? (
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      lineHeight: 1.6,
                      color: 'var(--gym-text-secondary, #334155)',
                      whiteSpace: 'pre-line',
                    }}
                  >
                    {selectedLog.notes}
                  </p>
                ) : (
                  <p style={{ margin: 0, fontSize: 12.5, fontStyle: 'italic', color: 'var(--gym-text-muted, #94a3b8)' }}>
                    No specific coach technique notes recorded for this set.
                  </p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                padding: '14px 24px',
                borderTop: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface, #ffffff)',
              }}
            >
              <button
                type="button"
                className="coach-btn-secondary"
                onClick={() => setSelectedLog(null)}
                style={{ height: 36, padding: '0 20px', minWidth: 90 }}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
