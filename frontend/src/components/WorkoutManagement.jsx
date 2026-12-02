import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/useAuth';
import apiClient from '../services/api';
import { validateWorkoutSetMetrics, FieldError } from '../utils/validation';
import './WorkoutManagement.css';

const Icons = {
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
  Edit: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Trash: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  ),
  Calendar: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  CheckCircle: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  X: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  Send: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="22" y1="2" x2="11" y2="13" />
      <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
  ),
  Dumbbell: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1a2 2 0 0 0-2.83 0l-1.41 1.41a2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 0-2.83 0L7 22.5" />
      <path d="m3 3 1 1a2 2 0 0 0 2.83 0l1.41-1.41a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 0 2.83 0L17 1.5" />
    </svg>
  ),
  User: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  Activity: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  Layers: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  ),
  ArrowUp: ({ size = 12 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="19" x2="12" y2="5" />
      <polyline points="5 12 12 5 19 12" />
    </svg>
  ),
  ArrowDown: ({ size = 12 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  ),
};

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

// Block negative sign and invalid exponential letters in number inputs
const preventNegativeKey = (e) => {
  if (e.key === '-' || e.key === 'Minus' || e.key === 'e' || e.key === 'E' || e.key === '+') {
    e.preventDefault();
  }
};

const makeClientUid = () => 'ex_' + Math.random().toString(36).substring(2, 11);

export default function WorkoutManagement({ onNavigate }) {
  const { user, primaryRole, hasRole } = useAuth();
  const isTrainerOrAdmin = hasRole('owner') || hasRole('admin') || hasRole('trainer') || primaryRole === 'trainer';
  const isMember = (primaryRole === 'member' || hasRole('member')) && !isTrainerOrAdmin;

  // Trainer Assignment State for Members
  const [assignedTrainer, setAssignedTrainer] = useState(user?.assigned_trainer || null);

  // Data State
  const [plans, setPlans] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [assignedAthletes, setAssignedAthletes] = useState([]);
  const [libraryExercises, setLibraryExercises] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [search, setSearch] = useState('');
  const [filterTab, setFilterTab] = useState('all'); // 'all', 'published', 'draft', 'member_plans'

  // Modals & Forms State
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState(null);
  const [planToAssign, setPlanToAssign] = useState(null);
  const [loggingExercise, setLoggingExercise] = useState(null);

  // Day builder in Create/Edit Modal
  const [selectedDayInBuilder, setSelectedDayInBuilder] = useState(1);
  const [exerciseToAdd, setExerciseToAdd] = useState('');

  // Batch Exercise Picker Modal State
  const [isBatchPickerOpen, setIsBatchPickerOpen] = useState(false);
  const [batchSelectedIds, setBatchSelectedIds] = useState(new Set());
  const [batchMuscleFilter, setBatchMuscleFilter] = useState('All');
  const [batchSearchQuery, setBatchSearchQuery] = useState('');

  // Active Day in Member Portal View
  const [memberSelectedDay, setMemberSelectedDay] = useState(1);

  // Expanded schedule preview on cards
  const [expandedPlanId, setExpandedPlanId] = useState(null);

  // Forms
  const [planForm, setPlanForm] = useState({
    title: '',
    goal: 'Hypertrophy & Muscle Gain',
    difficulty_level: 'intermediate',
    duration_weeks: 8,
    days_per_week: 4,
    description: '',
    target_member_id: '',
    status: 'published',
    exercises: [], // Array of { uid, exercise_id, exercise_name, muscle_group, day_number, order_in_day, sets, reps_min, reps_max, rest_seconds, target_weight, notes }
  });

  const [assignForm, setAssignForm] = useState({
    member_id: '',
    start_date: new Date().toISOString().split('T')[0],
    custom_notes: '',
  });

  const [logForm, setLogForm] = useState({
    set_number: 1,
    reps_completed: 10,
    weight_used: 50,
    weight_unit: 'kg',
    rpe: 8,
    notes: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmittingAssign, setIsSubmittingAssign] = useState(false);
  const [isSubmittingLog, setIsSubmittingLog] = useState(false);

  // Load routine plans
  const loadPlans = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getWorkoutPlans();
      setPlans(res.data || []);
    } catch (err) {
      console.error('Failed to load workout plans:', err);
      setError(err.message || 'Failed to load workout routines.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load routine assignments
  const loadAssignments = useCallback(async () => {
    try {
      const res = await apiClient.getWorkoutAssignments();
      setAssignments(res.data || []);
    } catch (err) {
      console.error('Failed to load routine assignments:', err);
    }
  }, []);

  // Load athletes mentored by trainer
  const loadAthletes = useCallback(async () => {
    if (!isTrainerOrAdmin) return;
    try {
      const res = await apiClient.getTrainerDashboard();
      const athletes = Array.isArray(res?.data?.assigned_members) ? res.data.assigned_members : [];
      setAssignedAthletes(athletes);
      if (athletes.length > 0 && !assignForm.member_id) {
        setAssignForm((prev) => ({ ...prev, member_id: String(athletes[0].member_id) }));
      }
    } catch (err) {
      console.error('Failed to load athletes for routine assignment:', err);
    }
  }, [assignForm.member_id, isTrainerOrAdmin]);

  // Load Exercise Library for the Day-by-Day Organizer
  const loadExercises = useCallback(async () => {
    try {
      const res = await apiClient.getExercises();
      const exList = Array.isArray(res?.data) ? res.data : [];
      setLibraryExercises(exList);
    } catch (err) {
      console.error('Failed to load exercise library:', err);
    }
  }, []);

  // Dynamically refresh assigned trainer info for members
  useEffect(() => {
    if (!isMember) return;
    let active = true;
    apiClient.getAuthUser().then((res) => {
      if (active && res?.data?.user?.assigned_trainer) {
        setAssignedTrainer(res.data.user.assigned_trainer);
      }
    }).catch((e) => {
      console.warn('Could not refresh auth user for trainer info:', e);
    });
    return () => {
      active = false;
    };
  }, [isMember]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadPlans();
      loadAssignments();
      loadAthletes();
      loadExercises();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadPlans, loadAssignments, loadAthletes, loadExercises]);

  // Self-guided member adopts a featured gym split
  const handleAdoptTemplate = async (templatePlan) => {
    try {
      setIsLoading(true);
      const res = await apiClient.storeAssignment({
        workout_plan_id: templatePlan.id,
        start_date: new Date().toISOString().split('T')[0],
        custom_notes: 'Self-guided routine selected by athlete',
      });
      setSuccessMessage(res.message || `Activated "${templatePlan.title}" as your workout routine!`);
      loadPlans();
      loadAssignments();
    } catch (err) {
      setError(err.message || 'Failed to activate workout routine.');
    } finally {
      setIsLoading(false);
    }
  };

  // Open Create Plan Modal
  const handleOpenCreateModal = () => {
    setEditingPlanId(null);
    setSelectedDayInBuilder(1);
    setExerciseToAdd('');
    setPlanForm({
      title: isMember ? 'My Custom Training Routine' : '',
      goal: 'Hypertrophy & Muscle Gain',
      difficulty_level: 'intermediate',
      duration_weeks: 8,
      days_per_week: 4,
      description: isMember ? 'Personal self-guided workout split' : '',
      target_member_id: isMember && user?.id ? String(user.id) : '',
      status: 'published',
      exercises: [],
    });
    setIsPlanModalOpen(true);
  };

  // Open Edit Plan Modal
  const handleOpenEditModal = (p) => {
    setEditingPlanId(p.id);
    setSelectedDayInBuilder(1);
    setExerciseToAdd('');

    // Map existing exercises from plan_exercises or exercises relation
    const rawExercises = p.plan_exercises || p.planExercises || [];
    const mapped = rawExercises.map((pe, idx) => ({
      uid: makeClientUid() + '_' + idx,
      exercise_id: pe.exercise_id,
      exercise_name: pe.exercise?.name || 'Exercise',
      muscle_group: pe.exercise?.muscle_group || 'General',
      equipment_needed: pe.exercise?.equipment_needed || 'None',
      day_number: pe.day_number || 1,
      order_in_day: pe.order_in_day || (idx + 1),
      sets: pe.sets || 3,
      reps_min: pe.reps_min || 8,
      reps_max: pe.reps_max || 12,
      rest_seconds: pe.rest_seconds || 60,
      target_weight: pe.target_weight || '',
      notes: pe.notes || '',
    }));

    setPlanForm({
      title: p.title || '',
      goal: p.goal || 'Hypertrophy & Muscle Gain',
      difficulty_level: p.difficulty_level || 'intermediate',
      duration_weeks: p.duration_weeks || 8,
      days_per_week: p.days_per_week || 4,
      description: p.description || '',
      target_member_id: p.target_member_id ? String(p.target_member_id) : '',
      status: p.status || 'published',
      exercises: mapped,
    });
    setIsPlanModalOpen(true);
  };

  // Add a single exercise to the active day
  const handleAddSingleExerciseToDay = (exIdToUse) => {
    const id = exIdToUse || exerciseToAdd;
    if (!id) return;
    const exObj = libraryExercises.find((ex) => String(ex.id) === String(id));
    if (!exObj) return;

    const currentDayExercises = planForm.exercises.filter(
      (e) => Number(e.day_number) === Number(selectedDayInBuilder)
    );
    const newEntry = {
      uid: makeClientUid(),
      exercise_id: Number(exObj.id),
      exercise_name: exObj.name,
      muscle_group: exObj.muscle_group,
      equipment_needed: exObj.equipment_needed,
      day_number: Number(selectedDayInBuilder),
      order_in_day: currentDayExercises.length + 1,
      sets: 3,
      reps_min: 8,
      reps_max: 12,
      rest_seconds: 60,
      target_weight: '',
      notes: '',
    };

    setPlanForm((prev) => ({
      ...prev,
      exercises: [...prev.exercises, newEntry],
    }));

    setExerciseToAdd('');
  };

  // Open Batch Exercise Picker
  const handleOpenBatchPicker = (dayNum = selectedDayInBuilder) => {
    setSelectedDayInBuilder(dayNum);
    setBatchSelectedIds(new Set());
    setBatchMuscleFilter('All');
    setBatchSearchQuery('');
    setIsBatchPickerOpen(true);
  };

  // Toggle selection in Batch Picker
  const handleToggleBatchSelection = (exerciseId) => {
    const id = Number(exerciseId);
    setBatchSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  // Confirm adding multiple selected exercises to the active day
  const handleConfirmBatchAdd = () => {
    if (batchSelectedIds.size === 0) {
      setIsBatchPickerOpen(false);
      return;
    }

    const currentDayExercises = planForm.exercises.filter(
      (e) => Number(e.day_number) === Number(selectedDayInBuilder)
    );
    let startOrder = currentDayExercises.length + 1;

    const newEntries = [];
    libraryExercises.forEach((ex) => {
      if (batchSelectedIds.has(Number(ex.id))) {
        newEntries.push({
          uid: makeClientUid(),
          exercise_id: Number(ex.id),
          exercise_name: ex.name,
          muscle_group: ex.muscle_group,
          equipment_needed: ex.equipment_needed,
          day_number: Number(selectedDayInBuilder),
          order_in_day: startOrder++,
          sets: 3,
          reps_min: 8,
          reps_max: 12,
          rest_seconds: 60,
          target_weight: '',
          notes: '',
        });
      }
    });

    setPlanForm((prev) => ({
      ...prev,
      exercises: [...prev.exercises, ...newEntries],
    }));

    setIsBatchPickerOpen(false);
    setBatchSelectedIds(new Set());
  };

  // Quick Preset Routine Load (e.g. 4 exercises for Chest/Push, Back/Pull, or Legs)
  const handleQuickLoadPreset = (category) => {
    let matchedExercises = [];
    if (category === 'push') {
      matchedExercises = libraryExercises.filter((e) => {
        const mg = (e.muscle_group || '').toLowerCase();
        return mg.includes('chest') || mg.includes('shoulder') || mg.includes('tricep');
      }).slice(0, 4);
    } else if (category === 'pull') {
      matchedExercises = libraryExercises.filter((e) => {
        const mg = (e.muscle_group || '').toLowerCase();
        return mg.includes('back') || mg.includes('bicep') || mg.includes('lats');
      }).slice(0, 4);
    } else if (category === 'legs') {
      matchedExercises = libraryExercises.filter((e) => {
        const mg = (e.muscle_group || '').toLowerCase();
        return mg.includes('leg') || mg.includes('quad') || mg.includes('glute') || mg.includes('calv') || mg.includes('core');
      }).slice(0, 4);
    }

    if (matchedExercises.length === 0) {
      matchedExercises = libraryExercises.slice(0, 4);
    }

    const currentDayExercises = planForm.exercises.filter((e) => e.day_number === selectedDayInBuilder);
    let startOrder = currentDayExercises.length + 1;

    const newEntries = matchedExercises.map((ex) => ({
      uid: makeClientUid(),
      exercise_id: ex.id,
      exercise_name: ex.name,
      muscle_group: ex.muscle_group,
      equipment_needed: ex.equipment_needed,
      day_number: selectedDayInBuilder,
      order_in_day: startOrder++,
      sets: 3,
      reps_min: 8,
      reps_max: 12,
      rest_seconds: 60,
      target_weight: '',
      notes: '',
    }));

    setPlanForm((prev) => ({
      ...prev,
      exercises: [...prev.exercises, ...newEntries],
    }));
  };

  // Remove Exercise from Plan Builder by unique ID
  const handleRemoveExercise = (uidToRemove) => {
    setPlanForm((prev) => ({
      ...prev,
      exercises: prev.exercises.filter((ex) => ex.uid !== uidToRemove),
    }));
  };

  // Move exercise Up or Down within Day sequence
  const handleMoveExercise = (uid, direction) => {
    const dayExercises = planForm.exercises.filter((e) => e.day_number === selectedDayInBuilder);
    const currIndex = dayExercises.findIndex((e) => e.uid === uid);
    if (currIndex === -1) return;

    if (direction === 'up' && currIndex === 0) return;
    if (direction === 'down' && currIndex === dayExercises.length - 1) return;

    const targetIndex = direction === 'up' ? currIndex - 1 : currIndex + 1;
    const reorderedDay = [...dayExercises];
    const temp = reorderedDay[currIndex];
    reorderedDay[currIndex] = reorderedDay[targetIndex];
    reorderedDay[targetIndex] = temp;

    // Re-assign order_in_day
    reorderedDay.forEach((e, i) => {
      e.order_in_day = i + 1;
    });

    // Merge back into full exercises array
    const otherDays = planForm.exercises.filter((e) => e.day_number !== selectedDayInBuilder);
    setPlanForm((prev) => ({
      ...prev,
      exercises: [...otherDays, ...reorderedDay],
    }));
  };

  // Update specific field on an exercise inside Plan Builder by unique ID
  const handleUpdateExerciseField = (uid, field, value) => {
    setPlanForm((prev) => ({
      ...prev,
      exercises: prev.exercises.map((ex) => (ex.uid === uid ? { ...ex, [field]: value } : ex)),
    }));
  };

  // Save Plan (either as Draft or Published)
  const handleSavePlan = async (intendedStatus) => {
    if (!planForm.title.trim()) {
      setError('Please provide a title for the workout routine in Step 1.');
      const titleInput = document.getElementById('plan-title-input');
      if (titleInput) {
        titleInput.focus();
        titleInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (Number(planForm.duration_weeks) < 1) {
      setError('Program duration must be at least 1 week.');
      return;
    }

    if (Number(planForm.days_per_week) < 1 || Number(planForm.days_per_week) > 7) {
      setError('Days per week must be between 1 and 7.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      title: planForm.title.trim(),
      goal: planForm.goal,
      difficulty_level: planForm.difficulty_level,
      duration_weeks: Number(planForm.duration_weeks),
      days_per_week: Number(planForm.days_per_week),
      description: planForm.description || '',
      status: isMember ? 'published' : intendedStatus,
      target_member_id: isMember && user?.id ? Number(user.id) : (planForm.target_member_id ? Number(planForm.target_member_id) : null),
      exercises: planForm.exercises.map((ex, idx) => ({
        exercise_id: Number(ex.exercise_id),
        day_number: Number(ex.day_number) || 1,
        order_in_day: Number(ex.order_in_day) || (idx + 1),
        sets: Number(ex.sets) || 3,
        reps_min: Number(ex.reps_min) || 8,
        reps_max: Number(ex.reps_max) || 12,
        rest_seconds: Number(ex.rest_seconds) >= 0 ? Number(ex.rest_seconds) : 60,
        target_weight: ex.target_weight !== '' && !isNaN(Number(ex.target_weight)) ? Number(ex.target_weight) : null,
        notes: ex.notes || null,
      })),
    };

    try {
      if (editingPlanId) {
        const res = await apiClient.updateWorkoutPlan(editingPlanId, payload);
        setSuccessMessage(res.message || 'Workout plan updated successfully.');
      } else {
        const res = await apiClient.createWorkoutPlan(payload);
        setSuccessMessage(res.message || (intendedStatus === 'draft' ? 'Routine draft saved successfully.' : 'Workout routine published successfully!'));
      }
      setIsPlanModalOpen(false);
      loadPlans();
      loadAssignments();
    } catch (err) {
      setError(err.message || 'Failed to save workout plan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Quick Publish for a draft plan
  const handleQuickPublishDraft = async (plan) => {
    try {
      const res = await apiClient.updateWorkoutPlan(plan.id, { status: 'published' });
      setSuccessMessage(res.message || `Routine "${plan.title}" published!`);
      loadPlans();
    } catch (err) {
      setError(err.message || 'Failed to publish draft routine.');
    }
  };

  // Delete Plan
  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Are you sure you want to delete the workout routine "${plan.title}"?`)) {
      return;
    }
    try {
      const res = await apiClient.deleteWorkoutPlan(plan.id);
      setSuccessMessage(res.message || 'Routine deleted successfully.');
      loadPlans();
    } catch (err) {
      setError(err.message || 'Failed to delete workout routine.');
    }
  };

  // Lookup map of active workout program assignments by member_id (single active program rule)
  const activeAssignmentByMemberId = useMemo(() => {
    const map = {};
    assignments.forEach((a) => {
      if (a.status === 'active' && a.member_id) {
        map[String(a.member_id)] = a;
      }
    });
    return map;
  }, [assignments]);

  // Open Assign Modal
  const handleOpenAssignModal = (plan) => {
    setPlanToAssign(plan);
    const firstAvailable = assignedAthletes.find((a) => !activeAssignmentByMemberId[String(a.member_id)]);
    setAssignForm({
      member_id: firstAvailable ? String(firstAvailable.member_id) : '',
      start_date: new Date().toISOString().split('T')[0],
      custom_notes: plan.description || '',
    });
  };

  // Submit Assign Routine to Member
  const handleSubmitAssign = async (e) => {
    e.preventDefault();
    if (!planToAssign || !assignForm.member_id) {
      setError('Please choose an available athlete without an active workout program.');
      return;
    }

    const existingActive = activeAssignmentByMemberId[String(assignForm.member_id)];
    if (existingActive) {
      const athleteName = assignedAthletes.find((a) => String(a.member_id) === String(assignForm.member_id))?.name || 'This member';
      setError(`${athleteName} is already assigned to "${existingActive.plan?.title || 'an active program'}". A member cannot be assigned another workout program while one is active.`);
      return;
    }

    setIsSubmittingAssign(true);
    setError(null);
    try {
      await apiClient.assignWorkoutPlan({
        workout_plan_id: planToAssign.id,
        member_id: Number(assignForm.member_id),
        start_date: assignForm.start_date,
        custom_notes: assignForm.custom_notes || '',
      });

      const memberName = assignedAthletes.find((a) => String(a.member_id) === String(assignForm.member_id))?.name || 'Athlete';
      setSuccessMessage(`Workout routine "${planToAssign.title}" successfully assigned to ${memberName}! A notification has been delivered to their portal.`);
      setPlanToAssign(null);
      loadAssignments();
    } catch (err) {
      setError(err.message || 'Failed to assign routine to athlete.');
    } finally {
      setIsSubmittingAssign(false);
    }
  };

  // Mark an active workout assignment as completed so another program can be assigned later
  const handleCompleteAssignment = async (assignment) => {
    if (!assignment?.id) return;
    try {
      const res = await apiClient.completeWorkoutAssignment(assignment.id);
      setSuccessMessage(res.message || 'Workout program marked as completed.');
      loadAssignments();
    } catch (err) {
      setError(err.message || 'Failed to complete workout assignment.');
    }
  };

  // Open Log Completed Set Modal (reused from Member Progress)
  const handleOpenLogModal = (exercise, dayNum = 1) => {
    setLoggingExercise({
      ...exercise,
      day_number: dayNum,
    });
    setLogForm({
      set_number: 1,
      reps_completed: exercise.reps_min || 10,
      weight_used: exercise.target_weight || 50,
      weight_unit: 'kg',
      body_weight: user?.current_weight || user?.member_profile?.current_weight || '',
      body_height: user?.current_height || user?.member_profile?.current_height || '',
      rpe: 8,
      notes: '',
    });
  };

  const logModalErrors = useMemo(
    () => validateWorkoutSetMetrics(logForm),
    [logForm]
  );

  // Submit Log Set directly connecting to Member Progress
  const handleSubmitLogSet = async (e) => {
    e.preventDefault();
    if (!loggingExercise) return;

    const firstError = Object.values(logModalErrors)[0];
    if (firstError) {
      setError(firstError);
      return;
    }

    if (logForm.body_weight !== '' && logForm.body_weight !== null && logForm.body_weight !== undefined) {
      const bw = Number(logForm.body_weight);
      if (isNaN(bw) || bw < 0) {
        setError('Body weight must not be less than 0.');
        return;
      }
      if (bw < 20 || bw > 400) {
        setError('Body weight must be between 20 kg and 400 kg.');
        return;
      }
    }

    if (logForm.body_height !== '' && logForm.body_height !== null && logForm.body_height !== undefined) {
      const bh = Number(logForm.body_height);
      if (isNaN(bh) || bh < 0) {
        setError('Body height must not be less than 0.');
        return;
      }
      if (bh < 50 || bh > 280) {
        setError('Body height must be between 50 cm and 280 cm.');
        return;
      }
    }

    setIsSubmittingLog(true);
    setError(null);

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

    try {
      await apiClient.logWorkoutSet(payload);
      setSuccessMessage(`Recorded set for "${payload.exercise_name}" (${payload.weight_used} ${payload.weight_unit} × ${payload.reps_completed} reps). Logged to Member Progress history.`);
      setLoggingExercise(null);
    } catch (err) {
      setError(err.message || 'Failed to record workout set.');
    } finally {
      setIsSubmittingLog(false);
    }
  };

  // Filtered plans based on search & tab
  const filteredPlans = useMemo(() => {
    let list = plans;

    // Filter tab
    if (filterTab === 'published') {
      list = list.filter((p) => p.status === 'published');
    } else if (filterTab === 'draft') {
      list = list.filter((p) => p.status === 'draft');
    } else if (filterTab === 'member_plans') {
      list = list.filter((p) => Boolean(p.target_member_id));
    }

    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((p) => {
      const title = (p.title || '').toLowerCase();
      const goal = (p.goal || '').toLowerCase();
      const desc = (p.description || '').toLowerCase();
      const memberName = (p.target_member?.name || '').toLowerCase();
      return title.includes(q) || goal.includes(q) || desc.includes(q) || memberName.includes(q);
    });
  }, [plans, search, filterTab]);

  // Active workout assigned to the logged-in member
  const memberActiveAssignment = useMemo(() => {
    if (!isMember) return null;
    return assignments.find((a) => String(a.member_id) === String(user?.id) && a.status === 'active') || null;
  }, [assignments, isMember, user?.id]);

  // Dynamic check: whether member has an assigned trainer
  const hasAssignedTrainer = useMemo(() => {
    return Boolean(
      assignedTrainer?.id ||
      assignedTrainer?.name ||
      memberActiveAssignment?.trainer?.id ||
      memberActiveAssignment?.trainer?.name
    );
  }, [assignedTrainer, memberActiveAssignment]);

  // Detailed plan for the member's active assignment or self-planned routine
  const memberActivePlan = useMemo(() => {
    if (memberActiveAssignment) {
      const found = plans.find((p) => p.id === memberActiveAssignment.workout_plan_id) || memberActiveAssignment.plan || null;
      if (found) return found;
    }
    // If self-guided member without an active assignment record yet, look for their own created plan
    if (!hasAssignedTrainer) {
      return plans.find((p) => String(p.target_member_id) === String(user?.id) || String(p.created_by) === String(user?.id)) || null;
    }
    return null;
  }, [memberActiveAssignment, plans, hasAssignedTrainer, user?.id]);

  // Exercises organized by day for member view
  const memberExercisesForSelectedDay = useMemo(() => {
    if (!memberActivePlan) return [];
    const raw = memberActivePlan.plan_exercises || memberActivePlan.planExercises || [];
    return raw.filter((pe) => (pe.day_number || 1) === memberSelectedDay);
  }, [memberActivePlan, memberSelectedDay]);

  // Exercises filtered in Batch Picker
  const filteredBatchExercises = useMemo(() => {
    let list = libraryExercises;
    if (batchMuscleFilter !== 'All') {
      list = list.filter((e) => (e.muscle_group || '').toLowerCase() === batchMuscleFilter.toLowerCase());
    }
    if (batchSearchQuery.trim()) {
      const q = batchSearchQuery.toLowerCase();
      list = list.filter((e) => (e.name || '').toLowerCase().includes(q) || (e.equipment_needed || '').toLowerCase().includes(q));
    }
    return list;
  }, [libraryExercises, batchMuscleFilter, batchSearchQuery]);

  // Distinct muscle groups available in library
  const availableMuscleGroups = useMemo(() => {
    const groups = new Set(libraryExercises.map((e) => e.muscle_group).filter(Boolean));
    return ['All', ...Array.from(groups)];
  }, [libraryExercises]);

  // Grouped library exercises for structured single-add dropdown
  const groupedLibraryExercises = useMemo(() => {
    const grouped = {};
    libraryExercises.forEach((ex) => {
      const group = ex.muscle_group || 'General';
      if (!grouped[group]) grouped[group] = [];
      grouped[group].push(ex);
    });
    return grouped;
  }, [libraryExercises]);

  // Active Day exercises in builder
  const activeDayExercises = useMemo(() => {
    return planForm.exercises.filter((ex) => ex.day_number === selectedDayInBuilder);
  }, [planForm.exercises, selectedDayInBuilder]);

  return (
    <div className="workout-container">
      {/* ─── Top Header Row ─────────────────────────────────────────── */}
      <div className="workout-header-row">
        <div>
          <h2 className="workout-title">
            {isMember ? (hasAssignedTrainer ? 'My Workout Routine' : 'My Workout Plan') : 'Workout Routine Programs'}
          </h2>
          <p className="workout-subtitle">
            {isMember
              ? (hasAssignedTrainer
                  ? `Personalized workout program assigned and maintained by Coach ${assignedTrainer?.name || memberActiveAssignment?.trainer?.name || 'your trainer'}.`
                  : 'Design and customize your own workout routine, periodize your training splits, and log your progress.')
              : 'Design structured training splits, periodization programs, and assign routines to members'}
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          {isTrainerOrAdmin && (
            <div className="search-bar-wrapper" style={{ position: 'relative', width: 220 }}>
              <input
                type="text"
                placeholder="Search routines or athletes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="form-input search-input-field"
                style={{ height: 38, fontSize: 13, paddingLeft: 34, borderRadius: 8 }}
              />
              <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                <Icons.Search size={14} />
              </span>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--gym-text-muted, #94a3b8)' }}
                >
                  <Icons.X size={13} />
                </button>
              )}
            </div>
          )}

          {(!isMember || !hasAssignedTrainer) && (
            <button
              type="button"
              className="coach-btn-primary"
              onClick={handleOpenCreateModal}
              style={{ height: 38, padding: '0 18px', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
              title={isMember ? 'Plan and schedule your workout routine' : 'Design new workout routine program'}
            >
              <Icons.Plus size={15} />
              <span>{isMember ? 'Plan My Workout' : 'Create Workout Plan'}</span>
            </button>
          )}

          {isMember && onNavigate && (
            <button
              type="button"
              className="coach-btn-secondary"
              onClick={() => onNavigate('progress')}
              style={{ height: 38, padding: '0 16px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
              title="View your workout progression records"
            >
              <Icons.Activity size={15} />
              <span>View Progress History</span>
            </button>
          )}
        </div>
      </div>

      {/* Notifications / Feedback */}
      {successMessage && (
        <div className="alert alert-success" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icons.CheckCircle size={16} color="#10b981" />
            <span>{successMessage}</span>
          </div>
          <button type="button" className="close-btn" onClick={() => setSuccessMessage(null)}>×</button>
        </div>
      )}

      {error && (
        <div className="alert alert-danger" style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span>⚠️ {error}</span>
          <button type="button" className="close-btn" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MEMBER PORTAL VIEW (For Athletes) ────────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {isMember ? (
        <div>
          {isLoading ? (
            <div style={{ animation: 'trainerHubFadeIn 0.2s ease-out' }}>
              {/* Program Hero Banner Skeleton */}
              <div className="member-program-banner" style={{ minHeight: 180, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <div className="skeleton-pulse" style={{ width: 120, height: 24, borderRadius: 6 }} />
                  <div className="skeleton-pulse" style={{ width: 90, height: 24, borderRadius: 6 }} />
                  <div className="skeleton-pulse" style={{ width: 110, height: 24, borderRadius: 6 }} />
                </div>
                <div className="skeleton-pulse" style={{ width: 260, height: 28, borderRadius: 6, margin: '4px 0' }} />
                <div className="skeleton-pulse" style={{ width: '65%', height: 16, borderRadius: 4 }} />
                <div className="skeleton-pulse" style={{ width: 320, height: 16, borderRadius: 4, marginTop: 6 }} />
              </div>

              {/* Day Selector Skeleton */}
              <div style={{ display: 'flex', gap: 10, margin: '20px 0' }}>
                {[1, 2, 3, 4].map((d) => (
                  <div key={d} className="skeleton-pulse" style={{ width: 95, height: 34, borderRadius: 20 }} />
                ))}
              </div>

              {/* Exercise Movements Skeleton */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[1, 2, 3].map((i) => (
                  <div key={i} className="member-day-schedule-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '50%' }}>
                      <div className="skeleton-pulse" style={{ width: '60%', height: 18, borderRadius: 4 }} />
                      <div className="skeleton-pulse" style={{ width: '40%', height: 13, borderRadius: 4 }} />
                    </div>
                    <div className="skeleton-pulse" style={{ width: 130, height: 32, borderRadius: 8 }} />
                  </div>
                ))}
              </div>
            </div>
          ) : memberActivePlan ? (
            <div>
              {/* Program Hero Banner */}
              <div className="member-program-banner">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <span className="goal-badge">🎯 {memberActivePlan.goal}</span>
                      <span className={`difficulty-badge difficulty-${memberActivePlan.difficulty_level}`}>
                        {memberActivePlan.difficulty_level}
                      </span>
                      <span className="status-badge status-published">
                        <Icons.CheckCircle size={12} color="#10b981" />
                        {hasAssignedTrainer ? 'Coach-Assigned Program' : 'Self-Guided Program'}
                      </span>
                    </div>
                    <h3 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 800, color: 'var(--gym-text-primary, #0f172a)' }}>
                      {memberActivePlan.title}
                    </h3>
                    <p style={{ margin: '0 0 12px', fontSize: 13, color: 'var(--gym-text-muted, #64748b)', maxWidth: 680, lineHeight: 1.5 }}>
                      {memberActivePlan.description || (hasAssignedTrainer
                        ? 'Custom tailored workout program designed by your coach for strength and progressive overload.'
                        : 'Your self-planned workout routine designed for your personal fitness goals.')}
                    </p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 12.5, color: 'var(--gym-text-secondary, #475569)', flexWrap: 'wrap' }}>
                      {hasAssignedTrainer ? (
                        <span><strong>Coach:</strong> Coach {memberActiveAssignment?.trainer?.name || assignedTrainer?.name || 'Assigned Coach'}</span>
                      ) : (
                        <span style={{ color: '#ff7a00', fontWeight: 600 }}>★ Self-Guided Athlete</span>
                      )}
                      <span>•</span>
                      <span><strong>Duration:</strong> {memberActivePlan.duration_weeks} Weeks ({memberActivePlan.days_per_week} Days/Week)</span>
                      {memberActiveAssignment?.start_date && (
                        <>
                          <span>•</span>
                          <span><strong>Timeline:</strong> {formatWorkoutDate(memberActiveAssignment.start_date)} → {formatWorkoutDate(memberActiveAssignment.end_date)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
                    {/* Self-guided members have Edit and Create buttons */}
                    {!hasAssignedTrainer && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button
                          type="button"
                          className="coach-btn-secondary"
                          onClick={() => handleOpenEditModal(memberActivePlan)}
                          style={{ height: 34, padding: '0 14px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}
                          title="Edit your custom workout routine"
                        >
                          <Icons.Edit size={13} />
                          <span>Edit Plan</span>
                        </button>
                        <button
                          type="button"
                          className="coach-btn-primary"
                          onClick={handleOpenCreateModal}
                          style={{ height: 34, padding: '0 14px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}
                          title="Plan a new workout split"
                        >
                          <Icons.Plus size={13} />
                          <span>Plan New Routine</span>
                        </button>
                      </div>
                    )}

                    {hasAssignedTrainer && memberActiveAssignment?.custom_notes && (
                      <div style={{ background: 'var(--gym-surface, #ffffff)', padding: '12px 16px', borderRadius: 10, border: '1px solid var(--gym-border, #e2e8f0)', maxWidth: 360, fontSize: 12 }}>
                        <div style={{ fontWeight: 700, color: '#ff7a00', marginBottom: 4 }}>Coach Instructions:</div>
                        <div style={{ color: 'var(--gym-text-secondary, #475569)', fontStyle: 'italic' }}>
                          "{memberActiveAssignment.custom_notes}"
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Day-by-Day Schedule Tabs */}
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                  <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Training Schedule & Daily Workouts
                  </h4>
                  <div className="day-selector-pills" style={{ margin: 0 }}>
                    {Array.from({ length: memberActivePlan.days_per_week || 4 }, (_, i) => i + 1).map((dayNum) => {
                      const dayCount = (memberActivePlan.plan_exercises || memberActivePlan.planExercises || [])
                        .filter((pe) => (pe.day_number || 1) === dayNum).length;
                      return (
                        <button
                          key={dayNum}
                          type="button"
                          className={`day-pill-btn ${memberSelectedDay === dayNum ? 'active' : ''}`}
                          onClick={() => setMemberSelectedDay(dayNum)}
                        >
                          Day {dayNum} {dayCount > 0 && `(${dayCount})`}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Exercises for the selected day */}
                {memberExercisesForSelectedDay.length === 0 ? (
                  <div className="empty-state-box" style={{ padding: '36px 20px', textAlign: 'center' }}>
                    <div style={{ fontSize: 36, marginBottom: 8 }}>🧘</div>
                    <h5 style={{ margin: '0 0 4px', fontSize: 15, color: 'var(--gym-text-primary, #0f172a)' }}>
                      Active Rest / Recovery Day
                    </h5>
                    <p style={{ margin: 0, fontSize: 12.5, color: 'var(--gym-text-muted, #64748b)' }}>
                      No structured resistance movements scheduled for Day {memberSelectedDay}. Focus on hydration, mobility, and recovery.
                    </p>
                    {!hasAssignedTrainer && (
                      <button
                        type="button"
                        className="coach-btn-primary"
                        onClick={() => handleOpenBatchPicker(memberSelectedDay)}
                        style={{ marginTop: 14, height: 32, padding: '0 16px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                      >
                        <Icons.Plus size={13} />
                        <span>Add Exercises to Day {memberSelectedDay}</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div>
                    {memberExercisesForSelectedDay.map((pe, idx) => (
                      <div key={pe.id || idx} className="member-day-schedule-card">
                        <div style={{ flex: 1, minWidth: 200 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <span className="move-seq-badge">#{idx + 1}</span>
                            <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                              {pe.exercise?.name || 'Movement'}
                            </h4>
                            <span className="goal-badge" style={{ fontSize: 10.5, padding: '2px 6px' }}>
                              {pe.exercise?.muscle_group || 'General'}
                            </span>
                            {pe.exercise?.equipment_needed && pe.exercise?.equipment_needed !== 'None' && (
                              <span style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)' }}>
                                ({pe.exercise.equipment_needed})
                              </span>
                            )}
                          </div>
                          {pe.notes && (
                            <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--gym-text-muted, #64748b)', fontStyle: 'italic' }}>
                              Tip: {pe.notes}
                            </p>
                          )}
                        </div>

                        {/* Sets & Reps Details */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                          <div className="exercise-metric-pill">
                            <span>📊 {pe.sets || 3} Sets</span>
                          </div>
                          <div className="exercise-metric-pill">
                            <span>🔁 {pe.reps_min || 8}{pe.reps_max && pe.reps_max !== pe.reps_min ? `–${pe.reps_max}` : ''} Reps</span>
                          </div>
                          <div className="exercise-metric-pill">
                            <span>⏱️ {pe.rest_seconds || 60}s Rest</span>
                          </div>
                          {pe.target_weight && (
                            <div className="exercise-metric-pill" style={{ color: '#ff7a00', fontWeight: 700 }}>
                              <span>🎯 {pe.target_weight} kg</span>
                            </div>
                          )}

                          <button
                            type="button"
                            className="coach-btn-primary"
                            onClick={() => handleOpenLogModal(pe, memberSelectedDay)}
                            style={{ height: 32, padding: '0 14px', fontSize: 12, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            title="Log sets and weight for this exercise"
                          >
                            <Icons.Plus size={13} />
                            <span>Log Set</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Empty State when no active plan */
            <div className="empty-state-box" style={{ padding: '48px 24px', textAlign: 'center', background: 'var(--gym-surface, #ffffff)', borderRadius: 16, border: '1px solid var(--gym-border, #e2e8f0)', marginBottom: 28 }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>
                {hasAssignedTrainer ? '📋' : '🏋️‍♂️'}
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 18, color: 'var(--gym-text-primary, #0f172a)' }}>
                {hasAssignedTrainer ? 'Workout Routine In Preparation' : 'No Active Workout Plan Yet'}
              </h3>
              <p style={{ margin: '0 auto 18px', maxWidth: 520, fontSize: 13, color: 'var(--gym-text-muted, #64748b)', lineHeight: 1.5 }}>
                {hasAssignedTrainer
                  ? `Your assigned personal coach (Coach ${assignedTrainer?.name || 'your trainer'}) is designing your personalized workout program. Once published by your coach, your daily routines, target sets, and periodized training will appear here.`
                  : 'You do not have an assigned trainer, so you have full autonomy to plan and schedule your own workout routine! Click below to create your custom workout routine or activate one of our gym splits.'}
              </p>
              {!hasAssignedTrainer && (
                <button
                  type="button"
                  className="coach-btn-primary"
                  onClick={handleOpenCreateModal}
                  style={{ height: 38, padding: '0 22px', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  <Icons.Plus size={16} />
                  <span>Plan My Workout Routine</span>
                </button>
              )}
            </div>
          )}

          {/* Featured Gym Routine Templates (Available to self-guided members or for exploration) */}
          {(!hasAssignedTrainer || !memberActivePlan) && (
            <div style={{ marginTop: 28 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                <h4 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                  Explore Featured Gym Workout Splits
                </h4>
                {!hasAssignedTrainer && (
                  <span style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>
                    Choose any split to activate as your training routine
                  </span>
                )}
              </div>
              <div className="plans-grid">
                {plans.filter((p) => p.is_template && p.status === 'published').map((p) => (
                  <div key={p.id} className="workout-plan-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <div>
                      <div className="workout-plan-top-badges">
                        <span className="goal-badge">🎯 {p.goal}</span>
                        <span className={`difficulty-badge difficulty-${p.difficulty_level}`}>
                          {p.difficulty_level}
                        </span>
                      </div>
                      <h3 className="plan-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 6px' }}>
                        {p.title}
                      </h3>
                      <p className="plan-desc" style={{ fontSize: 12.5, flex: 1, margin: '0 0 14px' }}>
                        {p.description || 'Structured gym split designed for progressive overload and training volume.'}
                      </p>
                      <div className="plan-meta-grid" style={{ marginBottom: 14 }}>
                        <div className="plan-meta-item">
                          <span className="meta-k">Length</span>
                          <strong className="meta-v">{p.duration_weeks} Weeks</strong>
                        </div>
                        <div className="plan-meta-item">
                          <span className="meta-k">Frequency</span>
                          <strong className="meta-v">{p.days_per_week} Days / Wk</strong>
                        </div>
                      </div>
                    </div>

                    {!hasAssignedTrainer && (
                      <button
                        type="button"
                        className="coach-btn-primary"
                        onClick={() => handleAdoptTemplate(p)}
                        style={{ width: '100%', height: 34, fontSize: 12.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
                        title={`Activate ${p.title} as your current training routine`}
                      >
                        <Icons.CheckCircle size={14} />
                        <span>Activate This Plan</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ═════════════════════════════════════════════════════════════ */
        /* ─── TRAINER & ADMIN VIEW ──────────────────────────────────── */
        /* ═════════════════════════════════════════════════════════════ */
        <div>
          {/* Filter Tabs */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, flexWrap: 'wrap', gap: 10 }}>
            <div className="workout-filter-tabs">
              <button
                type="button"
                className={`workout-filter-tab ${filterTab === 'all' ? 'active' : ''}`}
                onClick={() => setFilterTab('all')}
              >
                All Routines ({plans.length})
              </button>
              <button
                type="button"
                className={`workout-filter-tab ${filterTab === 'published' ? 'active' : ''}`}
                onClick={() => setFilterTab('published')}
              >
                Published ({plans.filter((p) => p.status === 'published').length})
              </button>
              <button
                type="button"
                className={`workout-filter-tab ${filterTab === 'draft' ? 'active' : ''}`}
                onClick={() => setFilterTab('draft')}
              >
                Drafts ({plans.filter((p) => p.status === 'draft').length})
              </button>
              <button
                type="button"
                className={`workout-filter-tab ${filterTab === 'member_plans' ? 'active' : ''}`}
                onClick={() => setFilterTab('member_plans')}
              >
                Athlete Personalized ({plans.filter((p) => Boolean(p.target_member_id)).length})
              </button>
            </div>
          </div>

          {/* Routine Plans Grid */}
          <div className="plans-grid">
            {isLoading ? (
              [1, 2, 3, 4].map((i) => (
                <div key={i} className="workout-plan-card" style={{ opacity: 0.7 }}>
                  <div className="trainer-skeleton-pulse" style={{ width: '40%', height: 20, borderRadius: 6, marginBottom: 10 }} />
                  <div className="trainer-skeleton-pulse" style={{ width: '80%', height: 24, borderRadius: 6, marginBottom: 12 }} />
                  <div className="trainer-skeleton-pulse" style={{ width: '100%', height: 40, borderRadius: 6, marginBottom: 16 }} />
                  <div className="trainer-skeleton-pulse" style={{ width: '100%', height: 36, borderRadius: 8 }} />
                </div>
              ))
            ) : filteredPlans.length === 0 ? (
              <div className="empty-state-box" style={{ gridColumn: '1 / -1', padding: '48px 20px', textAlign: 'center' }}>
                <div style={{ fontSize: 44, marginBottom: 12 }}>📋</div>
                <h4 style={{ margin: '0 0 6px', fontSize: 16, color: 'var(--gym-text-primary, #0f172a)' }}>
                  {search ? 'No Matching Workout Routines' : 'No Workout Routines in this Category'}
                </h4>
                <p style={{ margin: '0 0 16px', fontSize: 13, color: 'var(--gym-text-muted, #64748b)' }}>
                  {search ? `No templates found matching "${search}".` : 'Create structured training splits and periodized programs for your athletes.'}
                </p>
                <button
                  type="button"
                  className="coach-btn-primary"
                  onClick={handleOpenCreateModal}
                  style={{ height: 38, padding: '0 20px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icons.Plus size={15} />
                  <span>Create Routine</span>
                </button>
              </div>
            ) : (
              filteredPlans.map((p) => {
                const planExercises = p.plan_exercises || p.planExercises || [];
                const isDraft = p.status === 'draft';
                const isExpanded = expandedPlanId === p.id;

                return (
                  <div key={p.id} className="workout-plan-card">
                    <div className="workout-plan-top-badges">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <span className="goal-badge">🎯 {p.goal}</span>
                        <span className={`difficulty-badge difficulty-${p.difficulty_level}`}>
                          {p.difficulty_level}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span className={`status-badge ${isDraft ? 'status-draft' : 'status-published'}`}>
                          {isDraft ? 'Draft' : 'Published'}
                        </span>
                      </div>
                    </div>

                    {p.target_member && (
                      <div style={{ marginBottom: 8 }}>
                        <span className="target-athlete-badge">
                          <Icons.User size={12} />
                          <span>Athlete: {p.target_member.name}</span>
                        </span>
                      </div>
                    )}

                    <h3 className="plan-title" style={{ fontSize: 16, fontWeight: 700, margin: '0 0 8px' }}>
                      {p.title}
                    </h3>

                    <p className="plan-desc" style={{ fontSize: 12.5, lineHeight: 1.5, margin: '0 0 12px', flex: 1 }}>
                      {p.description || 'Comprehensive training split designed for progressive overload and structured volume.'}
                    </p>

                    <div className="plan-meta-grid" style={{ marginBottom: 12 }}>
                      <div className="plan-meta-item">
                        <span className="meta-k">Program Length</span>
                        <strong className="meta-v">{p.duration_weeks} Weeks</strong>
                      </div>
                      <div className="plan-meta-item">
                        <span className="meta-k">Frequency</span>
                        <strong className="meta-v">{p.days_per_week} Days / Wk</strong>
                      </div>
                    </div>

                    {/* Day Schedule Summary / Preview */}
                    <div className="plan-day-schedule-preview">
                      <div
                        className="plan-day-schedule-summary"
                        onClick={() => setExpandedPlanId(isExpanded ? null : p.id)}
                      >
                        <span>
                          {planExercises.length > 0
                            ? `📋 ${planExercises.length} Movements Scheduled`
                            : '⚡ No exercises attached yet'}
                        </span>
                        <span style={{ fontSize: 11, color: '#ff7a00' }}>
                          {isExpanded ? 'Hide Schedule ▲' : 'View Schedule ▼'}
                        </span>
                      </div>

                      {isExpanded && planExercises.length > 0 && (
                        <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--gym-border, #e2e8f0)', fontSize: 11.5 }}>
                          {Array.from({ length: p.days_per_week || 4 }, (_, i) => i + 1).map((d) => {
                            const dayExs = planExercises.filter((pe) => (pe.day_number || 1) === d);
                            return (
                              <div key={d} style={{ marginBottom: 6 }}>
                                <div style={{ fontWeight: 700, color: '#ff7a00', marginBottom: 2 }}>
                                  Day {d} ({dayExs.length} movements):
                                </div>
                                {dayExs.length > 0 ? (
                                  <ul style={{ margin: '0 0 4px', paddingLeft: 16, color: 'var(--gym-text-secondary, #475569)' }}>
                                    {dayExs.map((pe, idx) => (
                                      <li key={idx} style={{ marginBottom: 2 }}>
                                        <strong>{pe.exercise?.name || 'Movement'}</strong>: {pe.sets || 3} sets × {pe.reps_min || 8}–{pe.reps_max || 12} reps ({pe.rest_seconds || 60}s rest)
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <div style={{ color: 'var(--gym-text-muted, #94a3b8)', fontStyle: 'italic', paddingLeft: 8 }}>
                                    Rest / Active Recovery
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Card Actions Footer */}
                    <div className="plan-card-actions">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button
                          type="button"
                          className="coach-btn-secondary"
                          onClick={() => handleOpenEditModal(p)}
                          style={{ height: 30, padding: '0 10px', fontSize: 11.5, display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          title="Edit routine plan and exercise schedule"
                        >
                          <Icons.Edit size={12} />
                          <span>Edit</span>
                        </button>

                        <button
                          type="button"
                          className="coach-btn-secondary"
                          onClick={() => handleDeletePlan(p)}
                          style={{ height: 30, padding: '0 8px', fontSize: 11.5, color: '#ef4444' }}
                          title="Delete routine"
                        >
                          <Icons.Trash size={12} />
                        </button>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        {isDraft ? (
                          <button
                            type="button"
                            className="coach-btn-primary"
                            onClick={() => handleQuickPublishDraft(p)}
                            style={{ height: 30, padding: '0 12px', fontSize: 11.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            title="Publish this routine"
                          >
                            <Icons.CheckCircle size={12} />
                            <span>Publish</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="coach-btn-primary"
                            onClick={() => handleOpenAssignModal(p)}
                            style={{ height: 30, padding: '0 12px', fontSize: 11.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 5 }}
                            title={`Send ${p.title} to an athlete`}
                          >
                            <Icons.Send size={11} />
                            <span>Assign</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Active Athlete Routine Assignments Section */}
          {assignments.length > 0 && (
            <div className="coach-tab-panel" style={{ marginTop: 32, padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid var(--gym-card-border, #e2e8f0)' }}>
                <div>
                  <h4 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Active Routine Assignments ({assignments.length})
                  </h4>
                  <p style={{ margin: '3px 0 0', fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>
                    Training routines actively assigned and delivered to gym athletes
                  </p>
                </div>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="gym-table" style={{ fontSize: 12.5 }}>
                  <thead>
                    <tr>
                      <th>Athlete</th>
                      <th>Assigned Program</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th>Coach Instructions</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {assignments.map((a) => {
                      const isActiveAssign = a.status === 'active';
                      return (
                      <tr key={a.id}>
                        <td>
                          <strong style={{ color: 'var(--gym-text-primary, #0f172a)' }}>
                            {a.member?.name || 'Athlete'}
                          </strong>
                          <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)' }}>
                            {a.member?.email}
                          </div>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#ff7a00' }}>
                            {a.plan?.title || 'Workout Plan'}
                          </div>
                          <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)' }}>
                            {a.plan?.goal}
                          </div>
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ color: 'var(--gym-text-primary, #0f172a)', fontWeight: 600 }}>{formatWorkoutDate(a.start_date)} → {formatWorkoutDate(a.end_date)}</div>
                          <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)' }}>
                            {a.plan?.duration_weeks || 4} Weeks · {a.plan?.days_per_week || 4} Days/Wk
                          </div>
                        </td>
                        <td>
                          <span
                            className="coach-tag"
                            style={{
                              background: isActiveAssign ? 'rgba(16, 185, 129, 0.1)' : 'rgba(100, 116, 139, 0.12)',
                              color: isActiveAssign ? '#10b981' : '#64748b',
                              border: isActiveAssign ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(100, 116, 139, 0.25)',
                              fontSize: 11,
                              textTransform: 'capitalize',
                            }}
                          >
                            {a.status || 'Active'}
                          </span>
                        </td>
                        <td style={{ maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--gym-text-secondary, #475569)' }} title={a.custom_notes}>
                          {a.custom_notes || 'Standard protocol'}
                        </td>
                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                          {isActiveAssign ? (
                            <button
                              type="button"
                              className="coach-btn-secondary"
                              onClick={() => handleCompleteAssignment(a)}
                              style={{ height: 28, padding: '0 10px', fontSize: 11.5, fontWeight: 600 }}
                              title="Mark program completed so athlete can receive a new program"
                            >
                              Finish Program
                            </button>
                          ) : (
                            <span style={{ fontSize: 11, color: 'var(--gym-text-muted, #94a3b8)' }}>Completed</span>
                          )}
                        </td>
                      </tr>
                    );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: CREATE / EDIT WORKOUT PLAN (DAY-BY-DAY BUILDER) ─── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {isPlanModalOpen && (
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
          onClick={() => setIsPlanModalOpen(false)}
        >
          <div
            className="gym-modal-card"
            style={{
              width: '100%',
              maxWidth: 820,
              maxHeight: '92vh',
              background: 'var(--gym-surface, #ffffff)',
              borderRadius: 16,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--gym-border, #e2e8f0)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              animation: 'trainerHubFadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 24px',
                borderBottom: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface-subtle, #f8fafc)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255, 122, 0, 0.12)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Dumbbell size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    {isMember
                      ? (editingPlanId ? 'Edit My Workout Plan' : 'Plan My Workout Routine')
                      : (editingPlanId ? 'Edit Workout Routine & Day Schedule' : 'Create Workout Routine & Training Split')}
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {isMember
                      ? 'Customize your training split by day, pick exercises, and set target sets, reps, and weights'
                      : 'Build multi-exercise training splits by day with sets, reps, rest periods, and coaching cues'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPlanModalOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--gym-text-muted, #94a3b8)', padding: 4, display: 'flex' }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div style={{ padding: '20px 24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Section 1: Program Fundamentals */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: '#ff7a00' }}>
                  1. Program Fundamentals
                </h4>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                      Program Title *
                    </label>
                    <input
                      id="plan-title-input"
                      type="text"
                      required
                      placeholder="e.g. 4-Day Push / Pull Strength & Hypertrophy"
                      className="filter-input-search"
                      style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                      value={planForm.title}
                      onChange={(e) => setPlanForm({ ...planForm, title: e.target.value })}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Primary Goal *
                      </label>
                      <select
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={planForm.goal}
                        onChange={(e) => setPlanForm({ ...planForm, goal: e.target.value })}
                      >
                        <option value="Hypertrophy & Muscle Gain">Hypertrophy & Muscle Gain</option>
                        <option value="Raw Strength & Power">Raw Strength & Power</option>
                        <option value="Fat Loss & Conditioning">Fat Loss & Conditioning</option>
                        <option value="Athletic Performance">Athletic Performance</option>
                        <option value="General Health & Mobility">General Health & Mobility</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Difficulty Level *
                      </label>
                      <select
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={planForm.difficulty_level}
                        onChange={(e) => setPlanForm({ ...planForm, difficulty_level: e.target.value })}
                      >
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Duration (Weeks) *
                      </label>
                      <input
                        type="number"
                        min="1"
                        required
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={planForm.duration_weeks}
                        onKeyDown={preventNegativeKey}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') setPlanForm({ ...planForm, duration_weeks: '' });
                          else {
                            const num = parseInt(val, 10);
                            if (!isNaN(num) && num >= 1 && !val.includes('-')) {
                              setPlanForm({ ...planForm, duration_weeks: num });
                            }
                          }
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                        Days Per Week *
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="7"
                        required
                        className="filter-input-search"
                        style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                        value={planForm.days_per_week}
                        onKeyDown={preventNegativeKey}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === '') setPlanForm({ ...planForm, days_per_week: '' });
                          else {
                            const num = parseInt(val, 10);
                            if (!isNaN(num) && num >= 1 && num <= 7 && !val.includes('-')) {
                              setPlanForm({ ...planForm, days_per_week: num });
                            }
                          }
                        }}
                      />
                    </div>

                    {!isMember && (
                      <div>
                        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                          Target Athlete (Optional)
                        </label>
                        <select
                          className="filter-input-search"
                          style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                          value={planForm.target_member_id}
                          onChange={(e) => setPlanForm({ ...planForm, target_member_id: e.target.value })}
                        >
                          <option value="">General Routine (All Athletes)</option>
                          {assignedAthletes.map((a) => {
                            const activeAssign = activeAssignmentByMemberId[String(a.member_id)];
                            const isLocked = Boolean(activeAssign) && Number(activeAssign.workout_plan_id) !== Number(editingPlanId);
                            return (
                              <option key={a.member_id} value={a.member_id} disabled={isLocked}>
                                {a.name} ({a.email || a.member_code || 'Athlete'}){isLocked ? ` — Assigned: ${activeAssign.plan?.title || 'Active Program'}` : ''}
                              </option>
                            );
                          })}
                        </select>
                      </div>
                    )}
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                      Program Overview & Periodization Guidelines
                    </label>
                    <textarea
                      rows={2}
                      className="filter-input-search"
                      style={{ width: '100%', borderRadius: 8, fontSize: 13, padding: 8 }}
                      value={planForm.description}
                      onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                      placeholder="Outline training split, progressive overload schedule, warm-up sets, and rest rules..."
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Exercise Library Selection & Day Organizer */}
              <div style={{ borderTop: '1px solid var(--gym-border, #e2e8f0)', paddingTop: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12, flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h4 style={{ margin: 0, fontSize: 13, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5, color: '#ff7a00' }}>
                      2. Organize Exercises by Training Day
                    </h4>
                    <p style={{ margin: '2px 0 0', fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>
                      Add multiple exercises to each day (e.g., 4–6 movements per session) and configure sets, reps, and instructions
                    </p>
                  </div>

                  {/* Day Pills */}
                  <div className="day-selector-pills" style={{ margin: 0 }}>
                    {Array.from({ length: Number(planForm.days_per_week) || 4 }, (_, i) => i + 1).map((d) => {
                      const count = planForm.exercises.filter((ex) => ex.day_number === d).length;
                      return (
                        <button
                          key={d}
                          type="button"
                          className={`day-pill-btn ${selectedDayInBuilder === d ? 'active' : ''}`}
                          onClick={() => setSelectedDayInBuilder(d)}
                        >
                          Day {d} {count > 0 ? `(${count})` : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Day Action Bar: Unified Clean Controls (No Duplicate Buttons) */}
                <div className="day-builder-toolbar">
                  <div className="day-toolbar-info">
                    <span className="day-indicator-dot" />
                    <span>Day {selectedDayInBuilder} Movements</span>
                    <span className="day-toolbar-count">
                      ({activeDayExercises.length} {activeDayExercises.length === 1 ? 'exercise' : 'exercises'})
                    </span>
                  </div>

                  <div className="day-toolbar-actions">
                    {/* Structured Quick-Add Dropdown + Dedicated Add Button */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                      <select
                        className="filter-input-search"
                        style={{ height: 36, borderRadius: 8, fontSize: 13, minWidth: 220, cursor: 'pointer' }}
                        value={exerciseToAdd}
                        onChange={(e) => setExerciseToAdd(e.target.value)}
                      >
                        <option value="">-- Choose Movement from Library --</option>
                        {Object.entries(groupedLibraryExercises).map(([group, list]) => (
                          <optgroup key={group} label={group}>
                            {list.map((ex) => (
                              <option key={ex.id} value={ex.id}>
                                {ex.name} ({ex.equipment_needed || 'No Equipment'})
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="coach-btn-secondary"
                        onClick={() => {
                          if (exerciseToAdd) {
                            handleAddSingleExerciseToDay(exerciseToAdd);
                          }
                        }}
                        disabled={!exerciseToAdd}
                        style={{
                          height: 36,
                          padding: '0 14px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          fontWeight: 600,
                          fontSize: 12.5,
                          background: exerciseToAdd ? '#ff7a00' : undefined,
                          color: exerciseToAdd ? '#ffffff' : undefined,
                          borderColor: exerciseToAdd ? '#ff7a00' : undefined,
                          cursor: exerciseToAdd ? 'pointer' : 'default',
                          opacity: exerciseToAdd ? 1 : 0.6,
                        }}
                        title={exerciseToAdd ? `Add movement to Day ${selectedDayInBuilder}` : 'Select a movement first'}
                      >
                        <Icons.Plus size={14} />
                        <span>+ Add to Day {selectedDayInBuilder}</span>
                      </button>
                    </div>

                    {/* Single Primary Multi-Select Button */}
                    <button
                      type="button"
                      className="coach-btn-primary"
                      onClick={() => handleOpenBatchPicker(selectedDayInBuilder)}
                      style={{ height: 36, padding: '0 16px', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 12.5, whiteSpace: 'nowrap' }}
                      title="Select multiple exercises at once with checkboxes"
                    >
                      <Icons.Layers size={14} />
                      <span>Browse & Select Multiple</span>
                    </button>
                  </div>
                </div>

                {/* Subtle Quick Presets Bar */}
                <div className="day-presets-bar">
                  <span className="presets-label">⚡ Quick Presets:</span>
                  <button
                    type="button"
                    className="preset-pill"
                    onClick={() => handleQuickLoadPreset('push')}
                  >
                    + Push (4 Exercises)
                  </button>
                  <button
                    type="button"
                    className="preset-pill"
                    onClick={() => handleQuickLoadPreset('pull')}
                  >
                    + Pull (4 Exercises)
                  </button>
                  <button
                    type="button"
                    className="preset-pill"
                    onClick={() => handleQuickLoadPreset('legs')}
                  >
                    + Legs & Core (4 Exercises)
                  </button>
                </div>

                {/* List of Exercises in Selected Day */}
                {activeDayExercises.length === 0 ? (
                  <div style={{ padding: '32px 16px', textAlign: 'center', background: 'var(--gym-surface-subtle, #f8fafc)', borderRadius: 12, border: '1.5px dashed var(--gym-border, #cbd5e1)', color: 'var(--gym-text-muted, #64748b)', fontSize: 13 }}>
                    <div style={{ fontSize: 32, marginBottom: 8 }}>🏋️‍♂️</div>
                    <div style={{ fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)', fontSize: 14, marginBottom: 4 }}>
                      No movements added to Day {selectedDayInBuilder} yet
                    </div>
                    <p style={{ margin: '0 0 16px', fontSize: 12.5 }}>
                      Choose a movement from the dropdown above or browse the library to check off multiple movements.
                    </p>
                    <button
                      type="button"
                      className="coach-btn-primary"
                      onClick={() => handleOpenBatchPicker(selectedDayInBuilder)}
                      style={{ height: 34, padding: '0 18px', display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}
                    >
                      <Icons.Plus size={14} />
                      <span>Select Exercises for Day {selectedDayInBuilder}</span>
                    </button>
                  </div>
                ) : (
                  <div>
                    {activeDayExercises.map((ex, idx) => {
                      const isFirst = idx === 0;
                      const isLast = idx === activeDayExercises.length - 1;

                      return (
                        <div key={ex.uid} className="day-exercise-card">
                          <div className="day-exercise-header">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span className="move-seq-badge">#{idx + 1}</span>
                              <strong style={{ fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)' }}>
                                {ex.exercise_name}
                              </strong>
                              <span className="goal-badge" style={{ fontSize: 10.5, padding: '2px 6px' }}>
                                {ex.muscle_group}
                              </span>
                              {ex.equipment_needed && ex.equipment_needed !== 'None' && (
                                <span style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)' }}>
                                  ({ex.equipment_needed})
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              {/* Sequence Re-ordering */}
                              <button
                                type="button"
                                className="seq-order-btn"
                                disabled={isFirst}
                                onClick={() => handleMoveExercise(ex.uid, 'up')}
                                title="Move up in exercise order"
                              >
                                <Icons.ArrowUp size={11} />
                              </button>
                              <button
                                type="button"
                                className="seq-order-btn"
                                disabled={isLast}
                                onClick={() => handleMoveExercise(ex.uid, 'down')}
                                title="Move down in exercise order"
                              >
                                <Icons.ArrowDown size={11} />
                              </button>

                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(ex.uid)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', padding: 4, display: 'flex' }}
                                title="Remove exercise"
                              >
                                <Icons.Trash size={14} />
                              </button>
                            </div>
                          </div>

                          {/* Sets, Reps, Rest, Weight Inputs */}
                          <div className="day-exercise-params-grid">
                            <div>
                              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--gym-text-muted, #64748b)', marginBottom: 3 }}>
                                Sets *
                              </label>
                              <input
                                type="number"
                                min="1"
                                className="filter-input-search"
                                style={{ width: '100%', height: 32, borderRadius: 6, fontSize: 12 }}
                                value={ex.sets}
                                onKeyDown={preventNegativeKey}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  handleUpdateExerciseField(ex.uid, 'sets', isNaN(val) || val < 1 ? 1 : val);
                                }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--gym-text-muted, #64748b)', marginBottom: 3 }}>
                                Reps (Min – Max)
                              </label>
                              <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="Min"
                                  className="filter-input-search"
                                  style={{ width: '50%', height: 32, borderRadius: 6, fontSize: 12 }}
                                  value={ex.reps_min}
                                  onKeyDown={preventNegativeKey}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    handleUpdateExerciseField(ex.uid, 'reps_min', isNaN(val) || val < 1 ? 1 : val);
                                  }}
                                />
                                <span>–</span>
                                <input
                                  type="number"
                                  min="1"
                                  placeholder="Max"
                                  className="filter-input-search"
                                  style={{ width: '50%', height: 32, borderRadius: 6, fontSize: 12 }}
                                  value={ex.reps_max}
                                  onKeyDown={preventNegativeKey}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    handleUpdateExerciseField(ex.uid, 'reps_max', isNaN(val) || val < 1 ? 1 : val);
                                  }}
                                />
                              </div>
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--gym-text-muted, #64748b)', marginBottom: 3 }}>
                                Rest (Seconds)
                              </label>
                              <input
                                type="number"
                                min="0"
                                className="filter-input-search"
                                style={{ width: '100%', height: 32, borderRadius: 6, fontSize: 12 }}
                                value={ex.rest_seconds}
                                onKeyDown={preventNegativeKey}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10);
                                  handleUpdateExerciseField(ex.uid, 'rest_seconds', isNaN(val) || val < 0 ? 0 : val);
                                }}
                              />
                            </div>

                            <div>
                              <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--gym-text-muted, #64748b)', marginBottom: 3 }}>
                                Target Weight (kg)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.5"
                                placeholder="Optional"
                                className="filter-input-search"
                                style={{ width: '100%', height: 32, borderRadius: 6, fontSize: 12 }}
                                value={ex.target_weight}
                                onKeyDown={preventNegativeKey}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  handleUpdateExerciseField(ex.uid, 'target_weight', val);
                                }}
                              />
                            </div>
                          </div>

                          {/* Exercise Instructions & Coaching Technique Notes */}
                          <div style={{ marginTop: 8 }}>
                            <input
                              type="text"
                              placeholder="Exercise instructions (e.g. Pause 1s at bottom, keep core tight, controlled tempo)..."
                              className="filter-input-search"
                              style={{ width: '100%', height: 30, borderRadius: 6, fontSize: 11.5 }}
                              value={ex.notes}
                              onChange={(e) => handleUpdateExerciseField(ex.uid, 'notes', e.target.value)}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Actions (Draft & Publish) */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 24px',
                borderTop: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface-subtle, #f8fafc)',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <button
                type="button"
                className="coach-btn-secondary"
                onClick={() => setIsPlanModalOpen(false)}
                style={{ height: 36, padding: '0 16px' }}
              >
                Cancel
              </button>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {!isMember && (
                  <button
                    type="button"
                    className="coach-btn-secondary"
                    disabled={isSubmitting}
                    onClick={() => handleSavePlan('draft')}
                    style={{ height: 36, padding: '0 18px', display: 'inline-flex', alignItems: 'center', gap: 6, borderColor: '#f59e0b', color: '#f59e0b', fontWeight: 600 }}
                    title="Save as Draft (not visible to athletes yet)"
                  >
                    <Icons.Edit size={14} />
                    <span>{isSubmitting ? 'Saving...' : 'Save as Draft'}</span>
                  </button>
                )}

                <button
                  type="button"
                  className="coach-btn-primary"
                  disabled={isSubmitting}
                  onClick={() => handleSavePlan('published')}
                  style={{ height: 36, padding: '0 20px', display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}
                  title={isMember ? 'Save and activate this workout plan for your profile' : 'Publish Routine (immediately accessible and assigned)'}
                >
                  <Icons.CheckCircle size={15} />
                  <span>
                    {isSubmitting
                      ? 'Saving...'
                      : isMember
                      ? (editingPlanId ? 'Update & Activate Plan' : 'Save & Activate Plan')
                      : 'Publish Routine'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: BATCH SELECT MULTIPLE EXERCISES ─────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {isBatchPickerOpen && (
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
          onClick={() => setIsBatchPickerOpen(false)}
        >
          <div
            className="batch-picker-modal"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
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
                  <Icons.Layers size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Select Multiple Exercises for Day {selectedDayInBuilder}
                  </h3>
                  <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    Check off all movements you want to include in Day {selectedDayInBuilder}'s session
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsBatchPickerOpen(false)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--gym-text-muted, #94a3b8)', padding: 4, display: 'flex' }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div style={{ padding: '14px 20px 8px', borderBottom: '1px solid var(--gym-border, #e2e8f0)' }}>
              <div style={{ position: 'relative', marginBottom: 10 }}>
                <input
                  type="text"
                  placeholder="Filter exercises by name or equipment..."
                  value={batchSearchQuery}
                  onChange={(e) => setBatchSearchQuery(e.target.value)}
                  className="filter-input-search"
                  style={{ width: '100%', height: 36, paddingLeft: 34, borderRadius: 8, fontSize: 13 }}
                />
                <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>
                  <Icons.Search size={14} />
                </span>
                {batchSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setBatchSearchQuery('')}
                    style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--gym-text-muted, #94a3b8)' }}
                  >
                    <Icons.X size={13} />
                  </button>
                )}
              </div>

              {/* Muscle Group Pills */}
              <div className="batch-filter-pills">
                {availableMuscleGroups.map((mg) => (
                  <button
                    key={mg}
                    type="button"
                    className={`batch-filter-pill ${batchMuscleFilter === mg ? 'active' : ''}`}
                    onClick={() => setBatchMuscleFilter(mg)}
                  >
                    {mg}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise Checkbox List */}
            <div style={{ padding: '14px 20px', overflowY: 'auto', flex: 1, maxHeight: 380 }}>
              {filteredBatchExercises.length === 0 ? (
                <div style={{ padding: '30px 10px', textAlign: 'center', color: 'var(--gym-text-muted, #64748b)', fontSize: 13 }}>
                  No exercises found matching your filter.
                </div>
              ) : (
                filteredBatchExercises.map((ex) => {
                  const isSelected = batchSelectedIds.has(Number(ex.id));
                  return (
                    <div
                      key={ex.id}
                      className={`batch-exercise-row ${isSelected ? 'selected' : ''}`}
                      onClick={() => handleToggleBatchSelection(ex.id)}
                      style={{ cursor: 'pointer' }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleBatchSelection(ex.id)}
                          onClick={(e) => e.stopPropagation()}
                          style={{ width: 16, height: 16, accentColor: '#ff7a00', cursor: 'pointer' }}
                        />
                        <div>
                          <strong style={{ fontSize: 13.5, color: 'var(--gym-text-primary, #0f172a)' }}>
                            {ex.name}
                          </strong>
                          <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                            {ex.muscle_group} · {ex.equipment_needed || 'No Equipment'} · {ex.difficulty || 'Intermediate'}
                          </div>
                        </div>
                      </div>

                      <span className="goal-badge" style={{ fontSize: 10.5, padding: '3px 8px' }}>
                        {ex.category || 'Strength'}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Batch Picker Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 20px',
                borderTop: '1px solid var(--gym-border, #e2e8f0)',
                background: 'var(--gym-surface-subtle, #f8fafc)',
              }}
            >
              <span style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--gym-text-secondary, #475569)' }}>
                {batchSelectedIds.size} movement(s) selected
              </span>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="coach-btn-secondary"
                  onClick={() => setIsBatchPickerOpen(false)}
                  style={{ height: 34, padding: '0 14px', fontSize: 12.5 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="coach-btn-primary"
                  onClick={handleConfirmBatchAdd}
                  disabled={batchSelectedIds.size === 0}
                  style={{ height: 34, padding: '0 18px', fontSize: 12.5, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icons.Plus size={14} />
                  <span>Add {batchSelectedIds.size} to Day {selectedDayInBuilder}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: ASSIGN ROUTINE TO ATHLETE ───────────────────────── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
      {planToAssign && (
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
          onClick={() => setPlanToAssign(null)}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'rgba(255, 122, 0, 0.12)', color: '#ff7a00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Send size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Assign Routine to Member
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {planToAssign.title} ({planToAssign.duration_weeks} Weeks)
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPlanToAssign(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--gym-text-muted, #94a3b8)', padding: 4, display: 'flex' }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmitAssign} style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  Select Athlete *
                </label>
                <select
                  className="filter-input-search"
                  style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                  value={assignForm.member_id}
                  onChange={(e) => setAssignForm({ ...assignForm, member_id: e.target.value })}
                  required
                >
                  <option value="">-- Choose Available Athlete --</option>
                  {assignedAthletes.map((a) => {
                    const activeAssign = activeAssignmentByMemberId[String(a.member_id)];
                    return (
                      <option key={a.member_id} value={a.member_id} disabled={Boolean(activeAssign)}>
                        {a.name} ({a.email || a.member_code || 'Athlete'}){activeAssign ? ` — Already assigned: ${activeAssign.plan?.title || 'Active Program'}` : ''}
                      </option>
                    );
                  })}
                </select>
                {assignedAthletes.length === 0 ? (
                  <span style={{ fontSize: 11, color: '#ef4444', marginTop: 4, display: 'block' }}>
                    No mentored athletes assigned to you yet. Reception or Admin assigns athletes in Trainer Management.
                  </span>
                ) : assignedAthletes.every((a) => Boolean(activeAssignmentByMemberId[String(a.member_id)])) ? (
                  <span style={{ fontSize: 11.5, color: '#f59e0b', marginTop: 6, display: 'block', fontWeight: 600 }}>
                    All your mentored athletes currently have an active workout program. End an athlete&apos;s current program in &quot;Active Routine Assignments&quot; before assigning another one.
                  </span>
                ) : (
                  <span style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', marginTop: 4, display: 'block' }}>
                    Athletes with an active workout program cannot be assigned a second program until their current one finishes.
                  </span>
                )}
              </div>

              <div>
                <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  <Icons.Calendar size={13} color="#ff7a00" />
                  <span>Program Start Date *</span>
                </label>
                <input
                  type="date"
                  className="filter-input-search"
                  style={{ width: '100%', height: 38, borderRadius: 8, fontSize: 13 }}
                  value={assignForm.start_date}
                  onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  Custom Coach Instructions & Routine Guidelines
                </label>
                <textarea
                  rows={3}
                  className="filter-input-search"
                  style={{ width: '100%', borderRadius: 8, fontSize: 13, padding: 8 }}
                  value={assignForm.custom_notes}
                  onChange={(e) => setAssignForm({ ...assignForm, custom_notes: e.target.value })}
                  placeholder="Focus on progressive overload on heavy compound days. Take 2-3 minutes rest between sets..."
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 10, borderTop: '1px solid var(--gym-border, #e2e8f0)', paddingTop: 14 }}>
                <button
                  type="button"
                  className="coach-btn-secondary"
                  onClick={() => setPlanToAssign(null)}
                  style={{ height: 36, padding: '0 16px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="coach-btn-primary"
                  disabled={isSubmittingAssign || !assignForm.member_id}
                  style={{ height: 36, padding: '0 20px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icons.Send size={13} />
                  <span>{isSubmittingAssign ? 'Sending Routine...' : 'Send Routine to Member'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════ */}
      {/* ─── MODAL: LOG WORKOUT SET (REUSING MEMBER PROGRESS) ───────── */}
      {/* ═══════════════════════════════════════════════════════════════ */}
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
            zIndex: 99999,
            padding: 16,
          }}
          onClick={() => setLoggingExercise(null)}
        >
          <div
            className="gym-modal-card"
            style={{
              width: '100%',
              maxWidth: 480,
              background: 'var(--gym-surface, #ffffff)',
              borderRadius: 16,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
              border: '1px solid var(--gym-border, #e2e8f0)',
              overflow: 'hidden',
              animation: 'trainerHubFadeIn 0.2s ease-out',
            }}
            onClick={(e) => e.stopPropagation()}
          >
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
                  <Icons.Activity size={16} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: 'var(--gym-text-primary, #0f172a)' }}>
                    Log Workout Set
                  </h3>
                  <div style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                    {loggingExercise.exercise?.name || loggingExercise.exercise_name || 'Movement'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLoggingExercise(null)}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--gym-text-muted, #94a3b8)', padding: 4, display: 'flex' }}
              >
                <Icons.X size={18} />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmitLogSet} style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                    Set Number *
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
                      ...(logModalErrors.set_number ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.set_number}
                    onChange={(e) => setLogForm({ ...logForm, set_number: e.target.value })}
                  />
                  <FieldError error={logModalErrors.set_number} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                    Reps Completed *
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
                      ...(logModalErrors.reps_completed ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.reps_completed}
                    onChange={(e) => setLogForm({ ...logForm, reps_completed: e.target.value })}
                  />
                  <FieldError error={logModalErrors.reps_completed} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                    Weight Used *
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
                      ...(logModalErrors.weight_used ? { borderColor: '#ef4444' } : {}),
                    }}
                    value={logForm.weight_used}
                    onChange={(e) => setLogForm({ ...logForm, weight_used: e.target.value })}
                  />
                  <FieldError error={logModalErrors.weight_used} />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                    Unit
                  </label>
                  <select
                    className="filter-input-search"
                    style={{ width: '100%', height: 36, borderRadius: 8, fontSize: 13 }}
                    value={logForm.weight_unit}
                    onChange={(e) => setLogForm({ ...logForm, weight_unit: e.target.value })}
                  >
                    <option value="kg">kg</option>
                    <option value="lbs">lbs</option>
                  </select>
                </div>
              </div>

              {/* Body Measurements */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 5 }}>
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
                  <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, marginBottom: 5 }}>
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
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  Perceived Effort (RPE 1 – 10)
                </label>
                <select
                  className="filter-input-search"
                  style={{ width: '100%', height: 36, borderRadius: 8, fontSize: 13 }}
                  value={logForm.rpe}
                  onChange={(e) => setLogForm({ ...logForm, rpe: Number(e.target.value) })}
                >
                  <option value="6">RPE 6 - Very Light (4+ reps in tank)</option>
                  <option value="7">RPE 7 - Moderate (3 reps in tank)</option>
                  <option value="8">RPE 8 - Challenging (2 reps in tank)</option>
                  <option value="9">RPE 9 - Heavy (1 rep in tank)</option>
                  <option value="10">RPE 10 - Max Effort (0 reps in tank)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 5 }}>
                  Athlete Performance Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g. Form felt crisp, ready for weight jump next session..."
                  className="filter-input-search"
                  style={{ width: '100%', height: 36, borderRadius: 8, fontSize: 13 }}
                  value={logForm.notes}
                  onChange={(e) => setLogForm({ ...logForm, notes: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8, borderTop: '1px solid var(--gym-border, #e2e8f0)', paddingTop: 14 }}>
                <button
                  type="button"
                  className="coach-btn-secondary"
                  onClick={() => setLoggingExercise(null)}
                  style={{ height: 36, padding: '0 16px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="coach-btn-primary"
                  disabled={isSubmittingLog}
                  style={{ height: 36, padding: '0 20px', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Icons.CheckCircle size={14} />
                  <span>{isSubmittingLog ? 'Recording Set...' : 'Save to Progress'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
