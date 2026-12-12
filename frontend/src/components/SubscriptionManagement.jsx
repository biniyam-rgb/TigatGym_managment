import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/useAuth';
import useDebounce from '../hooks/useDebounce';
import MembershipRenewModal from './MembershipRenewModal';
import ActionMenu from './ActionMenu';
import { TableSkeletonRows, CardGridSkeleton } from './SkeletonUI';

const Icons = {
  Refresh: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  ),
  Calendar: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  ),
  Snowflake: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="2" x2="12" y2="22" />
      <line x1="12" y1="8" x2="8" y2="6" />
      <line x1="12" y1="8" x2="16" y2="6" />
      <line x1="12" y1="16" x2="8" y2="18" />
      <line x1="12" y1="16" x2="16" y2="18" />
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="8" y1="12" x2="6" y2="8" />
      <line x1="8" y1="12" x2="6" y2="16" />
      <line x1="16" y1="12" x2="18" y2="8" />
      <line x1="16" y1="12" x2="18" y2="16" />
    </svg>
  ),
  ArrowRight: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  ),
  Pause: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="6" y="4" width="4" height="16" rx="1" />
      <rect x="14" y="4" width="4" height="16" rx="1" />
    </svg>
  ),
  Play: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="5 3 19 12 5 21 5 3" />
    </svg>
  ),
  CheckCircle: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  XCircle: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  Plus: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  ),
  Clock: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  AlertTriangle: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  Edit: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  ),
  Trash: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  ),
  Search: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Eye: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  PassCard: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
    </svg>
  ),
  Package: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m7.5 4.27 9 5.15" />
      <polyline points="21 8 21 16 12 21 3 16 3 8 12 3 21 8" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
};

export default function SubscriptionManagement({
  initialSearch = '',
  initialSubscriptionId = null,
  initialOpenRenew = false,
  initialNavToken = 0,
}) {
  const { hasRole, hasPermission, hasAnyPermission } = useAuth();
  const isOwner = hasRole('owner');
  const isStaff = isOwner || hasAnyPermission(['memberships.view', 'memberships.manage', 'memberships.cancel_plans']);
  const canManagePasses = isOwner || hasPermission('memberships.manage');
  const isOwnerOrAdmin = isOwner || hasPermission('memberships.cancel_plans');

  // Sub-tabs
  const [activeTab, setActiveTab] = useState('subscriptions'); // 'subscriptions' | 'plans'

  // Subscriptions state
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoadingSubs, setIsLoadingSubs] = useState(true);
  const [subsSearch, setSubsSearch] = useState(initialSearch || '');
  const debouncedSubsSearch = useDebounce(subsSearch, 250);
  const [subsStatusFilter, setSubsStatusFilter] = useState('');
  const [subsPlanFilter, setSubsPlanFilter] = useState('');
  const [subsPage, setSubsPage] = useState(1);
  const [subsMeta, setSubsMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const pendingRenewTargetRef = useRef({
    active: Boolean(initialOpenRenew && (initialSearch || initialSubscriptionId)),
    subscriptionId: initialSubscriptionId,
    search: initialSearch || '',
  });

  // Membership plans state
  const [plans, setPlans] = useState([]);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const [membersList, setMembersList] = useState([]);

  // Notifications
  const [notification, setNotification] = useState(null);

  // Modals state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [isRenewModalOpen, setIsRenewModalOpen] = useState(false);
  const [isFreezeModalOpen, setIsFreezeModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);

  const [selectedSub, setSelectedSub] = useState(null);
  const [detailSub, setDetailSub] = useState(null);
  const [selectedPlanForEdit, setSelectedPlanForEdit] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unfreezingId, setUnfreezingId] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  // Assign Form
  const [assignForm, setAssignForm] = useState({
    member_id: '',
    membership_plan_id: '',
    start_date: new Date().toISOString().split('T')[0],
    discount: '0',
    notes: '',
  });

  // Renew Form
  const [renewForm, setRenewForm] = useState({
    membership_plan_id: '',
    discount: '0',
    notes: '',
  });

  // Freeze Form
  const [freezeMinDate, setFreezeMinDate] = useState('');
  const [freezeForm, setFreezeForm] = useState({
    frozen_until: '',
    reason: '',
  });

  // Cancel Form
  const [cancelForm, setCancelForm] = useState({
    cancellation_reason: '',
    cancel_all_member_passes: true,
  });

  // Plan Form (Create/Edit)
  const [planForm, setPlanForm] = useState({
    name: '',
    description: '',
    price: '',
    duration_type: 'month',
    duration_value: '1',
    access_hours_type: 'all_day',
    has_trainer_access: false,
    has_class_access: false,
    max_class_bookings: '',
    is_active: true,
  });

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Fetch plans
  const fetchPlans = useCallback(async () => {
    setIsLoadingPlans(true);
    try {
      const res = await apiClient.getMembershipPlans();
      setPlans(res.data || []);
    } catch (err) {
      console.error('Failed to fetch membership plans:', err);
    } finally {
      setIsLoadingPlans(false);
    }
  }, []);

  // Fetch subscriptions
  const fetchSubscriptions = useCallback(async () => {
    setIsLoadingSubs(true);
    try {
      const params = {
        page: subsPage,
        per_page: 10,
      };
      if (subsSearch) params.search = subsSearch;
      if (subsStatusFilter) params.status = subsStatusFilter;
      if (subsPlanFilter) params.plan_id = subsPlanFilter;

      const res = await apiClient.getSubscriptions(params);
      setSubscriptions(res.data || []);
      if (res.meta) {
        setSubsMeta(res.meta);
      }
    } catch (err) {
      console.error('Failed to fetch subscriptions:', err);
      showNotification('error', 'Unable to retrieve subscriptions ledger.');
    } finally {
      setIsLoadingSubs(false);
    }
  }, [subsPage, subsSearch, subsStatusFilter, subsPlanFilter]);

  // Load plans once on mount (member picker loads lazily only when Assign Plan modal opens)
  useEffect(() => {
    let ignore = false;

    apiClient.getMembershipPlans()
      .then((res) => {
        if (!ignore) {
          setPlans(res.data || []);
          setIsLoadingPlans(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Failed to fetch membership plans:', err);
          setIsLoadingPlans(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  // Load subscriptions on search / filter / page changes
  useEffect(() => {
    let ignore = false;
    setTimeout(() => {
      if (!ignore) setIsLoadingSubs(true);
    }, 0);

    const params = {
      page: subsPage,
      per_page: 10,
    };
    if (debouncedSubsSearch) params.search = debouncedSubsSearch;
    if (subsStatusFilter) params.status = subsStatusFilter;
    if (subsPlanFilter) params.plan_id = subsPlanFilter;

    apiClient.getSubscriptions(params)
      .then((res) => {
        if (!ignore) {
          setSubscriptions(res.data || []);
          if (res.meta) setSubsMeta(res.meta);
          setIsLoadingSubs(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          console.error('Failed to fetch subscriptions:', err);
          setIsLoadingSubs(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [subsPage, debouncedSubsSearch, subsStatusFilter, subsPlanFilter]);

  // Selected plan calculation helper for Assign Modal
  const selectedAssignPlan = useMemo(() => {
    return plans.find(p => String(p.id) === String(assignForm.membership_plan_id));
  }, [plans, assignForm.membership_plan_id]);

  const assignTotalAmount = useMemo(() => {
    if (!selectedAssignPlan) return 0;
    const price = Number(selectedAssignPlan.price) || 0;
    const discount = Number(assignForm.discount) || 0;
    return Math.max(0, price - discount);
  }, [selectedAssignPlan, assignForm.discount]);

  // Freeze date calculation helper & presets
  const freezeDateInputRef = useRef(null);

  const freezeCalculation = useMemo(() => {
    if (!freezeForm.frozen_until) {
      return { days: 0, newEnd: selectedSub?.end_date || '—', formattedUntil: '—' };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const until = new Date(freezeForm.frozen_until + 'T00:00:00');
    const diffDays = Math.max(1, Math.round((until - today) / 86400000));

    let newEndFormatted = '—';
    if (selectedSub?.end_date) {
      const origEnd = new Date(selectedSub.end_date + 'T00:00:00');
      origEnd.setDate(origEnd.getDate() + diffDays);
      newEndFormatted = origEnd.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }

    const formattedUntil = until.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });

    return {
      days: diffDays,
      newEnd: newEndFormatted,
      formattedUntil,
    };
  }, [freezeForm.frozen_until, selectedSub]);

  const handleApplyFreezePreset = (days) => {
    const target = new Date();
    target.setDate(target.getDate() + days);
    setFreezeForm(prev => ({
      ...prev,
      frozen_until: target.toISOString().split('T')[0],
    }));
  };

  const handleApplyReasonChip = (reason) => {
    setFreezeForm(prev => {
      if (!prev.reason) return { ...prev, reason };
      if (prev.reason.includes(reason)) return prev;
      return { ...prev, reason: `${prev.reason}, ${reason}` };
    });
  };

  const handleOpenFreezeDatePicker = () => {
    if (freezeDateInputRef.current) {
      if (typeof freezeDateInputRef.current.showPicker === 'function') {
        try {
          freezeDateInputRef.current.showPicker();
        } catch {
          freezeDateInputRef.current.focus();
        }
      } else {
        freezeDateInputRef.current.focus();
      }
    }
  };

  // --- Handlers ---

  // 1. Assign Subscription (lazy-loads compact member list only when modal opens)
  const handleOpenAssignModal = () => {
    setFormErrors({});
    setAssignForm({
      member_id: membersList.length > 0 ? membersList[0].user_id : '',
      membership_plan_id: plans.length > 0 ? plans[0].id : '',
      start_date: new Date().toISOString().split('T')[0],
      discount: '0',
      notes: '',
    });
    setIsAssignModalOpen(true);

    if (isStaff && membersList.length === 0) {
      apiClient.getMembers({ compact: 1, per_page: 200 })
        .then((res) => {
          const list = res.data || [];
          setMembersList(list);
          if (list.length > 0) {
            setAssignForm((prev) => (prev.member_id ? prev : { ...prev, member_id: list[0].user_id }));
          }
        })
        .catch(console.error);
    }
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const payload = {
        member_id: Number(assignForm.member_id),
        membership_plan_id: Number(assignForm.membership_plan_id),
        start_date: assignForm.start_date,
        discount: Number(assignForm.discount) || 0,
        notes: assignForm.notes || undefined,
      };

      const res = await apiClient.createSubscription(payload);
      showNotification('success', res.message || 'Subscription assigned successfully!');
      setIsAssignModalOpen(false);
      fetchSubscriptions();
      fetchPlans();
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      } else {
        showNotification('error', err.message || 'Failed to assign subscription.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Renew Subscription
  const handleOpenRenewModal = useCallback((sub) => {
    setSelectedSub(sub);
    setFormErrors({});
    setRenewForm({
      membership_plan_id: sub.membership_plan_id || (sub.plan ? sub.plan.id : ''),
      discount: '0',
      notes: '',
    });
    setIsRenewModalOpen(true);
  }, []);

  // Direct targeted navigation from dashboard alerts / watchlist (pre-filters & opens renew modal)
  useEffect(() => {
    if (!initialNavToken && !initialSearch && !initialOpenRenew) return;
    const timer = setTimeout(() => {
      if (initialSearch) {
        setActiveTab('subscriptions');
        setSubsSearch(initialSearch);
        setSubsStatusFilter('');
        setSubsPlanFilter('');
        setSubsPage(1);
      }
      if (initialOpenRenew && (initialSearch || initialSubscriptionId)) {
        pendingRenewTargetRef.current = {
          active: true,
          subscriptionId: initialSubscriptionId,
          search: initialSearch || '',
        };
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [initialNavToken, initialSearch, initialSubscriptionId, initialOpenRenew]);

  useEffect(() => {
    const target = pendingRenewTargetRef.current;
    if (!target.active || isLoadingSubs || subscriptions.length === 0) return;

    const targetCodeOrName = String(target.search || '').trim().toLowerCase();
    const matchedSub =
      (target.subscriptionId
        ? subscriptions.find((s) => Number(s.id) === Number(target.subscriptionId))
        : null) ||
      (targetCodeOrName
        ? subscriptions.find(
            (s) =>
              s.member?.member_code?.toLowerCase() === targetCodeOrName ||
              s.member?.name?.toLowerCase() === targetCodeOrName
          )
        : null);

    if (!matchedSub) return;

    pendingRenewTargetRef.current.active = false;
    const timer = setTimeout(() => {
      handleOpenRenewModal(matchedSub);
    }, 0);
    return () => clearTimeout(timer);
  }, [subscriptions, isLoadingSubs, handleOpenRenewModal]);

  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSub) return;
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const payload = {
        membership_plan_id: Number(renewForm.membership_plan_id) || undefined,
        discount: Number(renewForm.discount) || 0,
        notes: renewForm.notes || undefined,
      };

      const res = await apiClient.renewSubscription(selectedSub.id, payload);
      showNotification('success', res.message || 'Subscription renewed successfully!');
      setIsRenewModalOpen(false);
      fetchSubscriptions();
      fetchPlans();
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      } else {
        showNotification('error', err.message || 'Failed to renew subscription.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Freeze Subscription
  const handleOpenFreezeModal = (sub) => {
    setSelectedSub(sub);
    setFormErrors({});
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    setFreezeMinDate(tomorrow.toISOString().split('T')[0]);

    // Default freeze date 14 days ahead
    const twoWeeksLater = new Date();
    twoWeeksLater.setDate(twoWeeksLater.getDate() + 14);

    setFreezeForm({
      frozen_until: twoWeeksLater.toISOString().split('T')[0],
      reason: '',
    });
    setIsFreezeModalOpen(true);
  };

  const handleFreezeSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSub) return;
    setIsSubmitting(true);
    setFormErrors({});

    try {
      await apiClient.freezeSubscription(selectedSub.id, freezeForm);
      showNotification(
        'success',
        `❄️ Membership pass for ${selectedSub.member?.name || 'Member'} (${selectedSub.member?.member_code || 'ID'}) frozen until ${freezeForm.frozen_until}. Expiration extended!`
      );
      setIsFreezeModalOpen(false);
      fetchSubscriptions();
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      } else {
        showNotification('error', `⚠️ Failed to freeze pass: ${err.message || 'Unknown error'}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Instant 1-Click Unfreeze Subscription (No browser popup dialog, just like Check In)
  const handleUnfreeze = async (sub) => {
    if (!sub) return;
    setUnfreezingId(sub.id);
    try {
      await apiClient.unfreezeSubscription(sub.id);
      showNotification(
        'success',
        `✓ Membership pass for ${sub.member?.name || 'Member'} (${sub.member?.member_code || 'ID'}) has been unfrozen and reactivated!`
      );
      fetchSubscriptions();
    } catch (err) {
      showNotification('error', `⚠️ Failed to unfreeze pass: ${err.message || 'Unknown error'}`);
    } finally {
      setUnfreezingId(null);
    }
  };

  // 5. Cancel Subscription
  const handleOpenCancelModal = (sub) => {
    setSelectedSub(sub);
    setFormErrors({});
    setCancelForm({ cancellation_reason: '', cancel_all_member_passes: true });
    setIsCancelModalOpen(true);
  };

  const handleCancelSubmit = async (e) => {
    e.preventDefault();
    if (!selectedSub) return;
    setIsSubmitting(true);
    setFormErrors({});

    try {
      const res = await apiClient.cancelSubscription(selectedSub.id, cancelForm);
      showNotification('success', res.message || 'Subscription cancelled.');
      setIsCancelModalOpen(false);
      fetchSubscriptions();
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      } else {
        showNotification('error', err.message || 'Failed to cancel subscription.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // 6. Plan Create / Edit
  const handleOpenCreatePlanModal = () => {
    setSelectedPlanForEdit(null);
    setFormErrors({});
    setPlanForm({
      name: '',
      description: '',
      price: '',
      duration_type: 'month',
      duration_value: '1',
      access_hours_type: 'all_day',
      has_trainer_access: false,
      has_class_access: false,
      max_class_bookings: '',
      is_active: true,
    });
    setIsPlanModalOpen(true);
  };

  const handleOpenEditPlanModal = (plan) => {
    setSelectedPlanForEdit(plan);
    setFormErrors({});
    const durVal = Number(plan.duration_value || 1);
    let mappedDurationType = plan.duration_type || 'month';
    if (mappedDurationType === 'month' && durVal === 3) {
      mappedDurationType = '3_months';
    } else if (mappedDurationType === 'month' && durVal === 6) {
      mappedDurationType = '6_months';
    }

    setPlanForm({
      name: plan.name,
      description: plan.description || '',
      price: String(plan.price),
      duration_type: mappedDurationType,
      duration_value: String(durVal),
      access_hours_type: plan.access_hours_type || 'all_day',
      has_trainer_access: Boolean(plan.has_trainer_access),
      has_class_access: Boolean(plan.has_class_access),
      max_class_bookings: plan.max_class_bookings ? String(plan.max_class_bookings) : '',
      is_active: Boolean(plan.is_active),
    });
    setIsPlanModalOpen(true);
  };

  const handlePlanSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormErrors({});

    try {
      let apiDurationType = planForm.duration_type;
      let apiDurationValue = Number(planForm.duration_value);
      if (apiDurationType === '3_months') {
        apiDurationType = 'month';
        apiDurationValue = 3;
      } else if (apiDurationType === '6_months') {
        apiDurationType = 'month';
        apiDurationValue = 6;
      }

      const payload = {
        name: planForm.name,
        description: planForm.description || null,
        price: Number(planForm.price),
        duration_type: apiDurationType,
        duration_value: apiDurationValue,
        access_hours_type: planForm.access_hours_type,
        has_trainer_access: Boolean(planForm.has_trainer_access),
        has_class_access: Boolean(planForm.has_class_access),
        max_class_bookings: planForm.max_class_bookings ? Number(planForm.max_class_bookings) : null,
        is_active: Boolean(planForm.is_active),
      };

      if (selectedPlanForEdit) {
        await apiClient.updateMembershipPlan(selectedPlanForEdit.id, payload);
        showNotification('success', `Plan '${payload.name}' updated successfully.`);
      } else {
        await apiClient.createMembershipPlan(payload);
        showNotification('success', `Plan '${payload.name}' created successfully.`);
      }

      setIsPlanModalOpen(false);
      fetchPlans();
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      } else {
        showNotification('error', err.message || 'Failed to save plan.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Delete Plan
  const handleDeletePlan = async (plan) => {
    if (!window.confirm(`Delete or archive '${plan.name}'?`)) return;
    try {
      const res = await apiClient.deleteMembershipPlan(plan.id);
      showNotification('success', res.message || 'Plan removed.');
      fetchPlans();
    } catch (err) {
      showNotification('error', err.message || 'Failed to remove plan.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Toast Notification */}
      {notification && (
        <div
          style={{
            padding: '12px 20px',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: notification.type === 'success' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
            color: notification.type === 'success' ? '#10b981' : '#f87171',
            border: `1px solid ${notification.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {notification.type === 'success' ? <Icons.CheckCircle size={17} /> : <Icons.AlertTriangle size={17} />}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: 16 }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Top Controls & Navigation Bar */}
      <div
        className="dashboard-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          padding: '14px 20px',
        }}
      >
        {/* Sub-Tabs: Subscriptions vs Plans */}
        <div className="subs-tab-container">
          <button
            type="button"
            onClick={() => setActiveTab('subscriptions')}
            className={`subs-tab-btn ${activeTab === 'subscriptions' ? 'active' : ''}`}
          >
            <Icons.PassCard size={15} />
            <span>{isStaff ? 'Member Passes & Subscriptions' : 'My Membership Passes'}</span>
            <span className="subs-tab-count">
              {subsMeta.total || subscriptions.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('plans')}
            className={`subs-tab-btn ${activeTab === 'plans' ? 'active' : ''}`}
          >
            <Icons.Package size={15} />
            <span>{isStaff ? 'Membership Packages Catalog' : 'Available Gym Packages'}</span>
            <span className="subs-tab-count">
              {plans.length}
            </span>
          </button>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {canManagePasses && activeTab === 'subscriptions' && (
            <button
              type="button"
              className="subs-btn-cta-primary"
              onClick={handleOpenAssignModal}
            >
              <Icons.Plus size={15} />
              <span>Assign Membership</span>
            </button>
          )}
          {isOwnerOrAdmin && activeTab === 'plans' && (
            <button
              type="button"
              className="subs-btn-cta-primary"
              onClick={handleOpenCreatePlanModal}
            >
              <Icons.Plus size={15} />
              <span>Create New Package</span>
            </button>
          )}
        </div>
      </div>

      {/* VIEW 1: Subscriptions Ledger */}
      {activeTab === 'subscriptions' && (
        <>
          {/* Filters Bar */}
          <div
            className="dashboard-card"
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              alignItems: 'center',
              padding: '14px 20px',
            }}
          >
            {/* Search Input */}
            <div className="search-bar-wrapper" style={{ flex: '1 1 240px', position: 'relative' }}>
              <input
                type="text"
                className="form-input search-input-field"
                placeholder="Search member ID, name, phone, package..."
                value={subsSearch}
                onChange={(e) => {
                  setSubsSearch(e.target.value);
                  setSubsPage(1);
                }}
                style={{
                  paddingLeft: 36,
                  paddingRight: subsSearch ? 34 : 14,
                  width: '100%',
                  height: 42,
                  minHeight: 42,
                  boxSizing: 'border-box',
                  fontSize: 13.5,
                  borderRadius: 8,
                }}
              />
              {subsSearch && (
                <button
                  type="button"
                  onClick={() => { setSubsSearch(''); setSubsPage(1); }}
                  style={{
                    position: 'absolute',
                    right: 10,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--gym-text-muted, #94a3b8)',
                    fontSize: 15,
                    padding: '4px 6px',
                    borderRadius: 4,
                    lineHeight: 1,
                  }}
                  title="Clear search"
                >
                  ✕
                </button>
              )}
              <span
                className="search-bar-icon"
                style={{
                  position: 'absolute',
                  left: 12,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  alignItems: 'center',
                  pointerEvents: 'none',
                }}
              >
                <Icons.Search size={15} />
              </span>
            </div>

            {/* Status Filter */}
            <select
              className="form-input"
              value={subsStatusFilter}
              onChange={(e) => {
                setSubsStatusFilter(e.target.value);
                setSubsPage(1);
              }}
              style={{
                flex: '0 1 160px',
                height: 42,
                minHeight: 42,
                boxSizing: 'border-box',
                fontSize: 13.5,
                borderRadius: 8,
              }}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="frozen">Frozen</option>
              <option value="expired">Expired</option>
              <option value="cancelled">Cancelled</option>
            </select>

            {/* Plan Filter */}
            <select
              className="form-input"
              value={subsPlanFilter}
              onChange={(e) => {
                setSubsPlanFilter(e.target.value);
                setSubsPage(1);
              }}
              style={{
                flex: '0 1 180px',
                height: 42,
                minHeight: 42,
                boxSizing: 'border-box',
                fontSize: 13.5,
                borderRadius: 8,
              }}
            >
              <option value="">All Packages</option>
              {plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {(subsSearch || subsStatusFilter || subsPlanFilter) && (
              <button
                type="button"
                className="subs-page-btn"
                onClick={() => {
                  setSubsSearch('');
                  setSubsStatusFilter('');
                  setSubsPlanFilter('');
                  setSubsPage(1);
                }}
                style={{
                  height: 42,
                  minHeight: 42,
                  padding: '0 14px',
                  boxSizing: 'border-box',
                  borderRadius: 8,
                }}
              >
                <Icons.XCircle size={14} />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Subscriptions Table */}
          <div className="subs-table-wrapper">
            <div className="table-responsive">
              <table className="subs-dense-table">
                <thead>
                  <tr>
                    <th style={{ width: '115px' }}>
                      Member ID
                      <span className="subs-th-sub">Permanent Code</span>
                    </th>
                    <th style={{ width: '150px' }}>
                      Member Name
                      <span className="subs-th-sub">Full Name</span>
                    </th>
                    <th style={{ width: '150px' }}>
                      Membership Plan
                      <span className="subs-th-sub">Package & Features</span>
                    </th>
                    <th style={{ width: '150px' }}>
                      Coverage Period
                      <span className="subs-th-sub">Start → End Date</span>
                    </th>
                    <th style={{ width: '95px' }}>
                      Status
                      <span className="subs-th-sub">Live State</span>
                    </th>
                    <th style={{ width: '95px' }}>
                      Days Left
                      <span className="subs-th-sub">Remaining</span>
                    </th>
                    <th style={{ width: '115px' }}>
                      Price (ETB)
                      <span className="subs-th-sub">Rate & Promo</span>
                    </th>
                    <th style={{ width: '140px', textAlign: 'right' }}>
                      Actions
                      <span className="subs-th-sub">Quick Manage</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingSubs ? (
                    <TableSkeletonRows rows={7} columns={8} />
                  ) : subscriptions.length === 0 ? (
                    <tr>
                      <td colSpan="8" style={{ textAlign: 'center', padding: '48px 0' }}>
                        <div style={{ fontSize: 36, marginBottom: 8 }}>📋</div>
                        <div className="subs-empty-title" style={{ fontSize: 16, fontWeight: 700 }}>No subscriptions found</div>
                        <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
                          {subsSearch || subsStatusFilter || subsPlanFilter
                            ? 'Try clearing filters to see more results.'
                            : 'Assign a member pass to begin tracking subscriptions.'}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    subscriptions.map((sub) => {
                      const isActive = sub.status === 'active';
                      const isFrozen = sub.status === 'frozen';
                      const isExpired = sub.status === 'expired';
                      const isCancelled = sub.status === 'cancelled';

                      return (
                        <tr key={sub.id}>
                          {/* Member ID */}
                          <td>
                            <button
                              type="button"
                              className="member-cell-clickable"
                              onClick={() => setDetailSub(sub)}
                              title="Click member to view subscription details"
                            >
                              <span className="subs-pass-id-badge">
                                {sub.member?.member_code || (sub.member?.id ? `TG-${String(sub.member.id).padStart(4, '0')}` : '—')}
                              </span>
                            </button>
                          </td>

                          {/* Member Name (Clickable for Subscription Details) */}
                          <td>
                            <button
                              type="button"
                              className="member-cell-clickable"
                              onClick={() => setDetailSub(sub)}
                              title="Click member to view subscription details"
                            >
                              <span className="subs-member-name-text" style={{ fontSize: 13.5, fontWeight: 700 }}>
                                {sub.member?.name || 'Unknown Member'}
                              </span>
                            </button>
                          </td>

                          {/* Plan */}
                          <td>
                            <div className="subs-plan-name" style={{ fontWeight: 700, fontSize: 13 }}>
                              {sub.plan?.name || 'Standard Package'}
                            </div>
                            <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                              {sub.plan?.has_trainer_access && (
                                <span className="subs-feature-chip subs-chip-pt">
                                  PT Included
                                </span>
                              )}
                              {sub.plan?.has_class_access && (
                                <span className="subs-feature-chip subs-chip-class">
                                  Classes
                                </span>
                              )}
                              {sub.plan?.duration_value && (
                                <span className="subs-feature-chip subs-chip-duration">
                                  {sub.plan.duration_value} {sub.plan.duration_type}{sub.plan.duration_value > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Validity */}
                          <td>
                            <div className="subs-validity-text" style={{ fontSize: 12.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>{sub.start_date}</span>
                              <span style={{ color: '#ff7a00', opacity: 0.8 }}>→</span>
                              <span>{sub.end_date}</span>
                            </div>
                            {isFrozen && sub.frozen_until ? (
                              <div style={{ fontSize: 11, color: '#38bdf8', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <span>❄️ Frozen until {sub.frozen_until}</span>
                              </div>
                            ) : (
                              <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 1 }}>
                                Valid coverage
                              </div>
                            )}
                          </td>

                          {/* Status */}
                          <td>
                            <span className={`subs-status-pill status-${sub.status}`}>
                              <span className="status-dot" />
                              <span>{sub.status}</span>
                            </span>
                          </td>

                          {/* Days Left */}
                          <td>
                            {isActive ? (
                              <span className={`subs-days-pill ${sub.days_remaining <= 5 ? 'days-critical' : sub.days_remaining <= 10 ? 'days-warning' : 'days-ok'}`}>
                                <Icons.Clock size={11} />
                                <span>{sub.days_remaining} {sub.days_remaining === 1 ? 'day' : 'days'}</span>
                              </span>
                            ) : isFrozen ? (
                              <span className="subs-days-pill days-frozen">
                                <Icons.Pause size={11} />
                                <span>On Hold</span>
                              </span>
                            ) : (
                              <span className="subs-days-pill days-expired">
                                <Icons.AlertTriangle size={11} />
                                <span>Expired</span>
                              </span>
                            )}
                          </td>

                          {/* Price */}
                          <td>
                            <div className="subs-price-text" style={{ fontWeight: 800, fontSize: 13.5 }}>
                              {Number(sub.total_amount).toLocaleString()} <span style={{ fontSize: 11, fontWeight: 700, color: '#ff7a00' }}>{sub.currency || 'ETB'}</span>
                            </div>
                            {Number(sub.discount) > 0 ? (
                              <div className="subs-discount-chip">
                                -{Number(sub.discount).toLocaleString()} ETB promo
                              </div>
                            ) : (
                              <div style={{ fontSize: 10.5, color: '#64748b', marginTop: 1 }}>Standard rate</div>
                            )}
                          </td>

                          {/* 3-Dot Action Menu */}
                          <td style={{ textAlign: 'right' }}>
                            <ActionMenu
                              ariaLabel={`Actions for ${sub.member?.name || 'subscription'}`}
                              title="Membership Actions"
                              items={[
                                {
                                  id: 'details',
                                  label: 'View Pass Details',
                                  icon: <Icons.Eye size={14} />,
                                  onClick: () => setDetailSub(sub),
                                },
                                canManagePasses && (isActive || isExpired || isCancelled) && {
                                  id: 'renew',
                                  label: 'Renew Subscription',
                                  icon: <Icons.Refresh size={14} />,
                                  tone: 'primary',
                                  onClick: () => handleOpenRenewModal(sub),
                                },
                                canManagePasses && isActive && {
                                  id: 'freeze',
                                  label: 'Freeze Pass',
                                  icon: <Icons.Pause size={14} />,
                                  tone: 'warning',
                                  onClick: () => handleOpenFreezeModal(sub),
                                },
                                canManagePasses && isFrozen && {
                                  id: 'unfreeze',
                                  label: unfreezingId === sub.id ? 'Unfreezing...' : 'Unfreeze Pass',
                                  icon: <Icons.Play size={14} />,
                                  tone: 'success',
                                  disabled: unfreezingId === sub.id,
                                  onClick: () => handleUnfreeze(sub),
                                },
                                isOwnerOrAdmin && (isActive || isFrozen) && {
                                  id: 'cancel',
                                  label: 'Cancel Pass',
                                  icon: <Icons.XCircle size={14} />,
                                  tone: 'danger',
                                  dividerBefore: true,
                                  onClick: () => handleOpenCancelModal(sub),
                                },
                              ]}
                            />
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination: 10 members per page */}
            {subsMeta.total > 0 && (
              <div className="subs-pagination-bar">
                <div>
                  Showing <strong>{(subsMeta.current_page - 1) * 10 + 1}</strong> to{' '}
                  <strong>{Math.min(subsMeta.current_page * 10, subsMeta.total)}</strong> of{' '}
                  <strong style={{ color: '#ff7a00' }}>{subsMeta.total}</strong> members
                  {subsMeta.last_page > 1 && (
                    <span style={{ marginLeft: 8, opacity: 0.8 }}>
                      (Page {subsMeta.current_page} of {subsMeta.last_page})
                    </span>
                  )}
                </div>
                {subsMeta.last_page > 1 && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={subsPage <= 1}
                      onClick={() => setSubsPage((p) => Math.max(1, p - 1))}
                    >
                      ← Prev
                    </button>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={subsPage >= subsMeta.last_page}
                      onClick={() => setSubsPage((p) => Math.min(subsMeta.last_page, p + 1))}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}

      {/* VIEW 2: Membership Packages Catalog */}
      {activeTab === 'plans' && (
        <div>
          {isLoadingPlans ? (
            <CardGridSkeleton count={6} columnsMin={290} heroHeight={0} />
          ) : plans.length === 0 ? (
            <div className="dashboard-card" style={{ textAlign: 'center', padding: '60px 0' }}>
              <div style={{ fontSize: 44, marginBottom: 12 }}>📦</div>
              <h3 className="subs-empty-heading" style={{ marginBottom: 6 }}>No Membership Packages Configured</h3>
              <p style={{ color: '#64748b', maxWidth: 420, margin: '0 auto 20px auto', fontSize: 13 }}>
                Configure TIGAT GYM monthly, quarterly, or annual packages in Ethiopian Birr.
              </p>
              {isOwnerOrAdmin && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleOpenCreatePlanModal}
                >
                  Create First Package
                </button>
              )}
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 20,
              }}
            >
              {plans.map((plan) => {
                const isActive = plan.is_active;

                return (
                  <div
                    key={plan.id}
                    className="dashboard-card"
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: 24,
                      position: 'relative',
                      border: isActive ? '1px solid rgba(255, 138, 0, 0.25)' : '1px solid rgba(255, 255, 255, 0.08)',
                      transition: 'border-color 0.2s, transform 0.2s',
                    }}
                  >
                    <div>
                      {/* Top Header: Name & Status */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                        <div>
                          <h4 className="subs-plan-card-title" style={{ fontSize: 17, fontWeight: 700, margin: 0 }}>
                            {plan.name}
                          </h4>
                          <span style={{ fontSize: 12, color: '#ff8a00', fontFamily: 'monospace' }}>
                            {plan.slug}
                          </span>
                        </div>

                        <span
                          className="badge"
                          style={{
                            background: isActive ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                            color: isActive ? '#10b981' : '#f87171',
                            border: `1px solid ${isActive ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
                          }}
                        >
                          {isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      {/* Pricing Banner */}
                      <div className="subs-price-banner" style={{ margin: '16px 0', padding: '12px 16px', borderRadius: 8, border: '1px solid rgba(255, 138, 0, 0.2)' }}>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                          <span style={{ fontSize: 28, fontWeight: 800, color: '#ff8a00' }}>
                            {Number(plan.price).toLocaleString()}
                          </span>
                          <span style={{ fontSize: 14, color: '#94a3b8', fontWeight: 600 }}>
                            {plan.currency || 'ETB'}
                          </span>
                          <span style={{ fontSize: 13, color: '#64748b', marginLeft: 'auto' }}>
                            / {plan.duration_label || `${plan.duration_value} ${plan.duration_type}`}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p style={{ color: '#64748b', fontSize: 13, minHeight: 40, lineHeight: 1.5, marginBottom: 16 }}>
                        {plan.description || 'Access to modern strength training, cardio floor, and locker facilities.'}
                      </p>

                      {/* Perks Checklist */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
                        <div className="subs-perk-item" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                          <span style={{ color: '#10b981' }}>✓</span>
                          <span>
                            Access Hours: <strong className="subs-strong-text" style={{ textTransform: 'capitalize' }}>{plan.access_hours_type?.replace('_', ' ') || 'All Day'}</strong>
                          </span>
                        </div>

                        <div className="subs-perk-item" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                          <span style={{ color: plan.has_trainer_access ? '#10b981' : '#64748b' }}>
                            {plan.has_trainer_access ? '✓' : '✕'}
                          </span>
                          <span>
                            {plan.has_trainer_access ? 'Personal Trainer Consultation' : 'No Personal Trainer'}
                          </span>
                        </div>

                        <div className="subs-perk-item" style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                          <span style={{ color: plan.has_class_access ? '#10b981' : '#64748b' }}>
                            {plan.has_class_access ? '✓' : '✕'}
                          </span>
                          <span>
                            {plan.has_class_access
                              ? `Group Classes (${plan.max_class_bookings ? `${plan.max_class_bookings} bookings` : 'Unlimited'})`
                              : 'No Fitness Classes'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Footer: Active Subscriptions & Admin Actions */}
                    <div style={{ borderTop: '1px solid #1a1f2c', paddingTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 12, color: '#64748b' }}>
                        {plan.active_subscribers_count ?? 0} active subscribers
                      </span>

                      {isOwnerOrAdmin && (
                        <ActionMenu
                          ariaLabel={`Actions for ${plan.name}`}
                          title="Plan Actions"
                          items={[
                            {
                              id: 'edit-plan',
                              label: 'Edit Plan Package',
                              icon: <Icons.Edit size={14} />,
                              onClick: () => handleOpenEditPlanModal(plan),
                            },
                            {
                              id: 'archive-plan',
                              label: 'Archive Plan',
                              icon: <Icons.Trash size={14} />,
                              tone: 'danger',
                              dividerBefore: true,
                              onClick: () => handleDeletePlan(plan),
                            },
                          ]}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* --- MODAL 0: Subscription & Member Details --- */}
      {detailSub && (
        <div className="modal-backdrop" onClick={() => setDetailSub(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.PassCard size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">
                    {detailSub.member?.name || 'Member'} — Subscription Details
                  </h3>
                  <div className="renew-header-sub">
                    Pass <strong>{detailSub.subscription_number || `#${detailSub.id}`}</strong> •{' '}
                    <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>{detailSub.status}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDetailSub(null)}
                aria-label="Close subscription details modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="pay-detail-grid">
              <div className="pay-detail-box">
                <h4 className="pay-detail-box-title">Member Information</h4>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Full Name</span>
                  <span className="pay-detail-val">{detailSub.member?.name || '—'}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Member Code</span>
                  <span className="pay-detail-val" style={{ fontFamily: 'monospace', color: '#ff8a00' }}>
                    {detailSub.member?.member_code || (detailSub.member?.id ? `TG-${String(detailSub.member.id).padStart(4, '0')}` : '—')}
                  </span>
                </div>
                {detailSub.member?.phone && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Phone</span>
                    <span className="pay-detail-val">{detailSub.member.phone}</span>
                  </div>
                )}
                {detailSub.member?.email && !detailSub.member.email.endsWith('@members.tigatgym.com') && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Email</span>
                    <span className="pay-detail-val">{detailSub.member.email}</span>
                  </div>
                )}
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Package</span>
                  <span className="pay-detail-val">{detailSub.plan?.name || 'Standard Package'}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Perks Included</span>
                  <span className="pay-detail-val">
                    {[
                      detailSub.plan?.has_trainer_access ? 'PT Included' : null,
                      detailSub.plan?.has_class_access ? 'Group Classes' : null,
                    ].filter(Boolean).join(', ') || 'Gym Access'}
                  </span>
                </div>
              </div>

              <div className="pay-detail-box">
                <h4 className="pay-detail-box-title">Validity & Billing Summary</h4>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Coverage Dates</span>
                  <span className="pay-detail-val">{detailSub.start_date} → {detailSub.end_date}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Time Remaining</span>
                  <span className="pay-detail-val">
                    {detailSub.status === 'active'
                      ? `${detailSub.days_remaining ?? 0} days`
                      : detailSub.status === 'frozen'
                        ? `Frozen until ${detailSub.frozen_until || '—'}`
                        : detailSub.status}
                  </span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Package Price</span>
                  <span className="pay-detail-val">{Number(detailSub.price ?? detailSub.total_amount ?? 0).toLocaleString()} {detailSub.currency || 'ETB'}</span>
                </div>
                {Number(detailSub.discount) > 0 && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Promo Discount</span>
                    <span className="pay-detail-val" style={{ color: '#16a34a' }}>-{Number(detailSub.discount).toLocaleString()} {detailSub.currency || 'ETB'}</span>
                  </div>
                )}
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Total Billed</span>
                  <span className="pay-detail-val" style={{ color: '#ff7a00', fontSize: 15 }}>
                    {Number(detailSub.total_amount ?? 0).toLocaleString()} {detailSub.currency || 'ETB'}
                  </span>
                </div>
                {detailSub.cancellation_reason && (
                  <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 8, background: 'rgba(239, 68, 68, 0.08)', fontSize: 12 }}>
                    <span className="pay-detail-lbl" style={{ color: '#ef4444' }}>Cancellation Reason: </span>
                    <span style={{ fontWeight: 600 }}>{detailSub.cancellation_reason}</span>
                  </div>
                )}
                {detailSub.notes && (
                  <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 8, background: 'rgba(148, 163, 184, 0.1)', fontSize: 12 }}>
                    <span className="pay-detail-lbl" style={{ display: 'block', marginBottom: 2 }}>Notes:</span>
                    <span>{detailSub.notes}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="renew-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDetailSub(null)}>
                Close
              </button>
              {canManagePasses && ['active', 'expired', 'cancelled'].includes(detailSub.status) && (
                <button
                  type="button"
                  className="renew-btn-primary"
                  onClick={() => {
                    const target = detailSub;
                    setDetailSub(null);
                    handleOpenRenewModal(target);
                  }}
                >
                  <Icons.Refresh size={14} />
                  <span>Renew Pass</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL 1: Assign Subscription --- */}
      {isAssignModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsAssignModalOpen(false)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.Plus size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Assign Membership Pass</h3>
                  <div className="renew-header-sub">
                    Issue an active membership subscription & turnstile access
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsAssignModalOpen(false)}
                disabled={isSubmitting}
                aria-label="Close assign modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleAssignSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  {/* Member Selector */}
                  <div>
                    <label className="form-label">Gym Member *</label>
                    <select
                      className="form-input"
                      value={assignForm.member_id}
                      onChange={(e) => setAssignForm({ ...assignForm, member_id: e.target.value })}
                      required
                    >
                      <option value="">-- Choose Member --</option>
                      {membersList.map((m) => (
                        <option key={m.user_id} value={m.user_id}>
                          {m.name} ({m.member_code}) — {m.phone || 'No Phone'}
                        </option>
                      ))}
                    </select>
                    {formErrors.member_id && (
                      <div style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>
                        {formErrors.member_id[0]}
                      </div>
                    )}
                  </div>

                  {/* Membership Plan Selector */}
                  <div>
                    <label className="form-label">Package Plan *</label>
                    <select
                      className="form-input"
                      value={assignForm.membership_plan_id}
                      onChange={(e) => setAssignForm({ ...assignForm, membership_plan_id: e.target.value })}
                      required
                    >
                      <option value="">-- Choose Plan --</option>
                      {plans.filter(p => p.is_active).map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {Number(p.price).toLocaleString()} {p.currency} ({p.duration_label})
                        </option>
                      ))}
                    </select>
                    {formErrors.membership_plan_id && (
                      <div style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>
                        {formErrors.membership_plan_id[0]}
                      </div>
                    )}
                  </div>

                  {/* Start Date */}
                  <div>
                    <label className="form-label">Start Date *</label>
                    <input
                      type="date"
                      className="form-input"
                      value={assignForm.start_date}
                      onChange={(e) => setAssignForm({ ...assignForm, start_date: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="modal-col">
                  {/* Internal Notes */}
                  <div>
                    <label className="form-label">Notes (Optional)</label>
                    <textarea
                      className="form-input"
                      rows="3"
                      placeholder="Promotion code, special requests, desk receipt notes..."
                      value={assignForm.notes}
                      onChange={(e) => setAssignForm({ ...assignForm, notes: e.target.value })}
                    ></textarea>
                  </div>

                  {/* Price Breakdown Banner */}
                  {selectedAssignPlan ? (
                    <div className="renew-summary-strip" style={{ marginTop: 'auto' }}>
                      <div>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>Package Price</div>
                        <div style={{ fontSize: 16, fontWeight: 700 }}>
                          {Number(selectedAssignPlan.price).toLocaleString()} ETB
                        </div>
                      </div>

                      <div className="renew-summary-total">
                        <div className="renew-summary-total-lbl">Net Payable Total</div>
                        <div className="renew-summary-total-val">
                          {assignTotalAmount.toLocaleString()} ETB
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="freeze-policy-note" style={{ marginTop: 'auto' }}>
                      Select a member and package tier on the left to preview the pass fee and net payable amount.
                    </div>
                  )}
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsAssignModalOpen(false)}
                  style={{ padding: '8px 16px', fontSize: 13 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Assigning...' : 'Confirm & Assign Pass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 2: Renew Subscription --- */}
      <MembershipRenewModal
        isOpen={Boolean(isRenewModalOpen && selectedSub)}
        onClose={() => setIsRenewModalOpen(false)}
        onSubmit={handleRenewSubmit}
        isSubmitting={isSubmitting}
        title="Renew Membership Pass"
        memberName={selectedSub?.member?.name || 'Member'}
        memberCode={selectedSub?.member?.member_code || `ID: ${selectedSub?.member_id || ''}`}
        currentPlanName={selectedSub?.plan?.name || ''}
        currentEndDate={selectedSub?.end_date || ''}
        isCurrentlyActive={Boolean(selectedSub?.is_active)}
        plans={plans.filter((p) => p.is_active !== false || String(p.id) === String(renewForm.membership_plan_id))}
        selectedPlanId={renewForm.membership_plan_id}
        onPlanChange={(planId) => setRenewForm({ ...renewForm, membership_plan_id: planId })}
        showDiscountInput
        discount={renewForm.discount}
        onDiscountChange={(discount) => setRenewForm({ ...renewForm, discount })}
        notes={renewForm.notes}
        onNotesChange={(notes) => setRenewForm({ ...renewForm, notes })}
        errorMessage={formErrors.membership_plan_id?.[0] || formErrors.discount?.[0] || ''}
        submitLabel="Confirm Renewal"
      />

      {/* --- MODAL 3: Wide Non-Scrollable Freeze Subscription Pass --- */}
      {isFreezeModalOpen && selectedSub && (
        <div className="modal-backdrop" onClick={() => setIsFreezeModalOpen(false)}>
          <div className="modal-card freeze-modal-card" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="freeze-header-badge">
                  <Icons.Snowflake size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Freeze Membership Pass</h3>
                  <div className="renew-header-sub">
                    <strong>{selectedSub.member?.name || 'Member'}</strong>
                    <span className="renew-code-pill">
                      {selectedSub.member?.member_code || `ID: ${selectedSub.member_id}`}
                    </span>
                    <span>• Temporary Hold</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsFreezeModalOpen(false)}
                disabled={isSubmitting}
                aria-label="Close freeze modal"
                title="Close"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleFreezeSubmit}>
              {/* 1-Line Member & Plan Info Bar */}
              <div className="freeze-member-bar">
                <span>
                  Active Package: <strong>{selectedSub.plan?.name || 'Membership Package'}</strong>
                </span>
                <span>
                  Current Expiry: <strong style={{ color: '#E67C00' }}>{selectedSub.end_date || '—'}</strong>
                </span>
              </div>

              <div className="freeze-layout-grid">
                {/* Left Column: Freeze Schedule & Extension Preview */}
                <div className="freeze-col">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label className="freeze-input-label" style={{ marginBottom: 0 }}>Freeze Until (Date) *</label>
                      <div className="freeze-presets-row">
                        {[
                          { label: '7d', days: 7 },
                          { label: '14d', days: 14 },
                          { label: '21d', days: 21 },
                          { label: '30d', days: 30 },
                        ].map((preset) => (
                          <button
                            key={preset.days}
                            type="button"
                            className={`freeze-preset-btn ${freezeCalculation.days === preset.days ? 'active' : ''}`}
                            onClick={() => handleApplyFreezePreset(preset.days)}
                          >
                            +{preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="freeze-date-input-wrap" onClick={handleOpenFreezeDatePicker}>
                      <span className="freeze-calendar-icon">
                        <Icons.Calendar size={15} />
                      </span>
                      <input
                        ref={freezeDateInputRef}
                        type="date"
                        className="freeze-date-input"
                        style={{ height: 42 }}
                        min={freezeMinDate}
                        value={freezeForm.frozen_until}
                        onChange={(e) => setFreezeForm({ ...freezeForm, frozen_until: e.target.value })}
                        required
                      />
                    </div>

                    <div className="freeze-date-hint" style={{ marginTop: 6 }}>
                      <Icons.Calendar size={12} />
                      <span>Access pauses until <strong>{freezeCalculation.formattedUntil}</strong></span>
                    </div>

                    {formErrors.frozen_until && (
                      <div style={{ color: '#ef4444', fontSize: 11.5, marginTop: 4, fontWeight: 600 }}>
                        {formErrors.frozen_until[0]}
                      </div>
                    )}
                  </div>

                  {/* Extension Visualizer */}
                  <div className="renew-timeline-box" style={{ marginTop: 'auto' }}>
                    <div className="renew-timeline-col">
                      <span className="renew-timeline-lbl">Current Expiry</span>
                      <span className="renew-timeline-date">{selectedSub.end_date || '—'}</span>
                    </div>
                    <span className="freeze-ext-pill">+{freezeCalculation.days}d Extended</span>
                    <div className="renew-timeline-col end">
                      <span className="renew-timeline-lbl">New Expiry</span>
                      <span className="renew-timeline-date" style={{ color: '#10b981' }}>
                        {freezeCalculation.newEnd}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right Column: Freeze Reason & Policy */}
                <div className="freeze-col">
                  <div style={{ display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <label className="freeze-input-label" style={{ marginBottom: 0 }}>Freeze Reason *</label>
                      <div className="freeze-reasons-wrap">
                        {['Medical', 'Travel', 'Study', 'Personal'].map((chip) => (
                          <button
                            key={chip}
                            type="button"
                            className="freeze-reason-chip"
                            onClick={() => handleApplyReasonChip(chip)}
                          >
                            {chip}
                          </button>
                        ))}
                      </div>
                    </div>

                    <textarea
                      className="freeze-textarea"
                      rows="4"
                      placeholder="Work travel abroad, medical recovery, personal request..."
                      value={freezeForm.reason}
                      onChange={(e) => setFreezeForm({ ...freezeForm, reason: e.target.value })}
                      required
                    ></textarea>

                    {formErrors.reason && (
                      <div style={{ color: '#ef4444', fontSize: 11.5, marginTop: 4, fontWeight: 600 }}>
                        {formErrors.reason[0]}
                      </div>
                    )}
                  </div>

                  <div className="freeze-policy-note">
                    Turnstile entry is temporarily paused while frozen, and the unused pass validity automatically extends by <strong>{freezeCalculation.days} days</strong>.
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsFreezeModalOpen(false)}
                  disabled={isSubmitting}
                  style={{ padding: '8px 16px', fontSize: 13 }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isSubmitting}
                >
                  <Icons.Pause size={13} />
                  <span>{isSubmitting ? 'Freezing...' : `Freeze Pass (+${freezeCalculation.days}d)`}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 4: Cancel Subscription --- */}
      {isCancelModalOpen && selectedSub && (
        <div className="modal-backdrop" onClick={() => setIsCancelModalOpen(false)}>
          <div className="modal-card modal-wide-md" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div
                  className="renew-header-icon"
                  style={{
                    background: 'rgba(239, 68, 68, 0.14)',
                    borderColor: 'rgba(239, 68, 68, 0.3)',
                    color: '#ef4444',
                  }}
                >
                  <Icons.AlertTriangle size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title" style={{ color: '#ef4444' }}>Cancel Membership Pass</h3>
                  <div className="renew-header-sub">
                    <strong>{selectedSub.member?.name || 'Member'}</strong>
                    <span className="renew-code-pill">
                      {selectedSub.member?.member_code || selectedSub.subscription_number}
                    </span>
                    <span>• Revokes Pass Access Only</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsCancelModalOpen(false)}
                disabled={isSubmitting}
                aria-label="Close cancel modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCancelSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  <div
                    style={{
                      background: 'rgba(239, 68, 68, 0.08)',
                      border: '1px solid rgba(239, 68, 68, 0.28)',
                      borderRadius: 10,
                      padding: '12px 14px',
                      fontSize: 12.5,
                      lineHeight: 1.5,
                    }}
                  >
                    <div style={{ fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>
                      Immediate Pass Termination (Audited)
                    </div>
                    This ends active pass <strong>{selectedSub.subscription_number}</strong> ({selectedSub.plan?.name || 'Membership'}) and blocks turnstile check-in. The member&apos;s profile and history stay intact for future renewal.
                  </div>

                  <div>
                    <label className="form-label" style={{ fontSize: 12, fontWeight: 700, marginBottom: 6, display: 'block' }}>
                      Quick Cancellation Reasons
                    </label>
                    <div className="modal-chip-row">
                      {['Relocation', 'Refund requested', 'Schedule change', 'Duplicate pass', 'Policy violation'].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          className={`modal-chip danger ${cancelForm.cancellation_reason === chip ? 'active' : ''}`}
                          onClick={() => setCancelForm({ ...cancelForm, cancellation_reason: chip })}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-col">
                  <label className="form-label" style={{ fontSize: 12, fontWeight: 700, marginBottom: 0 }}>
                    Audit Cancellation Reason *
                  </label>
                  <textarea
                    className="form-input"
                    rows="4"
                    style={{ minHeight: 112, resize: 'none' }}
                    placeholder="Relocation, refund requested, policy violation (min 5 characters)..."
                    value={cancelForm.cancellation_reason}
                    onChange={(e) => setCancelForm({ ...cancelForm, cancellation_reason: e.target.value })}
                    required
                  ></textarea>
                  {formErrors.cancellation_reason && (
                    <div style={{ color: '#ef4444', fontSize: 12 }}>
                      {formErrors.cancellation_reason[0]}
                    </div>
                  )}

                  {(() => {
                    const otherMemberPasses = subscriptions.filter(
                      (s) => s.id !== selectedSub.id && s.member_id === selectedSub.member_id && (s.status === 'active' || s.status === 'frozen')
                    );
                    if (otherMemberPasses.length === 0) return null;
                    return (
                      <label
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 9,
                          padding: '10px 12px',
                          borderRadius: 9,
                          background: 'rgba(239, 68, 68, 0.08)',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          fontSize: 12,
                          lineHeight: 1.4,
                          cursor: 'pointer',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={Boolean(cancelForm.cancel_all_member_passes)}
                          onChange={(e) => setCancelForm({ ...cancelForm, cancel_all_member_passes: e.target.checked })}
                          style={{ marginTop: 2 }}
                        />
                        <span>
                          Also cancel <strong>{otherMemberPasses.length}</strong> other active pass
                          {otherMemberPasses.length > 1 ? 'es' : ''} for this member ({otherMemberPasses.map((p) => p.subscription_number).join(', ')}) so their account immediately becomes inactive.
                        </span>
                      </label>
                    );
                  })()}
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsCancelModalOpen(false)}
                  style={{ padding: '8px 16px', fontSize: 13 }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn btn-danger btn-sm"
                  disabled={isSubmitting}
                  style={{ padding: '9px 18px', fontSize: 13, fontWeight: 700, borderRadius: 9 }}
                >
                  {isSubmitting ? 'Terminating...' : 'Terminate Pass'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL 5: Create / Edit Package Plan (Well-Structured + 3M/6M Presets) --- */}
      {isPlanModalOpen && (() => {
        const isLockedPresetCycle = planForm.duration_type === '3_months' || planForm.duration_type === '6_months';
        const effectiveUnits = planForm.duration_type === '3_months'
          ? 3
          : planForm.duration_type === '6_months'
          ? 6
          : Math.max(1, Number(planForm.duration_value || 1));
        const unitLabel = planForm.duration_type === '3_months' || planForm.duration_type === '6_months'
          ? 'Month'
          : ({ day: 'Day', week: 'Week', month: 'Month', year: 'Year' }[planForm.duration_type] || 'Month');
        const billingSummaryText = `${effectiveUnits} ${unitLabel}${effectiveUnits > 1 ? 's' : ''}`;
        const accessLabelMap = {
          all_day: 'All Day (Full Hours)',
          off_peak: 'Off-Peak (9 AM – 4 PM)',
          morning: 'Morning (6 AM – 12 PM)',
          evening: 'Evening (4 PM – 10 PM)',
        };

        const applyBillingPreset = (presetType, presetValue) => {
          setPlanForm((prev) => ({
            ...prev,
            duration_type: presetType,
            duration_value: String(presetValue),
          }));
        };

        const isPresetActive = (presetType, presetValue) => {
          if (presetType === '3_months' || presetType === '6_months') {
            return planForm.duration_type === presetType;
          }
          return planForm.duration_type === presetType && Number(planForm.duration_value) === presetValue;
        };

        return (
          <div className="modal-backdrop" onClick={() => setIsPlanModalOpen(false)}>
            <div className="modal-card modal-wide-pkg" onClick={(e) => e.stopPropagation()}>
              <div className="renew-modal-header">
                <div className="renew-header-left">
                  <div className="renew-header-icon">
                    <Icons.Package size={18} />
                  </div>
                  <div>
                    <h3 className="renew-header-title">
                      {selectedPlanForEdit ? `Edit Plan Package: ${selectedPlanForEdit.name}` : 'Create Membership Plan Package'}
                    </h3>
                    <div className="renew-header-sub">
                      Structure pricing, billing duration (daily, monthly, 3-month, 6-month, annual), and member benefits
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="modal-close-btn"
                  onClick={() => setIsPlanModalOpen(false)}
                  disabled={isSubmitting}
                  aria-label="Close package modal"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handlePlanSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Live Plan Preview Strip */}
                <div className="pkg-live-summary">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#E67C00' }}>
                      Package Summary Preview
                    </span>
                    <div style={{ fontSize: 14.5, fontWeight: 800 }}>
                      {planForm.name?.trim() || 'Untitled Membership Package'}{' '}
                      <span className="pkg-live-cycle">• {accessLabelMap[planForm.access_hours_type] || 'All Day'}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ textAlign: 'right' }}>
                      <div className="pkg-live-price">
                        {planForm.price !== '' && !Number.isNaN(Number(planForm.price))
                          ? `${Number(planForm.price).toLocaleString()} ETB`
                          : '0 ETB'}
                      </div>
                      <div className="pkg-live-cycle">per {billingSummaryText}</div>
                    </div>
                    <span
                      style={{
                        padding: '4px 10px',
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 800,
                        background: planForm.is_active ? 'rgba(16, 185, 129, 0.16)' : 'rgba(148, 163, 184, 0.2)',
                        color: planForm.is_active ? '#16a34a' : '#64748b',
                      }}
                    >
                      {planForm.is_active ? 'Active' : 'Archived'}
                    </span>
                  </div>
                </div>

                <div className="modal-grid-2">
                  {/* Left Column: Core Identity, Pricing & Duration */}
                  <div className="pkg-section-card">
                    <div className="pkg-section-heading">
                      <span>1. Pricing & Billing Cycle</span>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'none' }}>
                        {billingSummaryText}
                      </span>
                    </div>

                    <div>
                      <label className="form-label">Package Name *</label>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="e.g. Monthly Standard, 3-Month Transformation, 6-Month Pro"
                        value={planForm.name}
                        onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                        required
                      />
                      {formErrors.name && (
                        <div style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>
                          {formErrors.name[0]}
                        </div>
                      )}
                    </div>

                    {/* Quick Cycle Presets */}
                    <div>
                      <label className="form-label">Quick Plan Cycle Presets</label>
                      <div className="pkg-cycle-presets">
                        {[
                          { label: '1 Day', type: 'day', value: 1 },
                          { label: '1 Week', type: 'week', value: 1 },
                          { label: '1 Month', type: 'month', value: 1 },
                          { label: '3 Months', type: '3_months', value: 3 },
                          { label: '6 Months', type: '6_months', value: 6 },
                          { label: '1 Year', type: 'year', value: 1 },
                        ].map((preset) => (
                          <button
                            key={preset.label}
                            type="button"
                            className={`pkg-preset-pill ${isPresetActive(preset.type, preset.value) ? 'active' : ''}`}
                            onClick={() => applyBillingPreset(preset.type, preset.value)}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Price + Duration Type + Value */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr 0.7fr', gap: 10 }}>
                      <div>
                        <label className="form-label">Price (ETB) *</label>
                        <input
                          type="number"
                          min="0"
                          step="any"
                          className="form-input"
                          placeholder="2500"
                          value={planForm.price}
                          onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                          required
                        />
                      </div>

                      <div>
                        <label className="form-label">Duration Type *</label>
                        <select
                          className="form-input"
                          value={planForm.duration_type}
                          onChange={(e) => {
                            const nextType = e.target.value;
                            if (nextType === '3_months') {
                              applyBillingPreset('3_months', 3);
                            } else if (nextType === '6_months') {
                              applyBillingPreset('6_months', 6);
                            } else {
                              setPlanForm((prev) => ({
                                ...prev,
                                duration_type: nextType,
                                duration_value:
                                  prev.duration_type === '3_months' || prev.duration_type === '6_months'
                                    ? '1'
                                    : prev.duration_value,
                              }));
                            }
                          }}
                          required
                        >
                          <option value="day">Days (Custom)</option>
                          <option value="week">Weeks (Custom)</option>
                          <option value="month">Months (Custom)</option>
                          <option value="3_months">3 Months (Quarterly)</option>
                          <option value="6_months">6 Months (Semi-Annual)</option>
                          <option value="year">Years</option>
                        </select>
                      </div>

                      <div>
                        <label className="form-label">Count *</label>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          disabled={isLockedPresetCycle}
                          value={isLockedPresetCycle ? (planForm.duration_type === '3_months' ? '3' : '6') : planForm.duration_value}
                          onChange={(e) => setPlanForm({ ...planForm, duration_value: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label">Facility Access Hours</label>
                      <select
                        className="form-input"
                        value={planForm.access_hours_type}
                        onChange={(e) => setPlanForm({ ...planForm, access_hours_type: e.target.value })}
                      >
                        <option value="all_day">All Day (Full Facility Hours)</option>
                        <option value="off_peak">Off-Peak Hours (9:00 AM - 4:00 PM)</option>
                        <option value="morning">Morning Only (6:00 AM - 12:00 PM)</option>
                        <option value="evening">Evening Only (4:00 PM - 10:00 PM)</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Column: Description, Perks & Enrollment Status */}
                  <div className="pkg-section-card">
                    <div className="pkg-section-heading">
                      <span>2. Features, Access & Visibility</span>
                    </div>

                    <div>
                      <label className="form-label">Package Description</label>
                      <textarea
                        className="form-input"
                        rows="2"
                        style={{ minHeight: 68, resize: 'none' }}
                        placeholder="Describe equipment access, locker privileges, and package benefits..."
                        value={planForm.description}
                        onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <label className={`pkg-switch-row ${planForm.has_trainer_access ? 'active' : ''}`}>
                        <div>
                          <div className="pkg-switch-title">Personal Trainer Consultation</div>
                          <div className="pkg-switch-sub">Includes guided form checks & trainer pairing eligibility</div>
                        </div>
                        <input
                          type="checkbox"
                          className="perm-checkbox"
                          checked={planForm.has_trainer_access}
                          onChange={(e) => setPlanForm({ ...planForm, has_trainer_access: e.target.checked })}
                        />
                      </label>

                      <label className={`pkg-switch-row ${planForm.has_class_access ? 'active' : ''}`}>
                        <div>
                          <div className="pkg-switch-title">Group Workout Classes</div>
                          <div className="pkg-switch-sub">Allow booking scheduled cardio, HIIT & strength classes</div>
                        </div>
                        <input
                          type="checkbox"
                          className="perm-checkbox"
                          checked={planForm.has_class_access}
                          onChange={(e) => setPlanForm({ ...planForm, has_class_access: e.target.checked })}
                        />
                      </label>

                      {planForm.has_class_access && (
                        <div style={{ paddingLeft: 6 }}>
                          <label className="form-label">Monthly Class Booking Limit (Blank = Unlimited)</label>
                          <input
                            type="number"
                            min="1"
                            className="form-input"
                            placeholder="e.g. 12"
                            value={planForm.max_class_bookings}
                            onChange={(e) => setPlanForm({ ...planForm, max_class_bookings: e.target.value })}
                          />
                        </div>
                      )}

                      <label className={`pkg-switch-row ${planForm.is_active ? 'active' : ''}`}>
                        <div>
                          <div className="pkg-switch-title">Active & Available For Enrollment</div>
                          <div className="pkg-switch-sub">Visible on member registration & renewal selectors</div>
                        </div>
                        <input
                          type="checkbox"
                          className="perm-checkbox"
                          checked={planForm.is_active}
                          onChange={(e) => setPlanForm({ ...planForm, is_active: e.target.checked })}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="renew-modal-footer">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setIsPlanModalOpen(false)}
                    style={{ padding: '8px 16px', fontSize: 13 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="renew-btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Saving...' : (selectedPlanForEdit ? 'Save Plan Changes' : 'Create Plan Package')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
