import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/useAuth';
import useDebounce from '../hooks/useDebounce';
import QRCodeDisplay from './QRCodeDisplay';
import BrandLogo from './BrandLogo';
import PermanentMemberCard from './PermanentMemberCard';
import MembershipRenewModal from './MembershipRenewModal';
import { TableSkeletonRows } from './SkeletonUI';
import { calculateAge, validateMemberForm, validateSingleField } from '../utils/memberValidators';

// Crisp Lucide-style SVG Icons (replacing emojis)
const Icons = {
  Users: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  Clock: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  ),
  UserPlus: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" y1="8" x2="19" y2="14" />
      <line x1="22" y1="11" x2="16" y2="11" />
    </svg>
  ),
  Check: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  CheckCircle: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  AlertCircle: ({ size = 13 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  AlertTriangle: ({ size = 16 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  QrCode: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
  Edit: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
      <path d="m15 5 4 4" />
    </svg>
  ),
  Trash: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
      <line x1="10" x2="10" y1="11" y2="17" />
      <line x1="14" x2="14" y1="11" y2="17" />
    </svg>
  ),
  CreditCard: ({ size = 17 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  ),
  Cash: ({ size = 17 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="12" x="2" y="6" rx="2" />
      <circle cx="12" cy="12" r="2" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  ),
  Zap: ({ size = 17 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  ),
  Printer: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 6 2 18 2 18 9" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <rect width="12" height="8" x="6" y="14" />
    </svg>
  ),
  Droplet: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z" />
    </svg>
  ),
  Refresh: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  ),
  MessageCircle: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z" />
    </svg>
  ),
  Edit3: ({ size = 14 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  ),
  Search: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  Dumbbell: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m6.5 6.5 11 11" />
      <path d="m21 21-1-1a2 2 0 0 0-2.83 0l-1.41 1.41a2 2 0 0 1-2.83 0l-1.41-1.41a2 2 0 0 0-2.83 0L7 22.5" />
      <path d="m3 3 1 1a2 2 0 0 0 2.83 0l1.41-1.41a2 2 0 0 1 2.83 0l1.41 1.41a2 2 0 0 0 2.83 0L17 1.5" />
    </svg>
  ),
  User: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  ),
  X: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  ),
  RotateCw: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
      <path d="M21 3v5h-5" />
    </svg>
  ),
};

const CHAPA_PROVIDERS = [
  { id: 'telebirr', name: 'Telebirr', badge: 'Ethio Telecom', color: '#0284c7', icon: '📱' },
  { id: 'cbebirr', name: 'CBE Birr', badge: 'CBE Bank', color: '#9333ea', icon: '🏦' },
  { id: 'mpesa', name: 'M-Pesa', badge: 'Safaricom', color: '#16a34a', icon: '🟢' },
  { id: 'awash', name: 'AwashBirr', badge: 'Awash Bank', color: '#d97706', icon: '💳' },
];

export default function MemberDirectory({
  initialOpenRegister = false,
  initialSearch = '',
  initialAction = '',
  initialMemberId = null,
  initialNavToken = 0,
}) {
  const { user, hasRole, primaryRole } = useAuth();
  const [members, setMembers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState(initialSearch);
  const debouncedSearch = useDebounce(search, 250);

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [genderFilter, setGenderFilter] = useState('');
  const pendingAutoActionRef = useRef(
    initialAction && (initialSearch || initialMemberId)
      ? { action: initialAction, search: initialSearch || '', memberId: initialMemberId }
      : null
  );
  const [sendingReminderId, setSendingReminderId] = useState(null);

  useEffect(() => {
    if (!initialNavToken && !initialSearch && !initialAction) return;
    const timer = setTimeout(() => {
      if (initialSearch) {
        setSearch(initialSearch);
        setStatusFilter('');
        setGenderFilter('');
        setPage(1);
      }
      if (initialAction && (initialSearch || initialMemberId)) {
        pendingAutoActionRef.current = {
          action: initialAction,
          search: initialSearch || '',
          memberId: initialMemberId,
        };
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [initialNavToken, initialSearch, initialAction, initialMemberId]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMembers, setTotalMembers] = useState(0);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'cards'
  const [showFilters, setShowFilters] = useState(false);

  // Notifications
  const [notification, setNotification] = useState(null);

  // Auto-dismiss floating toast notifications after 4.5 seconds
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 4500);
    return () => clearTimeout(timer);
  }, [notification]);

  // Delete Confirmation Modal State
  const [deleteConfirmMember, setDeleteConfirmMember] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form state default template
  const initialFormData = {
    name: '',
    phone: '',
    email: '',
    gender: 'male',
    date_of_birth: '',
    blood_type: '',
    address: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relationship: '',
    fitness_goals: '',
    health_conditions: '',
    membership_plan_id: '',
    wants_trainer: false,
    trainer_id: '',
    payment_method: 'cash',
    payment_reference: '',
    payment_amount: '',
    start_date: new Date().toISOString().split('T')[0],
  };

  // Modals state
  const [isRegisterOpen, setIsRegisterOpen] = useState(initialOpenRegister);
  const [prevInitialOpen, setPrevInitialOpen] = useState(initialOpenRegister);
  const [selectedMember, setSelectedMember] = useState(null);
  const [editingMember, setEditingMember] = useState(null);
  const [registeredMemberPass, setRegisteredMemberPass] = useState(null);
  const [passModalTab, setPassModalTab] = useState('receipt'); // 'receipt' | 'pass' | 'both'
  const [membershipPlans, setMembershipPlans] = useState([]);
  const [availableTrainers, setAvailableTrainers] = useState([]);
  const [assignCoachModalMember, setAssignCoachModalMember] = useState(null);
  const [changeCoachModalMember, setChangeCoachModalMember] = useState(null);
  const [isProcessingCoach, setIsProcessingCoach] = useState(false);
  const [assignCoachForm, setAssignCoachForm] = useState({
    trainer_id: '',
    payment_method: 'cash',
    payment_reference: '',
    notes: '',
  });
  const [changeCoachForm, setChangeCoachForm] = useState({
    new_trainer_id: '',
    reason: '',
  });

  const handleOpenAssignCoach = (member) => {
    setAssignCoachModalMember(member);
    setAssignCoachForm({
      trainer_id: availableTrainers[0]?.id ? String(availableTrainers[0].id) : '',
      payment_method: 'cash',
      payment_reference: '',
      notes: '',
    });
  };

  const handleOpenChangeCoach = (member) => {
    setChangeCoachModalMember(member);
    const otherTrainers = availableTrainers.filter((t) => t.id !== member.assigned_trainer?.trainer_id);
    setChangeCoachForm({
      new_trainer_id: otherTrainers[0]?.id ? String(otherTrainers[0].id) : '',
      reason: '',
    });
  };

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [registerError, setRegisterError] = useState('');
  const [formData, setFormData] = useState(initialFormData);

  if (initialOpenRegister !== prevInitialOpen) {
    setPrevInitialOpen(initialOpenRegister);
    if (initialOpenRegister) {
      setFormData(initialFormData);
      setFormErrors({});
      setRegisterError('');
      setIsRegisterOpen(true);
    }
  }

  // Date boundaries for calendar choosers
  const maxDobString = new Date().toISOString().split('T')[0];
  const minStartDate = new Date();
  minStartDate.setDate(minStartDate.getDate() - 30);
  const minStartDateString = minStartDate.toISOString().split('T')[0];
  const maxStartDate = new Date();
  maxStartDate.setDate(maxStartDate.getDate() + 90);
  const maxStartDateString = maxStartDate.toISOString().split('T')[0];

  // Helper functions for opening and closing registration modal with clean blank state
  const handleOpenRegisterModal = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setRegisterError('');
    setChapaStatus('idle');
    setChapaTxRef('');
    setChapaCheckoutUrl('');
    setChapaPayerPhone('');
    setIsRegisterOpen(true);
  };

  const handleCloseRegisterModal = () => {
    setFormData(initialFormData);
    setFormErrors({});
    setRegisterError('');
    setChapaStatus('idle');
    setChapaTxRef('');
    setChapaCheckoutUrl('');
    setChapaPayerPhone('');
    setIsRegisterOpen(false);
  };

  // Chapa Direct Mobile Money State (Automated Push / PIN Detection Flow)
  const [chapaProvider, setChapaProvider] = useState('telebirr');
  const [chapaPayerPhone, setChapaPayerPhone] = useState('');
  const [chapaStatus, setChapaStatus] = useState('idle'); // 'idle' | 'push_sent' | 'verified' | 'cancelled' | 'failed'
  const [chapaTxRef, setChapaTxRef] = useState('');
  const [chapaCheckoutUrl, setChapaCheckoutUrl] = useState('');
  const [chapaIsLoading, setChapaIsLoading] = useState(false);
  const [chapaNotice, setChapaNotice] = useState('');
  const [chapaManualMode, setChapaManualMode] = useState(false);
  const [chapaElapsedSeconds, setChapaElapsedSeconds] = useState(0);

  const chapaPollTimerRef = useRef(null);
  const chapaElapsedTimerRef = useRef(null);

  const stopChapaTimers = useCallback(() => {
    if (chapaPollTimerRef.current) {
      clearInterval(chapaPollTimerRef.current);
      chapaPollTimerRef.current = null;
    }
    if (chapaElapsedTimerRef.current) {
      clearInterval(chapaElapsedTimerRef.current);
      chapaElapsedTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      stopChapaTimers();
    };
  }, [stopChapaTimers]);

  const isStaff = hasRole('owner') || hasRole('admin') || hasRole('receptionist');
  const isManagement = hasRole('owner') || hasRole('admin');
  const isTrainer = (primaryRole === 'trainer' || hasRole('trainer')) && !hasRole('owner') && !hasRole('admin');

  // Member Suspension Reason Modal state
  const [suspendModalMember, setSuspendModalMember] = useState(null);
  const [suspensionReason, setSuspensionReason] = useState('');
  const [isSuspending, setIsSuspending] = useState(false);

  const handlePromptSuspendMember = (member) => {
    setSuspendModalMember(member);
    setSuspensionReason(member.suspension_reason || '');
  };

  const handleConfirmSuspendMember = async (e) => {
    e?.preventDefault();
    if (!suspendModalMember) return;
    if (!suspensionReason.trim()) {
      setNotification({
        type: 'danger',
        message: 'Please provide a clear reason for suspension so the front desk can explain it to the member.',
      });
      return;
    }

    setIsSuspending(true);
    try {
      await apiClient.updateMember(suspendModalMember.id, {
        status: 'suspended',
        suspension_reason: suspensionReason.trim(),
      });
      setNotification({
        type: 'success',
        message: `Member "${suspendModalMember.name}" suspended. Reason logged for Reception alerts.`,
      });
      setSuspendModalMember(null);
      setSuspensionReason('');
      fetchMembers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to suspend member.' });
    } finally {
      setIsSuspending(false);
    }
  };

  const handleReactivateMember = async (member) => {
    try {
      await apiClient.updateMember(member.id, { status: 'active' });
      setNotification({
        type: 'success',
        message: `Member "${member.name}" reactivated successfully.`,
      });
      fetchMembers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to reactivate member.' });
    }
  };

  const handleSendAbsenceReminder = async (member) => {
    if (!member?.id) return;
    setSendingReminderId(member.id);
    try {
      const res = await apiClient.sendMemberAbsenceReminder(member.id);
      setNotification({
        type: 'success',
        message: res?.message || `Visit reminder email sent to ${member.name}.`,
      });
    } catch (err) {
      setNotification({
        type: 'danger',
        message: err?.data?.message || err.message || 'Could not send absence reminder email.',
      });
    } finally {
      setSendingReminderId(null);
    }
  };

  const handleAssignCoachSubmit = async (e) => {
    e?.preventDefault();
    if (!assignCoachModalMember || !assignCoachForm.trainer_id) return;
    setIsProcessingCoach(true);
    try {
      const chosenCoach = availableTrainers.find((t) => String(t.id) === String(assignCoachForm.trainer_id));
      await apiClient.assignTrainerWithPayment({
        member_id: Number(assignCoachModalMember.user_id || assignCoachModalMember.id),
        trainer_id: Number(assignCoachForm.trainer_id),
        payment_method: assignCoachForm.payment_method,
        payment_reference: assignCoachForm.payment_reference?.trim() || undefined,
        notes: assignCoachForm.notes?.trim() || undefined,
      });

      setNotification({
        type: 'success',
        message: `Coach ${chosenCoach?.name || ''} assigned to ${assignCoachModalMember.name}! Trainer fee of ${Number(chosenCoach?.monthly_fee || 0).toLocaleString()} ETB recorded.`,
      });
      setAssignCoachModalMember(null);
      fetchMembers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({
        type: 'danger',
        message: err.message || 'Failed to assign personal coach.',
      });
    } finally {
      setIsProcessingCoach(false);
    }
  };

  const handleChangeCoachSubmit = async (e) => {
    e?.preventDefault();
    if (!changeCoachModalMember || !changeCoachForm.new_trainer_id) return;
    setIsProcessingCoach(true);
    try {
      const newCoach = availableTrainers.find((t) => String(t.id) === String(changeCoachForm.new_trainer_id));
      await apiClient.changeTrainer({
        member_id: Number(changeCoachModalMember.user_id || changeCoachModalMember.id),
        new_trainer_id: Number(changeCoachForm.new_trainer_id),
        reason: changeCoachForm.reason?.trim() || 'Member requested coach change',
      });

      setNotification({
        type: 'success',
        message: `${changeCoachModalMember.name} successfully transferred to Coach ${newCoach?.name || ''}!`,
      });
      setChangeCoachModalMember(null);
      fetchMembers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({
        type: 'danger',
        message: err.message || 'Failed to switch coach.',
      });
    } finally {
      setIsProcessingCoach(false);
    }
  };

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiClient.getMembers({
        search: debouncedSearch,
        status: statusFilter,
        gender: genderFilter,
        page,
        per_page: 10,
      });

      if (res?.data) {
        setMembers(res.data);
        setTotalPages(res.last_page || 1);
        setTotalMembers(res.total || 0);
      }
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to load members' });
    } finally {
      setIsLoading(false);
    }
  }, [debouncedSearch, statusFilter, genderFilter, page]);

  // Load plans & coaches once on mount
  useEffect(() => {
    apiClient.getMembershipPlans({ active_only: 1 })
      .then((res) => {
        if (res?.data) {
          setMembershipPlans(res.data || []);
        }
      })
      .catch((err) => console.error('Failed to load membership plans:', err));

    apiClient.getTrainers({ status: 'active' })
      .then((res) => {
        if (res?.data) {
          setAvailableTrainers(res.data || []);
        }
      })
      .catch((err) => console.error('Failed to load coaches:', err));
  }, []);

  // Fetch members when search, filters, or page changes
  useEffect(() => {
    let ignore = false;
    setTimeout(() => {
      if (!ignore) setIsLoading(true);
    }, 0);
    apiClient.getMembers({ search: debouncedSearch, status: statusFilter, gender: genderFilter, page, per_page: 10 })
      .then((res) => {
        if (!ignore && res?.data) {
          setMembers(res.data);
          setTotalPages(res.last_page || 1);
          setTotalMembers(res.total || 0);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (!ignore) {
          setNotification({ type: 'danger', message: err.message || 'Failed to load members' });
          setIsLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [debouncedSearch, statusFilter, genderFilter, page]);

  const openDatePicker = (inputEl) => {
    if (!inputEl) return;
    inputEl.focus();
    if (typeof inputEl.showPicker === 'function') {
      try {
        inputEl.showPicker();
      } catch (err) {
        console.debug('Date picker launch error:', err);
      }
    }
  };

  const handleFieldBlur = async (field) => {
    const error = validateSingleField(field, formData[field], formData, !editingMember);
    if (error) {
      setFormErrors((prev) => ({ ...prev, [field]: error }));
      return;
    }

    setFormErrors((prev) => {
      if (prev[field]) {
        const next = { ...prev };
        delete next[field];
        return next;
      }
      return prev;
    });

    // Real-time server check: verify if phone number or email is already taken
    const currentVal = formData[field];
    if (field === 'phone' && currentVal && currentVal.trim().length >= 9) {
      try {
        const res = await apiClient.checkContactAvailability({
          phone: currentVal.trim(),
          exclude_user_id: editingMember?.user_id || editingMember?.id || undefined,
        });
        if (res.phone_taken) {
          setFormErrors((prev) => ({
            ...prev,
            phone: res.phone_message || 'This phone number is already registered to another member.',
          }));
        }
      } catch (err) {
        console.warn('Phone availability check notice:', err);
      }
    } else if (field === 'email' && currentVal && currentVal.trim().length >= 5) {
      try {
        const res = await apiClient.checkContactAvailability({
          email: currentVal.trim(),
          exclude_user_id: editingMember?.user_id || editingMember?.id || undefined,
        });
        if (res.email_taken) {
          setFormErrors((prev) => ({
            ...prev,
            email: res.email_message || 'This email address is already registered to another account.',
          }));
        }
      } catch (err) {
        console.warn('Email availability check notice:', err);
      }
    }
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => {
      const nextData = { ...prev, [field]: value };
      if (formErrors[field]) {
        const err = validateSingleField(field, value, nextData, !editingMember);
        setFormErrors((prevErrors) => {
          if (err) {
            return { ...prevErrors, [field]: err };
          }
          const nextErrors = { ...prevErrors };
          delete nextErrors[field];
          return nextErrors;
        });
      }
      return nextData;
    });
  };

  const handleChapaSendPush = async () => {
    // Strict Validation: Member credentials (Name and Phone) must be provided before paying
    const nameErr = validateSingleField('name', formData.name, formData, true);
    const phoneErr = validateSingleField('phone', formData.phone, formData, true);
    const emailErr = validateSingleField('email', formData.email, formData, true);

    if (nameErr || phoneErr || emailErr) {
      setFormErrors((prev) => ({
        ...prev,
        ...(nameErr ? { name: nameErr } : {}),
        ...(phoneErr ? { phone: phoneErr } : {}),
        ...(emailErr ? { email: emailErr } : {}),
      }));
      setNotification({
        type: 'danger',
        message: 'Strict Validation: Please enter valid member credentials (Full Name and Phone Number) before initiating payment.',
      });
      return;
    }

    const targetPhone = (chapaPayerPhone || formData.phone || '').trim();
    if (!targetPhone) {
      setFormErrors((prev) => ({ ...prev, phone: 'Please enter a valid payer phone number for Chapa push.' }));
      return;
    }
    const selectedPlan = membershipPlans.find((p) => String(p.id) === String(formData.membership_plan_id));
    const amountNum = Number(formData.payment_amount) || Number(selectedPlan?.price) || 0;
    if (amountNum <= 0) {
      setFormErrors((prev) => ({ ...prev, payment_amount: 'Please enter a valid package price in ETB.' }));
      return;
    }

    setChapaIsLoading(true);
    setChapaNotice('');
    stopChapaTimers();
    setChapaElapsedSeconds(0);

    let activeMerchantRef = `TG-${Date.now().toString().slice(-8)}`;
    const returnUrl = window.location.origin + window.location.pathname + '?payment=chapa';

    try {
      const res = await apiClient.initializeChapa({
        amount: amountNum,
        phone: targetPhone,
        provider: chapaProvider,
        name: formData.name.trim(),
        email: formData.email?.trim() || undefined,
        plan_name: selectedPlan?.name,
        membership_plan_id: Number(formData.membership_plan_id),
        return_url: returnUrl,
      });

      const data = res.data || res;
      activeMerchantRef = data.merchant_reference || data.tx_ref || activeMerchantRef;
      const checkoutUrl = data.checkout_url || '';

      setChapaTxRef(activeMerchantRef);
      setChapaCheckoutUrl(checkoutUrl);
      setChapaStatus('push_sent');
      setChapaNotice(res.message || `Chapa Hosted Checkout session created! Open checkout page or authorize payment.`);
    } catch (err) {
      console.error('Chapa initialization error:', err);
      const errMsg = err.response?.data?.message || err.message || `Failed to initialize Chapa payment session.`;
      setChapaNotice(errMsg);
      setChapaStatus('cancelled');
      setChapaIsLoading(false);
      return;
    } finally {
      setChapaIsLoading(false);
    }

    // Start elapsed counter (seconds)
    chapaElapsedTimerRef.current = setInterval(() => {
      setChapaElapsedSeconds((prev) => prev + 1);
    }, 1000);

    // Auto-Polling: every 3 seconds, check if payment is confirmed on gateway
    let attempts = 0;
    const maxAttempts = 40; // 120 seconds timeout
    chapaPollTimerRef.current = setInterval(async () => {
      attempts++;
      if (attempts > maxAttempts) {
        stopChapaTimers();
        setChapaStatus('cancelled');
        setChapaNotice('⏱️ Request Timed Out: The member took too long to authorize or cancelled payment. You can retry or switch to cash.');
        return;
      }

      try {
        const checkRes = await apiClient.verifyChapa({
          merchant_reference: activeMerchantRef,
        });

        if (checkRes.status === 'success' && (checkRes.data?.is_paid || checkRes.data?.status === 'completed')) {
          stopChapaTimers();
          const verifiedRef = checkRes.data?.gateway_reference || activeMerchantRef;
          setChapaStatus('verified');
          setFormData((prev) => ({ ...prev, payment_reference: verifiedRef }));
          setFormErrors((prev) => {
            const next = { ...prev };
            delete next.payment_reference;
            return next;
          });
          setChapaNotice(`✅ Payment Confirmed & Membership Activated! Ref: ${verifiedRef}`);
        } else if (checkRes.status === 'failed' || checkRes.data?.status === 'failed' || checkRes.status === 'cancelled') {
          stopChapaTimers();
          setChapaStatus('cancelled');
          setChapaNotice('⚠️ Notice: Member cancelled or declined the payment. No funds were charged.');
        }
      } catch (err) {
        const errData = err.response?.data;
        if (errData?.status === 'cancelled' || errData?.status === 'failed') {
          stopChapaTimers();
          setChapaStatus('cancelled');
          setChapaNotice(errData?.message || '⚠️ Notice: Payment was unsuccessful or cancelled.');
        }
      }
    }, 3000);
  };

  const handleChapaCheckStatusNow = async () => {
    if (!chapaTxRef) return;
    setChapaIsLoading(true);
    try {
      const checkRes = await apiClient.verifyChapa({
        merchant_reference: chapaTxRef,
      });

      if (checkRes.status === 'success' && (checkRes.data?.is_paid || checkRes.data?.status === 'completed')) {
        stopChapaTimers();
        const verifiedRef = checkRes.data?.gateway_reference || chapaTxRef;
        setChapaStatus('verified');
        setFormData((prev) => ({ ...prev, payment_reference: verifiedRef }));
        setFormErrors((prev) => {
          const next = { ...prev };
          delete next.payment_reference;
          return next;
        });
        setChapaNotice(`✅ Payment Confirmed & Membership Activated! (Ref: ${verifiedRef})`);
      } else if (checkRes.status === 'pending' || checkRes.data?.status === 'pending') {
        setChapaNotice(`⏳ Payment is still pending on Chapa. Awaiting completion.`);
      } else {
        stopChapaTimers();
        setChapaStatus('cancelled');
        setChapaNotice(checkRes.message || 'Payment has not been completed or was cancelled.');
      }
    } catch (err) {
      console.error('Manual check error:', err);
      const msg = err.response?.data?.message || err.message || 'Failed to verify payment with Chapa.';
      setChapaNotice(msg);
    } finally {
      setChapaIsLoading(false);
    }
  };

  const handleChapaCancel = async () => {
    stopChapaTimers();
    setChapaIsLoading(false);
    setChapaStatus('cancelled');
    setChapaNotice('⚠️ Notice: Checkout session cancelled by front-desk. You can re-initiate or switch to Cash.');
  };

  const handleChapaReset = () => {
    stopChapaTimers();
    setChapaStatus('idle');
    setChapaNotice('');
    setChapaElapsedSeconds(0);
    setChapaCheckoutUrl('');
    setFormData((prev) => ({ ...prev, payment_reference: '' }));
  };

  const handleRegisterSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setRegisterError('');
    const errors = validateMemberForm(formData, true);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      const firstErr = Object.values(errors)[0];
      setRegisterError(firstErr || 'Please review and fix the highlighted form errors before proceeding.');
      setNotification({
        type: 'danger',
        message: firstErr || 'Please review and fix the highlighted form errors before proceeding.',
      });
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      // 0. Pre-validate phone and email uniqueness with server
      try {
        const contactCheck = await apiClient.checkContactAvailability({
          phone: formData.phone?.trim() || undefined,
          email: formData.email?.trim() || undefined,
        });
        const conflictErrs = {};
        if (contactCheck.phone_taken) {
          conflictErrs.phone = contactCheck.phone_message || 'This phone number is already registered to another member.';
        }
        if (contactCheck.email_taken) {
          conflictErrs.email = contactCheck.email_message || 'This email address is already registered to another account.';
        }
        if (Object.keys(conflictErrs).length > 0) {
          setFormErrors(conflictErrs);
          const firstErr = Object.values(conflictErrs)[0];
          setRegisterError(firstErr);
          setNotification({ type: 'danger', message: firstErr });
          setIsSubmitting(false);
          return;
        }
      } catch (checkErr) {
        console.warn('Contact pre-check warning:', checkErr);
      }

      // 1. Create Member Profile
      const memberPayload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email?.trim() || undefined,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth || undefined,
        blood_type: formData.blood_type || undefined,
        address: formData.address?.trim() || undefined,
        emergency_contact_name: formData.emergency_contact_name?.trim() || undefined,
        emergency_contact_phone: formData.emergency_contact_phone?.trim() || undefined,
        emergency_contact_relationship: formData.emergency_contact_relationship?.trim() || undefined,
        fitness_goals: formData.fitness_goals?.trim() || undefined,
        health_conditions: formData.health_conditions?.trim() || undefined,
      };

      const memberRes = await apiClient.createMember(memberPayload);
      const createdMember = memberRes.data || memberRes.member || memberRes;

      let createdSubscription = null;
      let createdPayment = null;
      const selectedPlan = membershipPlans.find((p) => String(p.id) === String(formData.membership_plan_id));

      // 2. If a membership plan was selected, create subscription
      const memberUserId = createdMember.user_id || createdMember.id;
      if (formData.membership_plan_id && memberUserId) {
        try {
          const subRes = await apiClient.createSubscription({
            member_id: memberUserId,
            membership_plan_id: Number(formData.membership_plan_id),
            start_date: formData.start_date || new Date().toISOString().split('T')[0],
          });
          createdSubscription = subRes.data || subRes;

          const chosenCoach = formData.wants_trainer && formData.trainer_id
            ? availableTrainers.find((t) => String(t.id) === String(formData.trainer_id))
            : null;

          // 3. If immediate payment was selected (not pay_later), record payment
          if (formData.payment_method !== 'pay_later' && createdSubscription?.id) {
            const planFee = Number(selectedPlan?.price || 0);
            const coachFee = chosenCoach ? Number(chosenCoach.monthly_fee || 0) : 0;
            const payAmount = Number(formData.payment_amount) || (planFee + coachFee);
            const paymentPayload = {
              user_id: memberUserId,
              subscription_id: createdSubscription.id,
              amount: payAmount,
              payment_method: formData.payment_method,
              payment_type: 'subscription',
              status: 'completed',
              notes: `Front-desk registration & plan activation: ${selectedPlan?.name || 'Membership'}${chosenCoach ? ` + Personal Coach (${chosenCoach.name} +${coachFee} ETB)` : ''}`,
            };
            if (formData.payment_reference) {
              paymentPayload.gateway_reference = formData.payment_reference.trim();
            }
            const paymentRes = await apiClient.createPayment(paymentPayload);
            createdPayment = paymentRes.data || paymentRes;
          }

          // 4. If coach requested, assign coach for 30 days
          if (chosenCoach && memberUserId) {
            try {
              await apiClient.assignTrainer(chosenCoach.id, {
                member_id: memberUserId,
                duration_days: 30,
                notes: `Assigned during front-desk registration: ${selectedPlan?.name || 'Membership'}`,
              });
            } catch (trainerErr) {
              console.warn('Personal coach assignment warning:', trainerErr);
            }
          }
        } catch (subErr) {
          console.error('Subscription/Payment processing notice:', subErr);
        }
      }

      const trimmedEmail = formData.email?.trim();
      setNotification({
        type: 'success',
        message: trimmedEmail
          ? `Member "${formData.name}" registered & digital membership card emailed to ${trimmedEmail}!`
          : `Member "${formData.name}" successfully registered & digital QR pass generated!`,
      });
      setIsRegisterOpen(false);

      // Open Digital Pass & Receipt Modal
      setRegisteredMemberPass({
        member: createdMember,
        subscription: createdSubscription,
        payment: createdPayment,
        plan: selectedPlan,
        assignedCoach: formData.wants_trainer && formData.trainer_id
          ? availableTrainers.find((t) => String(t.id) === String(formData.trainer_id))
          : null,
        paymentMethod: formData.payment_method,
        paymentReference: formData.payment_reference || chapaTxRef,
        chapaProvider: chapaProvider,
        chapaPayerPhone: chapaPayerPhone || formData.phone,
        officerName: user?.name || 'Reception Staff',
        issuedAt: new Date().toISOString(),
      });
      setPassModalTab(createdPayment ? 'receipt' : 'pass');

      setFormData(initialFormData);
      setRegisterError('');
      stopChapaTimers();
      setChapaStatus('idle');
      setChapaTxRef('');
      setChapaNotice('');
      setChapaElapsedSeconds(0);
      fetchMembers();
    } catch (err) {
      console.error('Registration submission error:', err);
      const rawErrors = err.errors || err.data?.errors;
      if (rawErrors) {
        const normalized = {};
        for (const [key, val] of Object.entries(rawErrors)) {
          normalized[key] = Array.isArray(val) ? val[0] : String(val);
        }
        setFormErrors(normalized);
        const firstErr = Object.values(normalized)[0];
        setRegisterError(firstErr || err.message || 'Validation failed. Please verify form fields.');
        setNotification({ type: 'danger', message: firstErr || err.message || 'Validation failed.' });
      } else {
        const msg = err.message || 'Failed to register member. Please check form fields and try again.';
        setRegisterError(msg);
        setNotification({ type: 'danger', message: msg });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!editingMember) return;
    const errors = validateMemberForm(formData, false);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      setNotification({
        type: 'danger',
        message: 'Please review and fix the highlighted form errors.',
      });
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);
    try {
      const editPayload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email?.trim() || undefined,
        gender: formData.gender,
        date_of_birth: formData.date_of_birth || null,
        blood_type: formData.blood_type ? formData.blood_type.toUpperCase().trim() : null,
        address: formData.address?.trim() || null,
        emergency_contact_name: formData.emergency_contact_name?.trim() || null,
        emergency_contact_phone: formData.emergency_contact_phone?.trim() || null,
        emergency_contact_relationship: formData.emergency_contact_relationship?.trim() || null,
        fitness_goals: formData.fitness_goals?.trim() || null,
        health_conditions: formData.health_conditions?.trim() || null,
      };

      const res = await apiClient.updateMember(editingMember.id, editPayload);
      setNotification({
        type: 'success',
        message: res.message || `Member ${editingMember.name} updated successfully!`,
      });
      if (res.member) {
        setMembers((prev) => prev.map((item) => item.id === editingMember.id ? { ...item, ...res.member } : item));
        if (selectedMember && selectedMember.id === editingMember.id) {
          setSelectedMember(res.member);
        }
      }
      setEditingMember(null);
      fetchMembers();
    } catch (err) {
      console.error('Member edit error:', err);
      const rawErrors = err.errors || err.data?.errors;
      if (rawErrors) {
        const normalized = {};
        for (const [key, val] of Object.entries(rawErrors)) {
          normalized[key] = Array.isArray(val) ? val[0] : String(val);
        }
        setFormErrors(normalized);
        const firstErr = Object.values(normalized)[0];
        setNotification({ type: 'danger', message: firstErr || err.message || 'Validation failed. Please verify form fields.' });
      } else {
        const msg = err.data?.message || err.message || 'Failed to update member';
        setNotification({ type: 'danger', message: msg });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEdit = (m) => {
    setEditingMember(m);
    setFormErrors({});
    setFormData({
      name: m.name || '',
      phone: m.phone || '',
      email: m.email && !m.email.includes('@members.tigatgym.com') ? m.email : '',
      gender: m.gender || 'male',
      date_of_birth: m.date_of_birth ? m.date_of_birth.slice(0, 10) : '',
      blood_type: m.blood_type ? m.blood_type.toUpperCase() : '',
      address: m.address || '',
      emergency_contact_name: m.emergency_contact_name || '',
      emergency_contact_phone: m.emergency_contact_phone || '',
      emergency_contact_relationship: m.emergency_contact_relationship || '',
      fitness_goals: m.fitness_goals || '',
      health_conditions: m.health_conditions || '',
    });
  };

  const handleRegenerateQr = async (memberId) => {
    if (!window.confirm('Regenerate QR identification token? The previous QR code will immediately be invalidated.')) {
      return;
    }
    try {
      const res = await apiClient.regenerateMemberQr(memberId);
      setNotification({ type: 'success', message: res.message || 'QR Token regenerated successfully.' });
      if (res.member) {
        setMembers((prev) => prev.map((item) => item.id === memberId ? { ...item, ...res.member } : item));
      }
      if (selectedMember && selectedMember.id === memberId) {
        setSelectedMember(res.member || { ...selectedMember, qr_code_token: res.qr_code_token });
      }
      fetchMembers();
    } catch (err) {
      const msg = err.data?.message || err.message || 'Failed to regenerate QR token.';
      setNotification({ type: 'danger', message: msg });
    }
  };

  const handlePromptDeleteMember = (m) => {
    setDeleteConfirmMember(m);
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmMember) return;
    setIsDeleting(true);
    try {
      const res = await apiClient.deleteMember(deleteConfirmMember.id);
      setNotification({ type: 'success', message: res.message || `Member "${deleteConfirmMember.name}" removed successfully.` });
      setDeleteConfirmMember(null);
      fetchMembers();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      setNotification({ type: 'danger', message: err.message || 'Failed to delete member.' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Additional Table Features: Sorting, Instant Check-In, Context Menu & CSV/Excel Export
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc'); // 'asc' | 'desc'
  const [checkingInId, setCheckingInId] = useState(null);
  const [openMenuMemberId, setOpenMenuMemberId] = useState(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);

  // Plan Renewal / Assignment Modal State
  const [renewingMember, setRenewingMember] = useState(null);
  const [renewForm, setRenewForm] = useState({
    membership_plan_id: '',
    start_date: '',
    notes: '',
  });
  const [isRenewSubmitting, setIsRenewSubmitting] = useState(false);
  const [renewErrors, setRenewErrors] = useState({});

  const handleOpenRenewModal = useCallback(async (m) => {
    setRenewingMember(m);
    setRenewErrors({});

    let plans = membershipPlans;
    if (!plans || plans.length === 0) {
      try {
        const fetched = await apiClient.getMembershipPlans({ active_only: 1 });
        plans = fetched.data || (Array.isArray(fetched) ? fetched : []);
        setMembershipPlans(plans);
      } catch (err) {
        console.error('Failed to load plans:', err);
      }
    }

    let defaultPlanId = '';
    if (m.active_subscription?.membership_plan_id) {
      defaultPlanId = String(m.active_subscription.membership_plan_id);
    } else if (m.active_subscription?.plan_name && plans && plans.length > 0) {
      const match = plans.find((p) => p.name === m.active_subscription.plan_name);
      if (match) defaultPlanId = String(match.id);
    }
    if (!defaultPlanId && plans && plans.length > 0) {
      defaultPlanId = String(plans[0].id);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    let startDate = todayStr;
    if (m.active_subscription?.end_date) {
      const currentEnd = new Date(m.active_subscription.end_date);
      const today = new Date();
      if (currentEnd > today) {
        const nextDay = new Date(currentEnd);
        nextDay.setDate(nextDay.getDate() + 1);
        startDate = nextDay.toISOString().slice(0, 10);
      }
    }

    setRenewForm({
      membership_plan_id: defaultPlanId,
      start_date: startDate,
      notes: '',
    });
  }, [membershipPlans]);

  // Auto-open Follow-Up / Review / Renew modal when jumping from Overview dashboard notifications
  useEffect(() => {
    const pending = pendingAutoActionRef.current;
    if (!pending || isLoading || members.length === 0) return;

    const targetCodeOrName = String(pending.search || '').trim().toLowerCase();
    const matchedMember =
      (pending.memberId
        ? members.find((m) => Number(m.user_id) === Number(pending.memberId) || Number(m.id) === Number(pending.memberId))
        : null) ||
      (targetCodeOrName
        ? members.find(
            (m) =>
              m.member_code?.toLowerCase() === targetCodeOrName ||
              m.name?.toLowerCase() === targetCodeOrName
          )
        : null);

    if (!matchedMember) return;

    pendingAutoActionRef.current = null;
    const timer = setTimeout(() => {
      if (pending.action === 'renew') {
        handleOpenRenewModal(matchedMember);
      } else {
        setSelectedMember(matchedMember);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [members, isLoading, handleOpenRenewModal]);

  const handleRenewSubmit = async (e) => {
    e.preventDefault();
    if (!renewingMember) return;
    if (!renewForm.membership_plan_id) {
      setRenewErrors({ membership_plan_id: 'Please select a membership plan.' });
      return;
    }

    setIsRenewSubmitting(true);
    setRenewErrors({});

    const selectedPlan = membershipPlans.find(p => String(p.id) === String(renewForm.membership_plan_id));

    try {
      const payload = {
        member_id: renewingMember.user_id || renewingMember.id,
        membership_plan_id: Number(renewForm.membership_plan_id),
        start_date: renewForm.start_date || undefined,
        discount: 0,
        notes: renewForm.notes?.trim() || `Renewed via Member Directory: ${selectedPlan?.name || 'Membership Plan'}`,
      };

      const res = await apiClient.createSubscription(payload);
      const newSubData = res.data || res;
      setNotification({
        type: 'success',
        message: `🎉 Membership plan (${selectedPlan?.name || 'Active'}) successfully assigned to ${renewingMember.name}!`,
      });

      // Safely update state without overwriting memberProfile id with user id
      setMembers((prev) => prev.map((item) => {
        if (item.id === renewingMember.id) {
          return {
            ...item,
            status: 'active',
            active_subscription: {
              id: newSubData?.id,
              subscription_number: newSubData?.subscription_number,
              membership_plan_id: selectedPlan?.id || newSubData?.membership_plan_id,
              plan_name: selectedPlan?.name || newSubData?.plan?.name,
              start_date: newSubData?.start_date,
              end_date: newSubData?.end_date,
              status: 'active',
            },
          };
        }
        return item;
      }));

      if (selectedMember && selectedMember.id === renewingMember.id) {
        setSelectedMember((prev) => ({
          ...prev,
          status: 'active',
          active_subscription: {
            id: newSubData?.id,
            subscription_number: newSubData?.subscription_number,
            membership_plan_id: selectedPlan?.id || newSubData?.membership_plan_id,
            plan_name: selectedPlan?.name || newSubData?.plan?.name,
            start_date: newSubData?.start_date,
            end_date: newSubData?.end_date,
            status: 'active',
          },
        }));
      }

      setRenewingMember(null);
      fetchMembers();
    } catch (err) {
      const msg = err.data?.message || err.message || 'Failed to renew plan';
      if (err.data?.errors) {
        setRenewErrors(err.data.errors);
      }
      setNotification({
        type: 'danger',
        message: `⚠️ Plan renewal failed: ${msg}`,
      });
    } finally {
      setIsRenewSubmitting(false);
    }
  };

  // Close floating dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = () => {
      setOpenMenuMemberId(null);
      setShowExportMenu(false);
    };
    if (openMenuMemberId !== null || showExportMenu) {
      document.addEventListener('click', handleClickOutside);
    }
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, [openMenuMemberId, showExportMenu]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  // Instant 1-Click Check-In from Table
  const handleQuickCheckIn = async (member) => {
    if (!member) return;
    setCheckingInId(member.id);
    try {
      await apiClient.checkIn({
        member_id: member.user_id || member.id,
        member_code: member.member_code,
        qr_token: member.qr_code_token,
        method: 'manual_reception',
      });
      setNotification({
        type: 'success',
        message: `✅ ${member.name} (${member.member_code}) checked in successfully for today's workout!`,
      });
      fetchMembers();
    } catch (err) {
      const msg = err.data?.message || err.message || 'Check-in failed';
      setNotification({
        type: 'danger',
        message: `⚠️ Check-in failed for ${member.name}: ${msg}`,
      });
    } finally {
      setCheckingInId(null);
    }
  };

  // Universal Export Handler: Supports Native Microsoft Excel (.xlsx) & CSV (.csv) across all members/pages
  const handleExportData = async (format = 'excel') => {
    setIsExporting(true);
    setShowExportMenu(false);
    try {
      // 1. Fetch all members with all: 1 and high per_page matching active filters
      const res = await apiClient.getMembers({
        search: search?.trim() || undefined,
        status: statusFilter || undefined,
        gender: genderFilter || undefined,
        all: 1,
        per_page: 10000,
      });

      let allMembersList = [];
      if (Array.isArray(res?.data)) {
        allMembersList = [...res.data];
      } else if (Array.isArray(res)) {
        allMembersList = [...res];
      }

      // 2. Fail-safe pagination fallback if the backend returned paginated pages
      if (res?.last_page && res.last_page > 1 && res.current_page === 1) {
        for (let p = 2; p <= res.last_page; p++) {
          try {
            const pageRes = await apiClient.getMembers({
              search: search?.trim() || undefined,
              status: statusFilter || undefined,
              gender: genderFilter || undefined,
              page: p,
              per_page: res.per_page || 15,
            });
            if (Array.isArray(pageRes?.data)) {
              allMembersList.push(...pageRes.data);
            }
          } catch (pageErr) {
            console.warn(`Could not fetch export page ${p}:`, pageErr);
          }
        }
      }

      // Fallback to loaded members in state if API returned empty
      if (allMembersList.length === 0 && members && members.length > 0) {
        allMembersList = [...members];
      }

      if (allMembersList.length === 0) {
        setNotification({ type: 'warning', message: 'No members available to export.' });
        return;
      }

      const dateStamp = new Date().toISOString().split('T')[0];

      if (format === 'excel') {
        // Native Microsoft Excel (.xlsx) Workbook export
        const XLSX = await import('xlsx');
        const excelRows = allMembersList.map((m) => ({
          'Member Code': m.member_code || '',
          'Full Name': m.name || '',
          'Phone': m.phone || '',
          'Email': m.email || '',
          'Gender': m.gender ? (m.gender.charAt(0).toUpperCase() + m.gender.slice(1)) : '',
          'Status': m.status ? (m.status.charAt(0).toUpperCase() + m.status.slice(1)) : '',
          'Active Plan': m.active_subscription?.plan_name || 'Standard',
          'Expiry Date': m.active_subscription?.end_date || m.card_expires_at || '',
          'Blood Type': m.blood_type || '',
          'Emergency Contact': m.emergency_contact_name || '',
          'Emergency Phone': m.emergency_contact_phone || '',
        }));

        const worksheet = XLSX.utils.json_to_sheet(excelRows);

        // Auto-configure column widths for pristine Excel presentation
        worksheet['!cols'] = [
          { wch: 15 }, // Member Code
          { wch: 25 }, // Full Name
          { wch: 18 }, // Phone
          { wch: 30 }, // Email
          { wch: 12 }, // Gender
          { wch: 12 }, // Status
          { wch: 20 }, // Active Plan
          { wch: 15 }, // Expiry Date
          { wch: 12 }, // Blood Type
          { wch: 22 }, // Emergency Contact
          { wch: 18 }, // Emergency Phone
        ];

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Tigat Gym Members');
        XLSX.writeFile(workbook, `tigat_gym_all_members_${dateStamp}.xlsx`);

        setNotification({
          type: 'success',
          message: `Successfully exported all ${allMembersList.length} members to Microsoft Excel (.xlsx)!`,
        });
      } else {
        // Excel-compatible CSV with UTF-8 BOM
        const headers = [
          'Member Code',
          'Full Name',
          'Phone',
          'Email',
          'Gender',
          'Status',
          'Plan',
          'Expiry Date',
          'Blood Type',
          'Emergency Contact',
          'Emergency Phone',
        ];

        const rows = allMembersList.map((m) => [
          `"${m.member_code || ''}"`,
          `"${(m.name || '').replace(/"/g, '""')}"`,
          `"${m.phone || ''}"`,
          `"${m.email || ''}"`,
          `"${m.gender || ''}"`,
          `"${m.status || ''}"`,
          `"${m.active_subscription?.plan_name || 'Standard'}"`,
          `"${m.active_subscription?.end_date || m.card_expires_at || ''}"`,
          `"${m.blood_type || ''}"`,
          `"${(m.emergency_contact_name || '').replace(/"/g, '""')}"`,
          `"${m.emergency_contact_phone || ''}"`,
        ]);

        // Prepend UTF-8 BOM '\uFEFF' so Excel automatically opens CSV in proper UTF-8
        const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.setAttribute('href', url);
        link.setAttribute('download', `tigat_gym_all_members_${dateStamp}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setNotification({
          type: 'success',
          message: `Successfully exported all ${allMembersList.length} members to CSV!`,
        });
      }
    } catch (err) {
      setNotification({
        type: 'danger',
        message: `Export failed: ${err.message || 'Unknown error occurred'}`,
      });
    } finally {
      setIsExporting(false);
    }
  };


  const sortedMembers = useMemo(() => {
    const list = [...members];
    list.sort((a, b) => {
      let valA = '';
      let valB = '';
      if (sortField === 'name') {
        valA = (a.name || '').toLowerCase();
        valB = (b.name || '').toLowerCase();
      } else if (sortField === 'status') {
        valA = (a.status || '').toLowerCase();
        valB = (b.status || '').toLowerCase();
      } else if (sortField === 'expiry') {
        valA = a.active_subscription?.end_date || a.card_expires_at || '';
        valB = b.active_subscription?.end_date || b.card_expires_at || '';
      }
      if (valA < valB) return sortDir === 'asc' ? -1 : 1;
      if (valA > valB) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [members, sortField, sortDir]);

  const getMemberPlanStatusMeta = (m) => {
    const activeSub = m.active_subscription;
    const latestSub = m.latest_subscription;
    const planLabel = activeSub?.plan_name || latestSub?.plan_name || 'No Plan Assigned';

    if (m.status === 'suspended') {
      return { planLabel, pillClass: 'pill-suspended', pillLabel: 'SUSPENDED' };
    }
    if (m.status === 'inactive') {
      return { planLabel, pillClass: 'pill-at-risk', pillLabel: 'INACTIVE' };
    }
    if (activeSub) {
      return { planLabel: activeSub.plan_name || 'Active Plan', pillClass: 'pill-active', pillLabel: 'ACTIVE' };
    }
    if (latestSub?.status === 'cancelled') {
      return { planLabel: latestSub.plan_name || 'Membership Pass', pillClass: 'pill-cancelled', pillLabel: 'CANCELLED' };
    }
    if (latestSub?.status === 'frozen') {
      return { planLabel: latestSub.plan_name || 'Membership Pass', pillClass: 'pill-at-risk', pillLabel: 'FROZEN' };
    }
    if (latestSub) {
      return { planLabel: latestSub.plan_name || 'Membership Pass', pillClass: 'pill-lost', pillLabel: 'EXPIRED' };
    }
    return { planLabel: 'No Plan Assigned', pillClass: 'pill-lost', pillLabel: 'NO PLAN' };
  };

  const getExpiryMeta = (m) => {
    const activeSub = m.active_subscription;
    const latestSub = m.latest_subscription;

    if (!activeSub?.end_date) {
      if (latestSub?.status === 'cancelled') {
        const refDate = latestSub.cancelled_at || latestSub.end_date;
        const formattedCancel = refDate
          ? new Date(refDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
          : '—';
        return { text: 'PASS CANCELLED', isExpired: true, date: formattedCancel, color: 'text-red' };
      }
      if (latestSub?.status === 'frozen') {
        const untilStr = latestSub.frozen_until
          ? new Date(latestSub.frozen_until).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase()
          : '—';
        return { text: 'PASS FROZEN', isExpired: false, date: untilStr, color: 'text-warning' };
      }
      if (latestSub?.end_date) {
        const end = new Date(latestSub.end_date);
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
        const diffDays = Math.ceil((endDay - today) / 86400000);
        const formattedDate = end.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();
        return {
          text: `EXPIRED ${Math.max(1, Math.abs(diffDays))}D AGO`,
          isExpired: true,
          date: formattedDate,
          color: 'text-red',
        };
      }
      return { text: 'NO ACTIVE PLAN', isExpired: true, date: '—', color: 'text-muted' };
    }
    const end = new Date(activeSub.end_date);
    const formattedDate = end.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase();

    let diffDays;
    if (typeof activeSub.days_remaining === 'number') {
      diffDays = activeSub.days_remaining;
    } else {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
      diffDays = Math.ceil((endDay - today) / 86400000);
    }

    if (diffDays <= 0) {
      return {
        text: diffDays === 0 ? 'EXPIRES TODAY' : `EXPIRED ${Math.abs(diffDays)}D AGO`,
        isExpired: diffDays < 0,
        date: formattedDate,
        color: diffDays === 0 ? 'text-warning' : 'text-red'
      };
    }
    return { text: `IN ${diffDays} DAYS`, isExpired: false, date: formattedDate, color: 'text-green' };
  };

  return (
    <div className="member-directory-container gymflow-view">
      {/* Header Action Bar matching Dashboard */}
      <section className="clean-dash-header-row" style={{ marginBottom: 12 }}>
        <div>
          <h1 className="clean-dash-title">{isTrainer ? 'My Athletes' : 'Membership Management'}</h1>
          {isTrainer && (
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--gym-text-muted, #64748b)' }}>
              Assigned athlete roster under your personal coaching & mentorship
            </p>
          )}
        </div>
        {isStaff && !isTrainer && (
          <div className="clean-dash-actions">
            <button
              type="button"
              className="btn-clean-add-member"
              onClick={handleOpenRegisterModal}
              title="Register a new member at reception desk"
            >
              <Icons.UserPlus size={15} />
              <span>Add New Member</span>
            </button>
          </div>
        )}
      </section>

      {/* Trainer Notification Bar: Suspended or Inactive Athletes */}
      {isTrainer && members.some((m) => m.status === 'suspended' || m.status === 'inactive') && (
        <div
          style={{
            marginBottom: 16,
            padding: '12px 18px',
            borderRadius: 10,
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            color: '#ef4444',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Icons.AlertTriangle size={18} color="#ea580c" />
            <div>
              <strong style={{ fontSize: 13, display: 'block' }}>
                Coaching Alert: {members.filter((m) => m.status === 'suspended').length} Suspended & {members.filter((m) => m.status === 'inactive').length} Inactive Athletes
              </strong>
              <span style={{ fontSize: 12, opacity: 0.9 }}>
                Members marked as suspended or inactive cannot be admitted for training sessions until cleared by management.
              </span>
            </div>
          </div>
          <span
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              background: '#ef4444',
              color: '#ffffff',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.04em',
            }}
          >
            ACTION REQUIRED
          </span>
        </div>
      )}

      {/* 4 Top Stat KPI Cards (Unified Clean TigatGym Design) */}
      <div className="clean-kpi-grid" style={{ marginBottom: 20 }}>
        {/* Card 1: Total Members */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Total Members</span>
            <div className="clean-kpi-icon" title="Total Members">
              <Icons.Users size={16} />
            </div>
          </div>
          <div className="kpi-value">{totalMembers || members.length || 0}</div>
          <span className="kpi-trend trend-positive">+4.5% this month</span>
        </div>

        {/* Card 2: Expiring Soon */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Expiring Soon</span>
            <div className="clean-kpi-icon" title="Expiring Soon">
              <Icons.Clock size={16} />
            </div>
          </div>
          <div className="kpi-value">0</div>
          <span className="kpi-trend" style={{ color: '#64748b' }}>Next 7 days</span>
        </div>

        {/* Card 3: At-Risk */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">At-Risk Members</span>
            <div className="clean-kpi-icon" title="At-Risk Members">
              <Icons.AlertTriangle size={16} />
            </div>
          </div>
          <div className="kpi-value">2</div>
          <span className="kpi-trend trend-negative">Overdue 14+ days</span>
        </div>

        {/* Card 4: Total Dues */}
        <div className="clean-kpi-card">
          <div className="clean-kpi-top">
            <span className="kpi-label">Total Dues</span>
            <div className="clean-kpi-icon" title="Total Dues">
              <Icons.CreditCard size={16} />
            </div>
          </div>
          <div className="kpi-value">0 ETB</div>
          <span className="kpi-trend trend-positive">All accounts settled</span>
        </div>
      </div>

      {/* Notifications: Modern Floating Toast */}
      {notification && (
        <div className={`gymflow-floating-toast toast-${notification.type}`} role="alert">
          {notification.type === 'danger' ? (
            <Icons.AlertTriangle size={18} style={{ color: '#ef4444', flexShrink: 0 }} />
          ) : (
            <Icons.CheckCircle size={18} style={{ color: '#10b981', flexShrink: 0 }} />
          )}
          <span style={{ flex: 1, lineHeight: 1.35 }}>{notification.message}</span>
          <button
            type="button"
            className="btn-dismiss"
            onClick={() => setNotification(null)}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: 18, lineHeight: 1, padding: '0 2px', opacity: 0.7 }}
            title="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {/* Search & Filter Controls Toolbar matching Image 1 */}
      <div className="gymflow-controls-bar">
        {/* Search Input matching Membership search bar perfectly */}
        <div className="search-bar-wrapper" style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            className="form-input search-input-field"
            placeholder="Search by name, phone, reg no, plan, or status..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            style={{
              paddingLeft: 36,
              paddingRight: search ? 34 : 14,
              width: '100%',
              height: 42,
              minHeight: 42,
              boxSizing: 'border-box',
              fontSize: 13.5,
              borderRadius: 8,
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => { setSearch(''); setPage(1); }}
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
              <Icons.X size={14} />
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

        {/* Filter Toggle Button */}
        <button
          type="button"
          className={`gymflow-filter-btn ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
          title="Toggle advanced status and gender filters"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span>FILTERS</span>
        </button>

        {/* Modern Interactive Export Pill & Popover */}
        <div style={{ position: 'relative' }}>
          <div className={`gymflow-export-pill ${showExportMenu ? 'active' : ''}`}>
            {/* Primary Action Button: Immediately downloads Excel (.xlsx) */}
            <button
              type="button"
              className="gymflow-export-action-btn"
              onClick={() => handleExportData('excel')}
              disabled={isExporting}
              title="Download all members in Microsoft Excel (.xlsx)"
            >
              <svg width="13.5" height="13.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ animation: isExporting ? 'spin 1s linear infinite' : 'none' }}>
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              <span>{isExporting ? 'EXPORTING...' : 'EXPORT'}</span>
              <span className="gymflow-export-format-tag">XLSX</span>
            </button>

            {/* Toggle Dropdown Arrow */}
            <button
              type="button"
              className="gymflow-export-toggle-btn"
              onClick={(e) => {
                e.stopPropagation();
                setShowExportMenu((prev) => !prev);
              }}
              disabled={isExporting}
              title="Choose download format: Excel (.xlsx) or CSV"
            >
              <svg className={`export-chevron-icon ${showExportMenu ? 'open' : ''}`} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
          </div>

          {/* Luxury Floating Popover */}
          {showExportMenu && (
            <div className="gymflow-export-popover" onClick={(e) => e.stopPropagation()}>
              <div className="export-popover-header">
                <span>EXPORT DIRECTORY</span>
                <span className="export-count-pill">{totalMembers || members.length} members</span>
              </div>

              {/* Option 1: Microsoft Excel */}
              <button
                type="button"
                className="export-format-tile tile-excel"
                onClick={() => handleExportData('excel')}
              >
                <div className="export-tile-icon icon-excel">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="16" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                </div>
                <div className="export-tile-meta">
                  <div className="export-tile-title-row">
                    <span className="export-tile-title">Microsoft Excel</span>
                    <span className="export-badge-recommended">RECOMMENDED</span>
                  </div>
                  <div className="export-tile-desc">Formatted .xlsx workbook with auto-fitted columns</div>
                </div>
                <svg className="export-tile-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>

              {/* Option 2: CSV Spreadsheet */}
              <button
                type="button"
                className="export-format-tile tile-csv"
                onClick={() => handleExportData('csv')}
              >
                <div className="export-tile-icon icon-csv">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" />
                    <line x1="16" y1="17" x2="8" y2="17" />
                    <line x1="10" y1="9" x2="8" y2="9" />
                  </svg>
                </div>
                <div className="export-tile-meta">
                  <div className="export-tile-title-row">
                    <span className="export-tile-title">CSV Document</span>
                    <span className="export-badge-universal">UNIVERSAL</span>
                  </div>
                  <div className="export-tile-desc">UTF-8 BOM comma-separated spreadsheet (.csv)</div>
                </div>
                <svg className="export-tile-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </button>

              <div className="export-popover-footer">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#ff7a00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
                </svg>
                <span>Exports all pages & applied filters in one single file</span>
              </div>
            </div>
          )}
        </div>

        {/* Table / Cards View Mode Switcher */}
        <div className="gymflow-view-switcher">
          <button
            type="button"
            className={`view-mode-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
            title="Table View"
          >
            TABLE
          </button>
          <button
            type="button"
            className={`view-mode-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={() => setViewMode('cards')}
            title="Cards View"
          >
            CARDS
          </button>
        </div>
      </div>

      {/* Collapsible Filter Dropdowns */}
      {showFilters && (
        <div className="gymflow-expanded-filters">
          <div className="filter-group">
            <label>Status:</label>
            <select
              className="gymflow-select"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive / At-Risk</option>
              <option value="suspended">Suspended / Lost</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Gender:</label>
            <select
              className="gymflow-select"
              value={genderFilter}
              onChange={(e) => {
                setGenderFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Genders</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Members View (Table Mode matching Image 1) */}
      {viewMode === 'table' ? (
        <div className="gymflow-table-wrapper">
          <table className="gymflow-table">
            <thead>
              <tr>
                <th
                  onClick={() => handleSort('name')}
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                  title="Click to sort by Member Name"
                >
                  MEMBER <span style={{ opacity: sortField === 'name' ? 1 : 0.4, fontSize: 11 }}>{sortField === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}</span>
                </th>
                <th>
                  ENGAGEMENT
                  <span className="th-subtext">Green = checked in</span>
                </th>
                <th
                  onClick={() => handleSort('status')}
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                  title="Click to sort by Plan / Status"
                >
                  PLAN / STATUS <span style={{ opacity: sortField === 'status' ? 1 : 0.4, fontSize: 11 }}>{sortField === 'status' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}</span>
                </th>
                <th
                  onClick={() => handleSort('expiry')}
                  style={{ cursor: 'pointer', userSelect: 'none' }}
                  title="Click to sort by Expiry Date"
                >
                  EXPIRY <span style={{ opacity: sortField === 'expiry' ? 1 : 0.4, fontSize: 11 }}>{sortField === 'expiry' ? (sortDir === 'asc' ? '▲' : '▼') : '↕'}</span>
                </th>
                {!isTrainer && (
                  <th className="text-right" style={{ minWidth: 200 }}>ACTIONS</th>
                )}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <TableSkeletonRows rows={8} columns={isTrainer ? 4 : 5} />
              ) : members.length === 0 ? (
                <tr>
                  <td colSpan={isTrainer ? 4 : 5} className="text-center py-5 text-muted">
                    No gym members found matching criteria.
                  </td>
                </tr>
              ) : (
                sortedMembers.map((m, idx) => {
                  const expiry = getExpiryMeta(m);
                  const initials = m.name?.charAt(0).toLowerCase() || 'm';

                  // Dynamic color tag for initial square
                  const avatarColors = ['#1e293b', '#d97706', '#0f766e', '#4338ca', '#be123c'];
                  const avatarBg = avatarColors[idx % avatarColors.length];

                  return (
                    <tr key={m.id}>
                      {/* Member Info: Square Initial Avatar + Name + Phone + ID */}
                      <td>
                        <div className="gymflow-member-cell">
                          <div
                            className="gymflow-avatar-square"
                            style={{ backgroundColor: avatarBg }}
                          >
                            {initials}
                          </div>
                          <div className="gymflow-member-meta">
                            <span className="member-name-text">{m.name}</span>
                            <span className="member-phone-text">{m.phone}</span>
                            <span className="member-id-text">{m.member_code || 'PENDING ID'}</span>
                          </div>
                        </div>
                      </td>

                      {/* Engagement: Real 7-Day Attendance Dots + Days Since Last Visit */}
                      <td>
                        {(() => {
                          const engagement = m.engagement || {};
                          const dots = Array.isArray(engagement.dots) && engagement.dots.length === 7
                            ? engagement.dots
                            : [false, false, false, false, false, false, false];
                          const visitLabel = engagement.last_visit_label || 'NEVER';
                          const recentCount = Number(engagement.recent_7d_visits || 0);
                          const isNever = visitLabel === 'NEVER';
                          const isToday = visitLabel === 'TODAY';
                          return (
                            <div
                              className="gymflow-engagement-cell"
                              title={`${recentCount} check-in${recentCount === 1 ? '' : 's'} in the last 7 days • Last visit: ${visitLabel}`}
                            >
                              <div className="engagement-dots">
                                {dots.map((visited, dotIdx) => (
                                  <span
                                    key={dotIdx}
                                    className={`eng-dot ${visited ? 'dot-active' : 'dot-muted'}`}
                                  ></span>
                                ))}
                              </div>
                              <span
                                className="engagement-label"
                                style={isToday ? { color: '#10b981' } : isNever ? { opacity: 0.72 } : undefined}
                              >
                                {visitLabel}
                              </span>
                            </div>
                          );
                        })()}
                      </td>

                      {/* Plan / Status */}
                      <td>
                        {(() => {
                          const statusMeta = getMemberPlanStatusMeta(m);
                          return (
                            <div className="gymflow-plan-cell">
                              <span className="plan-name-title">
                                {statusMeta.planLabel}
                              </span>
                              <span className={`gymflow-status-pill ${statusMeta.pillClass}`}>
                                • {statusMeta.pillLabel}
                              </span>
                          {/* Personal Coach Status Badge (Staff only - hidden on trainer my athlete dashboard) */}
                          {!isTrainer && (
                            m.assigned_trainer ? (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '2px 8px',
                                  borderRadius: 10,
                                  fontSize: 10.5,
                                  fontWeight: 700,
                                  background: 'rgba(230, 124, 0, 0.12)',
                                  color: '#ea580c',
                                  border: '1px solid rgba(230, 124, 0, 0.3)',
                                  marginTop: 4,
                                }}
                                title={`Coach: ${m.assigned_trainer.name} (${m.assigned_trainer.specialization || 'Personal Trainer'}) — ${m.assigned_trainer.days_remaining ?? 30} days remaining`}
                              >
                                <Icons.Dumbbell size={11} color="#ea580c" />
                                <span>Coach {m.assigned_trainer.name?.split(' ')[0]} ({m.assigned_trainer.days_remaining ?? 30}d)</span>
                              </span>
                            ) : (
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 4,
                                  padding: '2px 8px',
                                  borderRadius: 10,
                                  fontSize: 10.5,
                                  fontWeight: 600,
                                  background: 'rgba(100, 116, 139, 0.08)',
                                  color: '#64748b',
                                  border: '1px solid rgba(100, 116, 139, 0.2)',
                                  marginTop: 4,
                                }}
                                title="Normal gymer without personal coach (Self-Workout)"
                              >
                                <Icons.User size={11} color="#64748b" />
                                <span>Normal Gymer</span>
                              </span>
                            )
                          )}
                          {m.status === 'suspended' && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontSize: 10.5,
                                fontWeight: 700,
                                background: 'rgba(239, 68, 68, 0.15)',
                                color: '#ef4444',
                                border: '1px solid rgba(239, 68, 68, 0.35)',
                                marginTop: 4,
                              }}
                              title={m.suspension_reason ? `Suspended: ${m.suspension_reason}` : 'Account suspended by management'}
                            >
                              <Icons.AlertTriangle size={11} color="#ef4444" />
                              <span>Suspended {m.suspension_reason ? `· ${m.suspension_reason}` : ''}</span>
                            </span>
                          )}
                          {m.status === 'inactive' && (
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 4,
                                padding: '2px 8px',
                                borderRadius: 10,
                                fontSize: 10.5,
                                fontWeight: 700,
                                background: 'rgba(245, 158, 11, 0.15)',
                                color: '#d97706',
                                border: '1px solid rgba(245, 158, 11, 0.35)',
                                marginTop: 4,
                              }}
                              title="Membership pass inactive or expired"
                            >
                              <Icons.Clock size={11} color="#d97706" />
                              <span>Inactive Pass</span>
                            </span>
                          )}
                        </div>
                          );
                        })()}
                      </td>

                      {/* Expiry */}
                      <td>
                        <div className="gymflow-expiry-cell">
                          <span className={`expiry-status-text ${expiry.color}`}>
                            {expiry.text}
                          </span>
                          <span className="expiry-date-text">
                            {expiry.date}
                          </span>
                        </div>
                      </td>

                      {/* Quick Action Buttons: Pass & 3-Dot Management (Staff only - hidden on trainer dashboard) */}
                      {!isTrainer && (
                        <td className="text-right">
                          <div className="gymflow-table-actions">
                            {/* QR Pass Button */}
                            <button
                              type="button"
                              className="btn-tbl-action btn-tbl-pass"
                              onClick={() => setSelectedMember(m)}
                              title="View 1-Year Permanent Member Card & QR Pass"
                            >
                              <Icons.QrCode size={13} />
                              <span>Pass</span>
                            </button>

                            {/* 3. More Actions Dropdown Menu */}
                            {isStaff && (
                              <div className="gymflow-dropdown-wrap">
                                <button
                                  type="button"
                                  className={`btn-tbl-more ${openMenuMemberId === m.id ? 'active' : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenMenuMemberId(openMenuMemberId === m.id ? null : m.id);
                                  }}
                                  title="More Management Actions"
                                  aria-label="More actions"
                                >
                                  ⋮
                                </button>

                                {openMenuMemberId === m.id && (
                                  <div className="gymflow-dropdown-menu" onClick={(e) => e.stopPropagation()}>
                                    {isStaff && (
                                      <button
                                        type="button"
                                        className="dropdown-item"
                                        onClick={() => {
                                          setOpenMenuMemberId(null);
                                          handleOpenEdit(m);
                                        }}
                                      >
                                        <Icons.Edit size={14} />
                                        <span>Edit Profile Details</span>
                                      </button>
                                    )}

                                    {isStaff && (
                                      <button
                                        type="button"
                                        className="dropdown-item"
                                        onClick={() => {
                                          setOpenMenuMemberId(null);
                                          handleOpenRenewModal(m);
                                        }}
                                      >
                                        <Icons.Refresh size={14} />
                                        <span>Renew / Assign Plan</span>
                                      </button>
                                    )}

                                    {/* Personal Coach Actions */}
                                    {isStaff && (
                                      !m.assigned_trainer ? (
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => {
                                            setOpenMenuMemberId(null);
                                            handleOpenAssignCoach(m);
                                          }}
                                        >
                                          <Icons.Dumbbell size={14} color="#ea580c" />
                                          <span>Add Personal Coach (Trainer Fee Only)</span>
                                        </button>
                                      ) : (
                                        <button
                                          type="button"
                                          className="dropdown-item"
                                          onClick={() => {
                                            setOpenMenuMemberId(null);
                                            handleOpenChangeCoach(m);
                                          }}
                                        >
                                          <Icons.RotateCw size={14} color="#0284c7" />
                                          <span>Switch / Change Coach</span>
                                        </button>
                                      )
                                    )}

                                    {isStaff && m.status === 'active' && (
                                      <button
                                        type="button"
                                        className="dropdown-item"
                                        disabled={checkingInId === m.id}
                                        onClick={() => {
                                          setOpenMenuMemberId(null);
                                          handleQuickCheckIn(m);
                                        }}
                                      >
                                        <Icons.CheckCircle size={14} />
                                        <span>{checkingInId === m.id ? 'Checking In...' : 'Quick Check-In'}</span>
                                      </button>
                                    )}

                                    {isStaff && (
                                      <button
                                        type="button"
                                        className="dropdown-item"
                                        onClick={() => {
                                          setOpenMenuMemberId(null);
                                          handleRegenerateQr(m.id);
                                        }}
                                      >
                                        <Icons.Zap size={14} />
                                        <span>Regenerate QR Token</span>
                                      </button>
                                    )}

                                    {isManagement && (
                                      <>
                                        <div className="dropdown-divider"></div>
                                        {m.status === 'suspended' ? (
                                          <button
                                            type="button"
                                            className="dropdown-item"
                                            style={{ color: '#16a34a' }}
                                            onClick={() => {
                                              setOpenMenuMemberId(null);
                                              handleReactivateMember(m);
                                            }}
                                          >
                                            <Icons.Check size={14} />
                                            <span>Reactivate Account</span>
                                          </button>
                                        ) : (
                                          <button
                                            type="button"
                                            className="dropdown-item"
                                            style={{ color: '#dc2626' }}
                                            onClick={() => {
                                              setOpenMenuMemberId(null);
                                              handlePromptSuspendMember(m);
                                            }}
                                          >
                                            <Icons.AlertTriangle size={14} />
                                            <span>Suspend Member</span>
                                          </button>
                                        )}
                                        <button
                                          type="button"
                                          className="dropdown-item dropdown-item-danger"
                                          onClick={() => {
                                            setOpenMenuMemberId(null);
                                            handlePromptDeleteMember(m);
                                          }}
                                        >
                                          <Icons.Trash size={14} />
                                          <span>Delete Member</span>
                                        </button>
                                      </>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Cards Mode */
        <div className="gymflow-cards-grid">
          {sortedMembers.map((m, idx) => {
            const expiry = getExpiryMeta(m);
            const initials = m.name?.charAt(0).toLowerCase() || 'm';
            const statusMeta = getMemberPlanStatusMeta(m);
            const avatarColors = ['#1e293b', '#d97706', '#0f766e', '#4338ca', '#be123c'];
            const avatarBg = avatarColors[idx % avatarColors.length];

            return (
              <div key={m.id} className="gymflow-card-item">
                <div className="card-item-top">
                  <div className="gymflow-avatar-square" style={{ backgroundColor: avatarBg }}>
                    {initials}
                  </div>
                  <div>
                    <h4 className="member-name-text">{m.name}</h4>
                    <span className="member-id-text">{m.member_code}</span>
                  </div>
                  <span className={`gymflow-status-pill ${statusMeta.pillClass}`}>
                    • {statusMeta.pillLabel}
                  </span>
                </div>

                <div className="card-item-mid">
                  <div><strong>Phone:</strong> {m.phone}</div>
                  <div><strong>Plan:</strong> {statusMeta.planLabel}</div>
                  <div className={expiry.color}><strong>Expiry:</strong> {expiry.text}</div>
                  {!isTrainer && (
                    m.assigned_trainer ? (
                      <div style={{ color: '#ea580c', fontWeight: 700, fontSize: 11.5, marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Icons.Dumbbell size={12} color="#ea580c" />
                        <span>Coach {m.assigned_trainer.name} ({m.assigned_trainer.days_remaining ?? 30}d left)</span>
                      </div>
                    ) : (
                      <div style={{ color: '#64748b', fontSize: 11, marginTop: 4, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <Icons.User size={12} color="#64748b" />
                        <span>Normal Gymer (Self-Workout)</span>
                      </div>
                    )
                  )}
                  {m.status === 'suspended' && (
                    <div style={{ color: '#ef4444', fontWeight: 700, fontSize: 11, marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Icons.AlertTriangle size={12} color="#ef4444" />
                      <span>Suspended: {m.suspension_reason || 'Management block'}</span>
                    </div>
                  )}
                  {m.status === 'inactive' && (
                    <div style={{ color: '#d97706', fontWeight: 700, fontSize: 11, marginTop: 3, display: 'flex', alignItems: 'center', gap: 5 }}>
                      <Icons.Clock size={12} color="#d97706" />
                      <span>Inactive / Expired Pass</span>
                    </div>
                  )}
                </div>

                {!isTrainer && (
                  <div className="card-item-bottom">
                    <button
                      type="button"
                      className="btn btn-secondary btn-xs"
                      onClick={() => setSelectedMember(m)}
                    >
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <Icons.QrCode size={13} /> QR Pass
                      </span>
                    </button>
                    {isStaff && (
                      !m.assigned_trainer ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-xs"
                          onClick={() => handleOpenAssignCoach(m)}
                          title="Add Personal Coach (Trainer Fee Only)"
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Icons.Dumbbell size={12} />
                            <span>+Coach</span>
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="btn btn-secondary btn-xs"
                          onClick={() => handleOpenChangeCoach(m)}
                          title="Switch / Change Coach"
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <Icons.RotateCw size={12} />
                            <span>Coach</span>
                          </span>
                        </button>
                      )
                    )}
                    {isStaff && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => handleOpenEdit(m)}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <Icons.Edit size={13} /> Edit
                        </span>
                      </button>
                    )}
                    {isStaff && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs"
                        onClick={() => handleOpenRenewModal(m)}
                        title="Renew / Assign Plan"
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <Icons.Refresh size={13} /> Renew
                        </span>
                      </button>
                    )}
                    {isManagement && (
                      <button
                        type="button"
                        className="btn-action-icon btn-danger-icon"
                        onClick={() => handlePromptDeleteMember(m)}
                        title="Delete member record"
                        aria-label="Delete member record"
                      >
                        <Icons.Trash size={14} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ← Previous
          </button>
          <span>Page {page} of {totalPages}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next →
          </button>
        </div>
      )}

      {/* Modal 1: Register New Member (Spacious One-Page Layout) */}
      {isRegisterOpen && (
        <div className="modal-backdrop">
          <div className="modal-card modal-card-wide modal-card-register-fit modal-card-register-roomy">
            <div className="modal-header-compact">
              <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                <div style={{ width: 36, height: 36, borderRadius: 9, background: '#fff7ed', color: '#E67C00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.UserPlus size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#0f172a' }}>Register New Member</h3>
                  <span style={{ fontSize: 12, color: '#64748b' }}>Front-desk digital registration & instant pass issuance</span>
                </div>
              </div>
              <button type="button" className="btn-close" onClick={handleCloseRegisterModal}>×</button>
            </div>

            <form onSubmit={handleRegisterSubmit} noValidate style={{ margin: 0, display: 'flex', flexDirection: 'column', flex: 1 }}>
              {/* In-Modal Alert Banner for Immediate Visibility */}
              {registerError && (
                <div style={{
                  background: '#fef2f2',
                  border: '1.5px solid #ef4444',
                  borderRadius: 8,
                  padding: '9px 12px',
                  marginBottom: 10,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: '#991b1b',
                  fontSize: 12,
                  fontWeight: 700,
                  boxShadow: '0 2px 8px rgba(239, 68, 68, 0.12)',
                }}>
                  <Icons.AlertCircle size={16} style={{ flexShrink: 0, color: '#dc2626' }} />
                  <span style={{ flex: 1 }}>{registerError}</span>
                  <button
                    type="button"
                    onClick={() => setRegisterError('')}
                    style={{ background: 'transparent', border: 'none', color: '#991b1b', cursor: 'pointer', fontSize: 16, lineHeight: 1, padding: '0 4px' }}
                    title="Dismiss alert"
                  >
                    ×
                  </button>
                </div>
              )}
              <div className="reg-form-grid">
                {/* Column 1: Member Profile & Emergency Details */}
                <div className="reg-form-col">
                  <div className="reg-section-badge">
                    <Icons.CheckCircle size={12} />
                    <span>1. Member Profile & Identity</span>
                  </div>

                  {/* Full Name & Phone */}
                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Full Name <span style={{ color: '#E67C00' }}>*</span></label>
                      <input
                        type="text"
                        required
                        className={`reg-control ${formErrors.name ? 'input-error' : ''}`}
                        placeholder="Enter full name"
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                        onBlur={() => handleFieldBlur('name')}
                      />
                      {formErrors.name && <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.name}</span>}
                    </div>

                    <div className="reg-form-group">
                      <label>Phone Number <span style={{ color: '#E67C00' }}>*</span></label>
                      <input
                        type="text"
                        required
                        className={`reg-control ${formErrors.phone ? 'input-error' : ''}`}
                        placeholder="Enter phone number (09... or +251...)"
                        value={formData.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                        onBlur={() => handleFieldBlur('phone')}
                      />
                      {formErrors.phone && <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.phone}</span>}
                    </div>
                  </div>

                  {/* Email & Gender */}
                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        className={`reg-control ${formErrors.email ? 'input-error' : ''}`}
                        placeholder="Enter email address (optional)"
                        value={formData.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                        onBlur={() => handleFieldBlur('email')}
                      />
                      {formErrors.email && <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.email}</span>}
                    </div>

                    <div className="reg-form-group">
                      <label>Gender</label>
                      <select
                        className="reg-control"
                        value={formData.gender}
                        onChange={(e) => handleFieldChange('gender', e.target.value)}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  {/* DOB & Residential Address */}
                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <label>Date of Birth</label>
                        {formData.date_of_birth && !formErrors.date_of_birth && (
                          <span style={{ fontSize: 10.5, fontWeight: 700, color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                            <Icons.Check size={10} /> Age: {calculateAge(formData.date_of_birth)} yrs
                          </span>
                        )}
                      </div>
                      <input
                        type="date"
                        className={`reg-control ${formErrors.date_of_birth ? 'input-error' : ''}`}
                        max={maxDobString}
                        min="1920-01-01"
                        value={formData.date_of_birth}
                        onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
                        onBlur={() => handleFieldBlur('date_of_birth')}
                        onClick={(e) => openDatePicker(e.currentTarget)}
                        style={{ cursor: 'pointer' }}
                        title="Click to select birth date"
                      />
                      {formErrors.date_of_birth && <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.date_of_birth}</span>}
                    </div>

                    <div className="reg-form-group">
                      <label>Residential Address</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="Enter residential address"
                        value={formData.address}
                        onChange={(e) => handleFieldChange('address', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Emergency Contact */}
                  <div className="reg-section-badge" style={{ marginTop: 6 }}>
                    <span>Emergency Contact</span>
                  </div>
                  <div className="reg-form-row-3">
                    <div className="reg-form-group">
                      <label>Contact Name</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="Emergency contact name"
                        value={formData.emergency_contact_name}
                        onChange={(e) => handleFieldChange('emergency_contact_name', e.target.value)}
                      />
                    </div>
                    <div className="reg-form-group">
                      <label>Contact Phone</label>
                      <input
                        type="text"
                        className={`reg-control ${formErrors.emergency_contact_phone ? 'input-error' : ''}`}
                        placeholder="09... or +251..."
                        value={formData.emergency_contact_phone}
                        onChange={(e) => handleFieldChange('emergency_contact_phone', e.target.value)}
                        onBlur={() => handleFieldBlur('emergency_contact_phone')}
                      />
                      {formErrors.emergency_contact_phone && <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.emergency_contact_phone}</span>}
                    </div>
                    <div className="reg-form-group">
                      <label>Relationship</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="e.g. Spouse, Parent"
                        value={formData.emergency_contact_relationship}
                        onChange={(e) => handleFieldChange('emergency_contact_relationship', e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Health Notes */}
                  <div className="reg-section-badge" style={{ marginTop: 6 }}>
                    <span>Fitness Goals & Health Notes</span>
                  </div>
                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Fitness Goals</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="e.g. Weight loss, Strength"
                        value={formData.fitness_goals}
                        onChange={(e) => handleFieldChange('fitness_goals', e.target.value)}
                      />
                    </div>
                    <div className="reg-form-group">
                      <label>Medical Restrictions</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="Health conditions (optional)"
                        value={formData.health_conditions}
                        onChange={(e) => handleFieldChange('health_conditions', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Column 2: Membership Plan, Payment Reception & Pass Issuance */}
                <div className="reg-form-col">
                  <div className="reg-section-badge" style={{ color: '#E67C00' }}>
                    <Icons.CreditCard size={12} />
                    <span>2. Membership Plan & Payment</span>
                  </div>

                  <div className="reg-payment-card">
                    {/* Select Plan */}
                    <div className="reg-form-group">
                      <label style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>
                        Select Membership Plan <span style={{ color: '#E67C00' }}>*</span>
                      </label>
                      <select
                        className={`reg-control ${formErrors.membership_plan_id ? 'input-error' : ''}`}
                        value={formData.membership_plan_id}
                        onChange={(e) => {
                          const pId = e.target.value;
                          const selected = membershipPlans.find((p) => String(p.id) === String(pId));
                          const planPrice = selected ? Number(selected.price) : 0;
                          const coach = (formData.wants_trainer && formData.trainer_id)
                            ? availableTrainers.find((t) => String(t.id) === String(formData.trainer_id))
                            : null;
                          const coachFee = coach ? Number(coach.monthly_fee || 0) : 0;
                          setFormData((prev) => ({
                            ...prev,
                            membership_plan_id: pId,
                            payment_amount: selected ? String(planPrice + coachFee) : '',
                          }));
                          if (formErrors.membership_plan_id) {
                            setFormErrors((prev) => {
                              const next = { ...prev };
                              delete next.membership_plan_id;
                              return next;
                            });
                          }
                        }}
                        style={{
                          borderColor: formErrors.membership_plan_id ? '#ef4444' : '#E67C00',
                          fontWeight: 600,
                          backgroundColor: formErrors.membership_plan_id ? '#fff5f5' : undefined,
                        }}
                      >
                        <option value="">-- Choose a Membership Plan (Required) --</option>
                        {membershipPlans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} — {Number(plan.price).toLocaleString()} ETB ({plan.duration_value} {plan.duration_type}{plan.duration_value > 1 ? 's' : ''})
                          </option>
                        ))}
                      </select>
                      {formErrors.membership_plan_id && (
                        <span className="form-error-text" style={{ fontSize: 10.5, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                          <Icons.AlertCircle size={11} /> {formErrors.membership_plan_id}
                        </span>
                      )}
                    </div>

                    {formData.membership_plan_id && (
                      <>
                        {/* Price & Start Date */}
                        <div className="reg-form-row-2">
                          <div className="reg-form-group">
                            <label>Total Payment Due (ETB)</label>
                            <input
                              type="number"
                              className={`reg-control ${formErrors.payment_amount ? 'input-error' : ''}`}
                              value={formData.payment_amount}
                              onChange={(e) => handleFieldChange('payment_amount', e.target.value)}
                              onBlur={() => handleFieldBlur('payment_amount')}
                              placeholder="Price in ETB"
                              style={{ fontWeight: 700, color: '#E67C00' }}
                            />
                            {formErrors.payment_amount && (
                              <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.payment_amount}</span>
                            )}
                          </div>

                          <div className="reg-form-group">
                            <label>Plan Start Date</label>
                            <input
                              type="date"
                              min={minStartDateString}
                              max={maxStartDateString}
                              className={`reg-control ${formErrors.start_date ? 'input-error' : ''}`}
                              value={formData.start_date}
                              onChange={(e) => handleFieldChange('start_date', e.target.value)}
                              onBlur={() => handleFieldBlur('start_date')}
                              onClick={(e) => openDatePicker(e.currentTarget)}
                              style={{ cursor: 'pointer' }}
                              title="Click to select start day"
                            />
                            {formErrors.start_date && (
                              <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.start_date}</span>
                            )}
                          </div>
                        </div>

                        {/* Personal Trainer / Coach Option */}
                        <div className="reg-form-group" style={{ marginTop: 4, marginBottom: 12, padding: '10px 12px', background: 'rgba(230, 124, 0, 0.05)', borderRadius: 8, border: '1px solid rgba(230, 124, 0, 0.2)' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <label style={{ fontSize: 11, fontWeight: 800, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
                              <span>🏋️</span> Personal Trainer / Coach?
                            </label>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button
                                type="button"
                                onClick={() => {
                                  const selectedPlan = membershipPlans.find((p) => String(p.id) === String(formData.membership_plan_id));
                                  const planPrice = selectedPlan ? Number(selectedPlan.price) : 0;
                                  setFormData((prev) => ({
                                    ...prev,
                                    wants_trainer: false,
                                    trainer_id: '',
                                    payment_amount: String(planPrice),
                                  }));
                                }}
                                style={{
                                  padding: '3px 10px',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  border: !formData.wants_trainer ? '1.5px solid #64748b' : '1px solid #cbd5e1',
                                  background: !formData.wants_trainer ? '#64748b' : '#ffffff',
                                  color: !formData.wants_trainer ? '#ffffff' : '#64748b',
                                  cursor: 'pointer',
                                }}
                              >
                                🧘 No (Self-Workout)
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    wants_trainer: true,
                                  }));
                                }}
                                style={{
                                  padding: '3px 10px',
                                  borderRadius: 6,
                                  fontSize: 11,
                                  fontWeight: 700,
                                  border: formData.wants_trainer ? '1.5px solid #E67C00' : '1px solid #cbd5e1',
                                  background: formData.wants_trainer ? '#E67C00' : '#ffffff',
                                  color: formData.wants_trainer ? '#ffffff' : '#64748b',
                                  cursor: 'pointer',
                                }}
                              >
                                🏋️ Yes (Assign Coach)
                              </button>
                            </div>
                          </div>

                          {formData.wants_trainer && (
                            <div style={{ marginTop: 8 }}>
                              <select
                                className={`reg-control ${formErrors.trainer_id ? 'input-error' : ''}`}
                                value={formData.trainer_id}
                                onChange={(e) => {
                                  const tId = e.target.value;
                                  const coach = availableTrainers.find((t) => String(t.id) === String(tId));
                                  const selectedPlan = membershipPlans.find((p) => String(p.id) === String(formData.membership_plan_id));
                                  const planPrice = selectedPlan ? Number(selectedPlan.price) : 0;
                                  const coachFee = coach ? Number(coach.monthly_fee || 0) : 0;
                                  setFormData((prev) => ({
                                    ...prev,
                                    trainer_id: tId,
                                    payment_amount: String(planPrice + coachFee),
                                  }));
                                  if (formErrors.trainer_id) {
                                    setFormErrors((prev) => {
                                      const next = { ...prev };
                                      delete next.trainer_id;
                                      return next;
                                    });
                                  }
                                }}
                                style={{ fontWeight: 600 }}
                              >
                                <option value="">-- Choose Personal Coach (Required) --</option>
                                {availableTrainers.map((t) => (
                                  <option key={t.id} value={t.id}>
                                    Coach {t.name} — {t.specialization || 'Personal Trainer'} ({t.shift === 'morning' ? '🌅 Morning' : t.shift === 'evening' ? '🌆 Evening' : '☀️ Full Day'}) — +{Number(t.monthly_fee || 0).toLocaleString()} ETB/mo
                                  </option>
                                ))}
                              </select>
                              {formErrors.trainer_id && (
                                <span className="form-error-text" style={{ fontSize: 10.5, color: '#ef4444', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                                  <Icons.AlertCircle size={11} /> {formErrors.trainer_id}
                                </span>
                              )}

                              {/* Coach Preview & Fee Breakdown */}
                              {formData.trainer_id && (() => {
                                const coach = availableTrainers.find((t) => String(t.id) === String(formData.trainer_id));
                                const selectedPlan = membershipPlans.find((p) => String(p.id) === String(formData.membership_plan_id));
                                const planPrice = selectedPlan ? Number(selectedPlan.price) : 0;
                                const coachFee = coach ? Number(coach.monthly_fee || 0) : 0;
                                return (
                                  <div style={{ marginTop: 8, padding: 8, background: '#ffffff', borderRadius: 6, border: '1px solid #fed7aa', fontSize: 11.5 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                                      {coach?.avatar ? (
                                        <img src={coach.avatar} alt={coach.name} style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover' }} />
                                      ) : (
                                        <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                                          {coach?.name?.charAt(0) || 'C'}
                                        </div>
                                      )}
                                      <div style={{ flex: 1 }}>
                                        <span style={{ fontWeight: 700, color: '#0f172a' }}>Coach {coach?.name}</span>
                                        <span style={{ color: '#64748b', fontSize: 10.5, marginLeft: 6 }}>• {coach?.specialization || 'Personal Trainer'}</span>
                                      </div>
                                      <span style={{ fontWeight: 800, color: '#ea580c' }}>+{coachFee.toLocaleString()} ETB/mo</span>
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #e2e8f0', paddingTop: 4, color: '#64748b', fontSize: 10.5 }}>
                                      <span>Gym Plan: {planPrice.toLocaleString()} ETB</span>
                                      <span>+ Coach Fee: {coachFee.toLocaleString()} ETB</span>
                                      <strong style={{ color: '#0f172a' }}>Total: {(planPrice + coachFee).toLocaleString()} ETB</strong>
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          )}
                        </div>

                        {/* Payment Method Toggle (Cash vs Chapa) */}
                        <div className="reg-form-group">
                          <label style={{ fontSize: 11, fontWeight: 700 }}>
                            Payment Method <span style={{ color: '#E67C00' }}>*</span>
                          </label>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                            {[
                              { id: 'cash', label: 'Cash (Desk Drawer)', icon: <Icons.Cash size={14} /> },
                              { id: 'chapa', label: 'Chapa Pay', icon: <Icons.Zap size={14} /> },
                            ].map((m) => (
                              <label
                                key={m.id}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  gap: 6,
                                  padding: '6px 10px',
                                  borderRadius: 7,
                                  background: formData.payment_method === m.id ? '#fff7ed' : '#ffffff',
                                  border: formData.payment_method === m.id ? '2px solid #E67C00' : '1px solid #cbd5e1',
                                  cursor: 'pointer',
                                  fontSize: 11.5,
                                  fontWeight: 700,
                                  color: formData.payment_method === m.id ? '#E67C00' : '#475569',
                                  transition: 'all 0.15s ease',
                                }}
                              >
                                <input
                                  type="radio"
                                  name="reg_payment_method"
                                  value={m.id}
                                  checked={formData.payment_method === m.id}
                                  onChange={() => handleFieldChange('payment_method', m.id)}
                                  style={{ display: 'none' }}
                                />
                                <span style={{ display: 'inline-flex', alignItems: 'center' }}>{m.icon}</span>
                                <span>{m.label}</span>
                              </label>
                            ))}
                          </div>
                        </div>

                        {/* If Chapa: Direct Mobile Money & USSD PIN Push (Dimket Style) */}
                        {formData.payment_method === 'chapa' && (
                          <div style={{
                            background: '#faf5ff',
                            border: '1.5px solid #d8b4fe',
                            borderRadius: 10,
                            padding: 12,
                            marginTop: 10,
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, fontWeight: 800, color: '#6b21a8' }}>
                                <Icons.Zap size={14} />
                                <span>Chapa Direct Mobile Money</span>
                              </div>
                              <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 6px', borderRadius: 4, background: '#f3e8ff', color: '#7e22ce' }}>
                                USSD PIN Push
                              </span>
                            </div>

                            {/* Provider Channel Pills */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginBottom: 10 }}>
                              {CHAPA_PROVIDERS.map((prov) => (
                                <button
                                  key={prov.id}
                                  type="button"
                                  onClick={() => {
                                    setChapaProvider(prov.id);
                                    if (chapaStatus === 'verified') setChapaStatus('idle');
                                  }}
                                  style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    gap: 2,
                                    padding: '6px 4px',
                                    borderRadius: 6,
                                    background: chapaProvider === prov.id ? '#ffffff' : '#f5f3ff',
                                    border: chapaProvider === prov.id ? `2px solid ${prov.color}` : '1px solid #e9d5ff',
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease',
                                    textAlign: 'center',
                                  }}
                                >
                                  <span style={{ fontSize: 13 }}>{prov.icon}</span>
                                  <span style={{ fontSize: 10.5, fontWeight: 800, color: chapaProvider === prov.id ? prov.color : '#4b5563' }}>
                                    {prov.name}
                                  </span>
                                </button>
                              ))}
                            </div>

                            {/* Payer Phone Input */}
                            <div className="reg-form-group" style={{ marginBottom: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontWeight: 700, color: '#374151', marginBottom: 3 }}>
                                <label>Payer Mobile Number <span style={{ color: '#ef4444' }}>*</span></label>
                                <span style={{ color: '#6b21a8' }}>
                                  {CHAPA_PROVIDERS.find(p => p.id === chapaProvider)?.badge}
                                </span>
                              </div>
                              <div style={{ display: 'flex', gap: 6 }}>
                                <input
                                  type="text"
                                  className="reg-control"
                                  placeholder="09... or 07..."
                                  value={chapaPayerPhone || formData.phone}
                                  onChange={(e) => setChapaPayerPhone(e.target.value)}
                                  disabled={chapaStatus === 'verified' || chapaStatus === 'push_sent' || chapaIsLoading}
                                  style={{ height: 32, fontSize: 11.5, fontWeight: 600 }}
                                />
                                {chapaStatus === 'idle' && (
                                  <button
                                    type="button"
                                    onClick={handleChapaSendPush}
                                    disabled={chapaIsLoading || !formData.payment_amount}
                                    className="btn btn-primary"
                                    style={{
                                      height: 32,
                                      padding: '0 12px',
                                      fontSize: 11,
                                      fontWeight: 800,
                                      whiteSpace: 'nowrap',
                                      background: '#7e22ce',
                                      borderColor: '#7e22ce',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 5,
                                    }}
                                  >
                                    {chapaIsLoading ? 'Sending...' : '⚡ Send Push to Phone'}
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* STEP 2: USSD Prompt Sent & Automatic Detection Flow */}
                            {chapaStatus === 'push_sent' && (
                              <div style={{
                                background: '#fdf4ff',
                                border: '1.5px solid #d946ef',
                                borderRadius: 8,
                                padding: 12,
                                marginBottom: 10,
                                textAlign: 'left',
                              }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, marginBottom: 8 }}>
                                  <div style={{
                                    width: 32,
                                    height: 32,
                                    borderRadius: '50%',
                                    background: '#fae8ff',
                                    color: '#a21caf',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}>
                                    <Icons.Zap size={18} />
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                      <div style={{ fontSize: 12, fontWeight: 800, color: '#701a75' }}>
                                        USSD Push Sent to Member's Phone!
                                      </div>
                                      <span style={{
                                        fontSize: 10,
                                        fontWeight: 800,
                                        background: '#f5d0fe',
                                        color: '#86198f',
                                        padding: '2px 7px',
                                        borderRadius: 10,
                                      }}>
                                        Waiting: {chapaElapsedSeconds}s
                                      </span>
                                    </div>
                                    <div style={{ fontSize: 11, color: '#4a044e', marginTop: 3, lineHeight: 1.4 }}>
                                      USSD push prompt sent to <strong>{chapaPayerPhone || formData.phone}</strong> via <strong>{chapaProvider.toUpperCase()}</strong>.
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#86198f', marginTop: 4, fontStyle: 'italic', background: 'rgba(255, 255, 255, 0.7)', padding: '5px 8px', borderRadius: 4, border: '1px solid #f0abfc' }}>
                                      🔒 Member enters their secret PIN/password on their mobile device. The system will <strong>automatically</strong> verify success when approved!
                                    </div>
                                  </div>
                                </div>

                                {/* Chapa Hosted Checkout & Verification Controls */}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginTop: 10, paddingTop: 8, borderTop: '1px dashed #e879f9' }}>
                                  {chapaCheckoutUrl && (
                                    <a
                                      href={chapaCheckoutUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn btn-sm"
                                      style={{
                                        fontSize: 11,
                                        fontWeight: 800,
                                        background: '#E67C00',
                                        color: '#ffffff',
                                        border: 'none',
                                        borderRadius: 6,
                                        padding: '6px 12px',
                                        textDecoration: 'none',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: 5,
                                        boxShadow: '0 2px 8px rgba(230, 124, 0, 0.3)',
                                      }}
                                    >
                                      Proceed to Chapa Checkout ↗
                                    </a>
                                  )}
                                  <button
                                    type="button"
                                    onClick={handleChapaCheckStatusNow}
                                    disabled={chapaIsLoading}
                                    className="btn btn-sm"
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 700,
                                      background: '#0284c7',
                                      color: '#ffffff',
                                      border: 'none',
                                      borderRadius: 6,
                                      padding: '6px 10px',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    {chapaIsLoading ? 'Verifying...' : 'Check Status Now'}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleChapaCancel}
                                    disabled={chapaIsLoading}
                                    className="btn btn-sm"
                                    style={{
                                      fontSize: 10.5,
                                      fontWeight: 600,
                                      background: '#fee2e2',
                                      color: '#b91c1c',
                                      border: '1px solid #fca5a5',
                                      borderRadius: 6,
                                      padding: '6px 9px',
                                      cursor: 'pointer',
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* STEP 3: Verified Status Banner */}
                            {chapaStatus === 'verified' && (
                              <div style={{
                                background: '#ecfdf5',
                                border: '1.5px solid #10b981',
                                borderRadius: 8,
                                padding: '10px 12px',
                                marginBottom: 8,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                              }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#059669', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Icons.Check size={14} />
                                  </div>
                                  <div>
                                    <div style={{ fontSize: 11.5, fontWeight: 800, color: '#065f46' }}>
                                      Payment Authorized Automatically!
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#047857' }}>
                                      Member confirmed on phone • Ref: <span style={{ fontFamily: 'monospace', fontWeight: 700 }}>{formData.payment_reference || chapaTxRef}</span>
                                    </div>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={handleChapaReset}
                                  style={{ border: 'none', background: 'transparent', color: '#64748b', fontSize: 10.5, cursor: 'pointer', textDecoration: 'underline' }}
                                >
                                  Change
                                </button>
                              </div>
                            )}

                            {/* STEP 4: Notice to Desk if Member Cancels */}
                            {chapaStatus === 'cancelled' && (
                              <div style={{
                                background: '#fef2f2',
                                border: '1.5px solid #ef4444',
                                borderRadius: 8,
                                padding: '10px 12px',
                                marginBottom: 8,
                                textAlign: 'left',
                              }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                  <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                    <Icons.AlertTriangle size={14} />
                                  </div>
                                  <div style={{ flex: 1 }}>
                                    <div style={{ fontSize: 11.5, fontWeight: 800, color: '#991b1b' }}>
                                      Notice: Member Cancelled Payment on Phone
                                    </div>
                                    <div style={{ fontSize: 10.5, color: '#b91c1c', marginTop: 2, lineHeight: 1.4 }}>
                                      {chapaNotice || 'The member cancelled or rejected the payment prompt on their phone. No money was deducted.'}
                                    </div>
                                    <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                                      <button
                                        type="button"
                                        onClick={handleChapaSendPush}
                                        className="btn btn-sm"
                                        style={{
                                          fontSize: 10.5,
                                          fontWeight: 700,
                                          background: '#7e22ce',
                                          color: '#ffffff',
                                          border: 'none',
                                          borderRadius: 5,
                                          padding: '4px 10px',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        🔁 Retry Push
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          handleChapaReset();
                                          setFormData((prev) => ({ ...prev, payment_method: 'cash' }));
                                        }}
                                        className="btn btn-sm"
                                        style={{
                                          fontSize: 10.5,
                                          fontWeight: 700,
                                          background: '#16a34a',
                                          color: '#ffffff',
                                          border: 'none',
                                          borderRadius: 5,
                                          padding: '4px 10px',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        💵 Switch to Cash
                                      </button>
                                      <button
                                        type="button"
                                        onClick={handleChapaReset}
                                        style={{
                                          fontSize: 10.5,
                                          color: '#64748b',
                                          background: 'transparent',
                                          border: 'none',
                                          cursor: 'pointer',
                                        }}
                                      >
                                        Dismiss
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            )}

                            {/* Manual Reference Toggle (Optional fallback) */}
                            <div style={{ textAlign: 'right', marginTop: 4 }}>
                              <button
                                type="button"
                                onClick={() => setChapaManualMode(!chapaManualMode)}
                                style={{ border: 'none', background: 'transparent', color: '#7e22ce', fontSize: 10, cursor: 'pointer', textDecoration: 'underline' }}
                              >
                                {chapaManualMode ? 'Hide manual reference' : 'Have manual Chapa receipt code?'}
                              </button>
                            </div>
                            {chapaManualMode && (
                              <div style={{ marginTop: 6 }}>
                                <input
                                  type="text"
                                  className={`reg-control ${formErrors.payment_reference ? 'input-error' : ''}`}
                                  placeholder="Enter payment reference code"
                                  value={formData.payment_reference}
                                  onChange={(e) => handleFieldChange('payment_reference', e.target.value)}
                                  style={{ height: 30, fontSize: 11 }}
                                />
                              </div>
                            )}
                            {formErrors.payment_reference && chapaStatus !== 'verified' && (
                              <span className="form-error-text" style={{ fontSize: 10.5, marginTop: 4 }}>
                                <Icons.AlertCircle size={11} /> {formErrors.payment_reference}
                              </span>
                            )}
                          </div>
                        )}
                      </>
                    )}
                  </div>

                  {/* Instant Summary Pill */}
                  <div className="reg-summary-pill">
                    <div>
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>
                        {formData.name ? formData.name : 'New Member'}
                      </span>
                      <span style={{ color: '#64748b', marginLeft: 6, fontSize: 10.5 }}>
                        • {formData.membership_plan_id ? (membershipPlans.find(p => String(p.id) === String(formData.membership_plan_id))?.name || 'Plan') : 'Registration Only'}
                      </span>
                    </div>
                    <div style={{ fontWeight: 800, color: '#E67C00', fontSize: 12.5 }}>
                      {formData.payment_amount ? `${Number(formData.payment_amount).toLocaleString()} ETB` : '0 ETB'}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="reg-actions-row">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCloseRegisterModal}
                      disabled={isSubmitting}
                      style={{ height: 40, padding: '0 18px', fontSize: 13 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      onClick={handleRegisterSubmit}
                      className="btn btn-primary"
                      style={{ height: 40, padding: '0 22px', fontSize: 13.5, background: '#E67C00', borderColor: '#E67C00', fontWeight: 700 }}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Registering...' : 'Register Member & Issue Pass'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Digital QR Pass & Official Receipt (Shown Immediately After Registration) */}
      {registeredMemberPass && (
        <div className="modal-backdrop">
          <div className="reg-success-modal">
            {/* Close Button */}
            <button
              type="button"
              className="reg-success-close-btn no-print"
              onClick={() => setRegisteredMemberPass(null)}
              title="Close and view directory"
            >
              ✕
            </button>

            {/* Clean Hero Header */}
            <div className="reg-success-header no-print">
              <div className="reg-success-badge-icon">
                <Icons.Check size={24} strokeWidth={2.8} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <h3 className="reg-success-title">Member Registered Successfully!</h3>
                  <span style={{
                    background: '#10b981',
                    color: '#ffffff',
                    fontSize: 10,
                    fontWeight: 800,
                    padding: '2px 8px',
                    borderRadius: 10,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}>
                    Active Pass
                  </span>
                </div>
                <div className="reg-success-subtitle">
                  Digital turnstile credentials & official receipt issued for Tigat Gym.
                </div>
              </div>
            </div>

            {/* Quick-Info Strip */}
            <div className="reg-summary-strip no-print">
              <div className="reg-summary-item">
                <span className="reg-summary-label">Member</span>
                <span className="reg-summary-val" title={registeredMemberPass.member?.name}>
                  {registeredMemberPass.member?.name}
                </span>
              </div>
              <div className="reg-summary-item">
                <span className="reg-summary-label">Member ID</span>
                <span className="reg-summary-val" style={{ color: '#ea580c', fontFamily: 'monospace', fontWeight: 800 }}>
                  {registeredMemberPass.member?.member_code || 'TG-0000'}
                </span>
              </div>
              <div className="reg-summary-item">
                <span className="reg-summary-label">Assigned Plan</span>
                <span className="reg-summary-val" title={registeredMemberPass.plan ? registeredMemberPass.plan.name : 'Standard Access'}>
                  {registeredMemberPass.plan ? registeredMemberPass.plan.name : 'Standard Access'}
                </span>
              </div>
              <div className="reg-summary-item">
                <span className="reg-summary-label">Total Paid</span>
                <span className="reg-summary-val" style={{ color: '#16a34a', fontWeight: 800 }}>
                  {Number(registeredMemberPass.payment?.amount || registeredMemberPass.plan?.price || 0).toLocaleString()} ETB
                </span>
              </div>
            </div>

            {/* Segmented View Switcher Tabs */}
            <div className="reg-tab-switcher no-print">
              <button
                type="button"
                className={`reg-tab-btn ${passModalTab === 'receipt' ? 'active' : ''}`}
                onClick={() => setPassModalTab('receipt')}
              >
                🧾 Official Receipt
              </button>
              <button
                type="button"
                className={`reg-tab-btn ${passModalTab === 'pass' ? 'active' : ''}`}
                onClick={() => setPassModalTab('pass')}
              >
                💳 Digital Turnstile Card
              </button>
            </div>

            {/* Tab Body with Custom Smooth Scroll */}
            <div style={{ overflowY: 'auto', flex: 1, paddingRight: 2, margin: '4px 0 10px 0' }}>
              {/* TAB 1: OFFICIAL HIGH-CONTRAST WHITE RECEIPT */}
              <div
                id="printable-receipt"
                className="reg-receipt-sheet"
                style={{
                  display: passModalTab === 'receipt' ? 'block' : 'none',
                }}
              >
                {/* Header Branding */}
                <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 14, marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                    <BrandLogo variant="reception" size={48} showSubtext={false} />
                  </div>
                  <h4 style={{ margin: 0, fontSize: 17, fontWeight: 900, letterSpacing: '0.06em' }}>
                    TIGAT GYM
                  </h4>
                  <div className="receipt-orange" style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', marginTop: 2 }}>
                    OFFICIAL PAYMENT RECEIPT
                  </div>
                  <div className="receipt-muted" style={{ fontSize: 10.5, marginTop: 2 }}>
                    Tigat Fitness Hub • Addis Ababa, Ethiopia
                  </div>
                </div>

                {/* Receipt Key-Value Metadata Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 11.5, marginBottom: 14 }}>
                  <div>
                    <div className="receipt-muted" style={{ fontSize: 10.5, fontWeight: 600 }}>Receipt Number:</div>
                    <div className="receipt-orange" style={{ fontWeight: 800, fontFamily: 'monospace', fontSize: 13, marginTop: 1 }}>
                      {registeredMemberPass.payment?.receipt_number || registeredMemberPass.payment?.payment_number || 'RCT-AUTO'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="receipt-muted" style={{ fontSize: 10.5, fontWeight: 600 }}>Date & Time:</div>
                    <div className="receipt-dark" style={{ fontWeight: 700, marginTop: 1 }}>
                      {registeredMemberPass.issuedAt ? new Date(registeredMemberPass.issuedAt).toLocaleString() : new Date().toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="receipt-muted" style={{ fontSize: 10.5, fontWeight: 600 }}>Billed To:</div>
                    <div className="receipt-dark" style={{ fontWeight: 800, fontSize: 13, marginTop: 1 }}>
                      {registeredMemberPass.member?.name}
                    </div>
                    <div className="receipt-orange" style={{ fontSize: 10.5, fontFamily: 'monospace', fontWeight: 700 }}>
                      Code: {registeredMemberPass.member?.member_code || 'TG-0000'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="receipt-muted" style={{ fontSize: 10.5, fontWeight: 600 }}>Front Desk Officer:</div>
                    <div className="receipt-dark" style={{ fontWeight: 700, marginTop: 1 }}>
                      {registeredMemberPass.officerName || user?.name || 'Reception Staff'}
                    </div>
                  </div>
                </div>

                {/* Itemized Line Items */}
                <div style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '10px 0', marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, fontWeight: 800, textTransform: 'uppercase', marginBottom: 6 }}>
                    <span className="receipt-muted">Description</span>
                    <span className="receipt-muted">Amount (ETB)</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800 }}>
                    <span className="receipt-dark">
                      {registeredMemberPass.plan ? registeredMemberPass.plan.name : 'Registration & Gym Access Pass'}
                    </span>
                    <span className="receipt-dark">
                      {Number(registeredMemberPass.plan?.price || (registeredMemberPass.payment?.amount || 0)).toLocaleString()} ETB
                    </span>
                  </div>
                  {registeredMemberPass.plan && (
                    <div className="receipt-muted" style={{ fontSize: 11, marginTop: 2 }}>
                      Gym Pass Duration: {registeredMemberPass.plan.duration_value} {registeredMemberPass.plan.duration_type}{registeredMemberPass.plan.duration_value > 1 ? 's' : ''}
                    </div>
                  )}

                  {registeredMemberPass.assignedCoach && (
                    <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px dashed #e2e8f0' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 800 }}>
                        <span className="receipt-dark" style={{ color: '#ea580c' }}>
                          🏋️ Personal Coach: {registeredMemberPass.assignedCoach.name}
                        </span>
                        <span className="receipt-dark" style={{ color: '#ea580c' }}>
                          +{Number(registeredMemberPass.assignedCoach.monthly_fee || 0).toLocaleString()} ETB
                        </span>
                      </div>
                      <div className="receipt-muted" style={{ fontSize: 11, marginTop: 2 }}>
                        Coaching Duration: 1 Month (30 Days) • {registeredMemberPass.assignedCoach.specialization || 'Personal Trainer'}
                      </div>
                    </div>
                  )}
                </div>

                {/* Grand Total Row */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 14,
                  background: '#f8fafc',
                  padding: '12px 14px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}>
                  <div>
                    <div className="receipt-muted" style={{ fontSize: 10.5, textTransform: 'uppercase', fontWeight: 800 }}>
                      Payment Method
                    </div>
                    <div className="receipt-dark" style={{ fontSize: 12.5, fontWeight: 800, marginTop: 2 }}>
                      {registeredMemberPass.paymentMethod === 'chapa' ? (
                        <>⚡ Chapa Pay ({registeredMemberPass.chapaProvider ? registeredMemberPass.chapaProvider.toUpperCase() : 'TELEBIRR'})</>
                      ) : (
                        <>💵 Cash (Front Desk)</>
                      )}
                    </div>
                    {registeredMemberPass.paymentReference && (
                      <div className="receipt-muted" style={{ fontSize: 10.5, fontFamily: 'monospace', marginTop: 1 }}>
                        Ref: {registeredMemberPass.paymentReference}
                      </div>
                    )}
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="receipt-muted" style={{ fontSize: 10.5, textTransform: 'uppercase', fontWeight: 800 }}>
                      Total Paid
                    </div>
                    <div className="receipt-green" style={{ fontSize: 20, fontWeight: 900 }}>
                      {Number(registeredMemberPass.payment?.amount || registeredMemberPass.plan?.price || 0).toLocaleString()} ETB
                    </div>
                  </div>
                </div>

                {/* Security Token & QR Validation Stamp */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderTop: '1px dashed #e2e8f0',
                  paddingTop: 10,
                }}>
                  <div style={{ textAlign: 'left', fontSize: 10 }}>
                    <div className="receipt-muted" style={{ fontFamily: 'monospace' }}>
                      Token: {registeredMemberPass.payment?.payment_number || 'PAY-OFFICIAL'}
                    </div>
                    <div className="receipt-orange" style={{ fontWeight: 700, marginTop: 2 }}>
                      Thank you for choosing Tigat Gym! 💪
                    </div>
                  </div>
                  <div style={{
                    width: 46,
                    height: 46,
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 2,
                  }}>
                    <QRCodeDisplay
                      value={`TIGAT-RECEIPT:${registeredMemberPass.payment?.receipt_number || 'RCT-AUTO'}:${registeredMemberPass.member?.member_code}`}
                      size={40}
                    />
                  </div>
                </div>
              </div>

              {/* TAB 2: DIGITAL TURNSTILE MEMBERSHIP CARD */}
              <div
                style={{
                  display: passModalTab === 'pass' ? 'flex' : 'none',
                  flexDirection: 'column',
                  alignItems: 'center',
                  width: '100%',
                }}
              >
                <div style={{ marginBottom: 12, textAlign: 'center' }}>
                  <span style={{ fontSize: 11.5, fontWeight: 800, color: '#ea580c', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    Official Digital Credential • Present at Turnstile for Access
                  </span>
                </div>
                <PermanentMemberCard
                  member={{
                    ...registeredMemberPass.member,
                    joined_at: registeredMemberPass.member?.joined_at || registeredMemberPass.issuedAt || new Date().toISOString().split('T')[0],
                    card_expires_at: registeredMemberPass.member?.card_expires_at,
                  }}
                  membershipTitle="PREMIUM MEMBER"
                  fallbackStartDate={registeredMemberPass.issuedAt}
                  showActions={false}
                />
              </div>
            </div>

            {/* Modal Bottom Actions */}
            <div className="no-print" style={{
              display: 'flex',
              gap: 10,
              justifyContent: 'flex-end',
              alignItems: 'center',
              paddingTop: 12,
              borderTop: '1px solid rgba(148, 163, 184, 0.2)',
              flexWrap: 'wrap',
            }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => window.print()}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
              >
                <Icons.Printer size={15} />
                <span>Print Document</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setRegisteredMemberPass(null);
                  setFormData(initialFormData);
                  setIsRegisterOpen(true);
                }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#ea580c', borderColor: '#ea580c' }}
              >
                <Icons.UserPlus size={15} />
                <span>+ Register Another</span>
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setRegisteredMemberPass(null)}
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  borderColor: '#059669',
                  fontWeight: 800,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Icons.Check size={16} />
                <span>Done</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 2: Edit Member Profile (Wide Non-Scrollable Two-Column Layout) */}
      {editingMember && (
        <div className="modal-backdrop" onClick={() => setEditingMember(null)}>
          <div className="modal-card modal-card-wide modal-card-register-fit modal-card-register-roomy" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-compact">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: '#fff7ed', color: '#E67C00', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icons.Edit3 size={15} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#0f172a' }}>
                    Edit Member Profile: {editingMember.name}
                  </h3>
                  <span style={{ fontSize: 10.5, color: '#64748b' }}>
                    Code: <strong style={{ color: '#E67C00' }}>{editingMember.member_code}</strong> • Status: {editingMember.status || 'Active'}
                  </span>
                </div>
              </div>
              <button type="button" className="btn-close" onClick={() => setEditingMember(null)}>×</button>
            </div>

            <form onSubmit={handleEditSubmit} noValidate style={{ margin: 0 }}>
              <div className="reg-form-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                {/* Column 1: Personal Details */}
                <div className="reg-form-col">
                  <div className="reg-section-badge">
                    <Icons.CheckCircle size={12} />
                    <span>1. Personal & Contact Info</span>
                  </div>

                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Full Name <span style={{ color: '#E67C00' }}>*</span></label>
                      <input
                        type="text"
                        required
                        className={`reg-control ${formErrors.name ? 'input-error' : ''}`}
                        value={formData.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                      />
                      {formErrors.name && (
                        <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.name}</span>
                      )}
                    </div>
                    <div className="reg-form-group">
                      <label>Phone Number <span style={{ color: '#E67C00' }}>*</span></label>
                      <input
                        type="text"
                        required
                        className={`reg-control ${formErrors.phone ? 'input-error' : ''}`}
                        value={formData.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                      />
                      {formErrors.phone && (
                        <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.phone}</span>
                      )}
                    </div>
                  </div>

                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Email Address</label>
                      <input
                        type="email"
                        className={`reg-control ${formErrors.email ? 'input-error' : ''}`}
                        value={formData.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                      />
                      {formErrors.email && (
                        <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.email}</span>
                      )}
                    </div>
                    <div className="reg-form-group">
                      <label>Gender</label>
                      <select
                        className="reg-control"
                        value={formData.gender}
                        onChange={(e) => handleFieldChange('gender', e.target.value)}
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                        <label>Date of Birth</label>
                        {formData.date_of_birth && !formErrors.date_of_birth && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: '#10b981' }}>
                            {calculateAge(formData.date_of_birth)} yrs
                          </span>
                        )}
                      </div>
                      <input
                        type="date"
                        className={`reg-control ${formErrors.date_of_birth ? 'input-error' : ''}`}
                        max={maxDobString}
                        min="1920-01-01"
                        value={formData.date_of_birth}
                        onChange={(e) => handleFieldChange('date_of_birth', e.target.value)}
                        onClick={(e) => openDatePicker(e.currentTarget)}
                        style={{ cursor: 'pointer' }}
                      />
                      {formErrors.date_of_birth && (
                        <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.date_of_birth}</span>
                      )}
                    </div>
                    <div className="reg-form-group">
                      <label>Blood Type</label>
                      <select
                        className="reg-control"
                        value={formData.blood_type ? formData.blood_type.toUpperCase() : ''}
                        onChange={(e) => handleFieldChange('blood_type', e.target.value)}
                      >
                        <option value="">Select Blood Type</option>
                        <option value="A+">A+</option>
                        <option value="A-">A-</option>
                        <option value="B+">B+</option>
                        <option value="B-">B-</option>
                        <option value="AB+">AB+</option>
                        <option value="AB-">AB-</option>
                        <option value="O+">O+</option>
                        <option value="O-">O-</option>
                      </select>
                    </div>
                  </div>

                  <div className="reg-form-group">
                    <label>Residential Address</label>
                    <input
                      type="text"
                      className="reg-control"
                      placeholder="e.g. Bole, Addis Ababa"
                      value={formData.address}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                    />
                  </div>
                </div>

                {/* Column 2: Emergency Contact & Health */}
                <div className="reg-form-col">
                  <div className="reg-section-badge">
                    <Icons.CheckCircle size={12} />
                    <span>2. Emergency Contact & Health</span>
                  </div>

                  <div className="reg-form-row-2">
                    <div className="reg-form-group">
                      <label>Emergency Contact</label>
                      <input
                        type="text"
                        className="reg-control"
                        placeholder="Contact person name"
                        value={formData.emergency_contact_name}
                        onChange={(e) => handleFieldChange('emergency_contact_name', e.target.value)}
                      />
                    </div>
                    <div className="reg-form-group">
                      <label>Emergency Phone</label>
                      <input
                        type="text"
                        className={`reg-control ${formErrors.emergency_contact_phone ? 'input-error' : ''}`}
                        placeholder="Emergency phone"
                        value={formData.emergency_contact_phone}
                        onChange={(e) => handleFieldChange('emergency_contact_phone', e.target.value)}
                      />
                      {formErrors.emergency_contact_phone && (
                        <span className="form-error-text" style={{ fontSize: 10.5 }}><Icons.AlertCircle size={11} /> {formErrors.emergency_contact_phone}</span>
                      )}
                    </div>
                  </div>

                  <div className="reg-form-group">
                    <label>Relationship to Member</label>
                    <input
                      type="text"
                      className="reg-control"
                      placeholder="e.g. Spouse, Brother, Parent"
                      value={formData.emergency_contact_relationship}
                      onChange={(e) => handleFieldChange('emergency_contact_relationship', e.target.value)}
                    />
                  </div>

                  <div className="reg-form-group">
                    <label>Fitness Goals</label>
                    <textarea
                      className="reg-control"
                      style={{ height: 38, resize: 'none', padding: '4px 8px', fontSize: 11.5 }}
                      rows={1}
                      placeholder="e.g. Weight loss, muscle building"
                      value={formData.fitness_goals}
                      onChange={(e) => handleFieldChange('fitness_goals', e.target.value)}
                    />
                  </div>

                  <div className="reg-form-group">
                    <label>Medical Restrictions</label>
                    <textarea
                      className="reg-control"
                      style={{ height: 38, resize: 'none', padding: '4px 8px', fontSize: 11.5 }}
                      rows={1}
                      placeholder="e.g. Asthma, Knee surgery"
                      value={formData.health_conditions}
                      onChange={(e) => handleFieldChange('health_conditions', e.target.value)}
                    />
                  </div>

                  {/* Actions */}
                  <div className="reg-actions-row" style={{ marginTop: 'auto', paddingTop: 8 }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => setEditingMember(null)}
                      disabled={isSubmitting}
                      style={{ height: 32, padding: '0 14px', fontSize: 12 }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ height: 32, padding: '0 18px', fontSize: 12.5, background: '#E67C00', borderColor: '#E67C00', fontWeight: 700 }}
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? 'Saving Changes...' : 'Save Profile Changes'}
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Renew / Assign Membership Plan */}
      <MembershipRenewModal
        isOpen={Boolean(renewingMember)}
        onClose={() => setRenewingMember(null)}
        onSubmit={handleRenewSubmit}
        isSubmitting={isRenewSubmitting}
        title="Renew / Assign Membership Plan"
        memberName={renewingMember?.name || 'Member'}
        memberCode={renewingMember?.member_code || ''}
        currentPlanName={renewingMember?.active_subscription?.plan_name || ''}
        currentEndDate={renewingMember?.active_subscription?.end_date || ''}
        isCurrentlyActive={Boolean(renewingMember?.active_subscription)}
        plans={membershipPlans}
        selectedPlanId={renewForm.membership_plan_id}
        onPlanChange={(planId) => setRenewForm((prev) => ({ ...prev, membership_plan_id: planId }))}
        showStartDateInput
        startDate={renewForm.start_date}
        onStartDateChange={(dateVal) => setRenewForm((prev) => ({ ...prev, start_date: dateVal }))}
        notes={renewForm.notes}
        onNotesChange={(notesVal) => setRenewForm((prev) => ({ ...prev, notes: notesVal }))}
        errorMessage={renewErrors.membership_plan_id || ''}
        submitLabel="Confirm & Activate Plan"
      />

      {/* Modal 4: Official 1-Year Permanent Member Card */}
      {selectedMember && (
        <div className="modal-backdrop" onClick={() => setSelectedMember(null)}>
          <div
            className="modal-card modal-wide-md"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 620,
              width: 'min(94vw, 620px)',
              display: 'flex',
              flexDirection: 'column',
              padding: '20px 24px 22px',
              boxSizing: 'border-box',
              margin: 'auto',
            }}
          >
            <div className="modal-header" style={{ marginBottom: 10 }}>
              <div>
                <h3 style={{ margin: 0, color: 'var(--gym-text-primary, #ffffff)' }}>TIGAT GYM — Permanent Member Card</h3>
                <span style={{ fontSize: 11, color: '#ea580c', fontWeight: 700 }}>
                  1-Year Official Membership Credential
                </span>
              </div>
              <button type="button" className="btn-close" onClick={() => setSelectedMember(null)}>×</button>
            </div>

            <div className="digital-card-container" style={{ padding: '2px 0 6px', overflow: 'visible' }}>
              <PermanentMemberCard
                member={selectedMember}
                membershipTitle="PREMIUM MEMBER"
                showActions={true}
              />
            </div>

            {/* Follow-Up Contact, Engagement & Quick Actions Bar */}
            {(() => {
              const statusMeta = getMemberPlanStatusMeta(selectedMember);
              const lastVisitLabel = selectedMember.engagement?.last_visit_label || 'NEVER';
              const hasRealEmail = Boolean(selectedMember.email) && !selectedMember.email.endsWith('@members.tigatgym.com');
              return (
                <>
                  <div className="member-pass-phone-strip" style={{ marginTop: 8, marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                    <div className="phone-strip-item">
                      <span className="strip-label">Status & Plan:</span>
                      <strong className="strip-val">
                        {statusMeta.pillLabel} • {statusMeta.planLabel}
                      </strong>
                    </div>
                    <div className="phone-strip-item">
                      <span className="strip-label">Last Visit:</span>
                      <strong className="strip-val">{lastVisitLabel}</strong>
                    </div>
                    {selectedMember.phone && (
                      <div className="phone-strip-item">
                        <span className="strip-label">Phone:</span>
                        <a href={`tel:${selectedMember.phone}`} className="strip-val" style={{ color: '#E67C00', textDecoration: 'none', fontWeight: 800 }}>
                          {selectedMember.phone}
                        </a>
                      </div>
                    )}
                    {hasRealEmail && (
                      <div className="phone-strip-item">
                        <span className="strip-label">Email:</span>
                        <strong className="strip-val">{selectedMember.email}</strong>
                      </div>
                    )}
                    {selectedMember.emergency_contact_name && (
                      <div className="phone-strip-item">
                        <span className="strip-label">Emergency Contact:</span>
                        <strong className="strip-val">
                          {selectedMember.emergency_contact_name} {selectedMember.emergency_contact_phone ? `(${selectedMember.emergency_contact_phone})` : ''}
                        </strong>
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, paddingTop: 10, borderTop: '1px solid rgba(148, 163, 184, 0.2)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {isStaff && hasRealEmail && selectedMember.status === 'active' && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleSendAbsenceReminder(selectedMember)}
                          disabled={sendingReminderId === selectedMember.id}
                          style={{ fontWeight: 700 }}
                        >
                          {sendingReminderId === selectedMember.id ? 'Sending Email...' : 'Send Visit Reminder Email'}
                        </button>
                      )}
                      {isStaff && (
                        <button
                          type="button"
                          className="renew-btn-primary"
                          onClick={() => {
                            const target = selectedMember;
                            setSelectedMember(null);
                            handleOpenRenewModal(target);
                          }}
                          style={{ padding: '7px 14px', fontSize: 12.5 }}
                        >
                          Renew / Assign Plan
                        </button>
                      )}
                      {isManagement && selectedMember.status === 'suspended' && (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={async () => {
                            const target = selectedMember;
                            await handleReactivateMember(target);
                            setSelectedMember(null);
                          }}
                          style={{ background: '#10b981', borderColor: '#10b981', fontWeight: 700 }}
                        >
                          Reactivate Account
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setSelectedMember(null)}
                      style={{ minWidth: 84, fontWeight: 700 }}
                    >
                      Close
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Member Suspension Reason Definition Modal */}
      {suspendModalMember && (
        <div className="modal-backdrop" onClick={() => !isSuspending && setSuspendModalMember(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div
                  className="renew-header-icon"
                  style={{
                    background: 'rgba(220, 38, 38, 0.14)',
                    borderColor: 'rgba(220, 38, 38, 0.3)',
                    color: '#dc2626',
                  }}
                >
                  <Icons.AlertTriangle size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title" style={{ color: '#ef4444' }}>Suspend Member Account</h3>
                  <div className="renew-header-sub">
                    <strong>{suspendModalMember.name}</strong>
                    <span className="renew-code-pill">{suspendModalMember.member_code}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                onClick={() => setSuspendModalMember(null)}
                aria-label="Close suspension modal"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleConfirmSuspendMember}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  <div style={{ background: 'rgba(230, 124, 0, 0.08)', border: '1px solid rgba(230, 124, 0, 0.28)', borderRadius: 10, padding: '12px 14px', fontSize: 12.5, lineHeight: 1.45 }}>
                    <strong>Reception Notification:</strong> Suspending immediately blocks login and turnstile entry, and shows this reason on the <strong>Reception Dashboard</strong> and <strong>Attendance Scanner</strong>.
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Quick Preset Reasons
                    </label>
                    <div className="modal-chip-row">
                      {[
                        'Facility Rule Violation',
                        'Payment Dispute / Outstanding Fees',
                        'Misconduct / Conduct Incident',
                        'Equipment Misuse or Damage',
                        'Gym Safety Policy Breach',
                        'Temporary Medical Hold',
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setSuspensionReason(preset)}
                          className={`modal-chip danger ${suspensionReason === preset ? 'active' : ''}`}
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-col">
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 0 }}>
                    Reason for Suspension <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    className="form-control"
                    value={suspensionReason}
                    onChange={(e) => setSuspensionReason(e.target.value)}
                    placeholder="Explain why this member is being suspended so front desk staff can explain it clearly..."
                    style={{ width: '100%', minHeight: 112, borderRadius: 9, padding: 10, fontSize: 13, resize: 'none' }}
                  />
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setSuspendModalMember(null)}
                  disabled={isSuspending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSuspending || !suspensionReason.trim()}
                  className="btn btn-danger"
                  style={{ fontWeight: 700 }}
                >
                  {isSuspending ? 'Suspending...' : 'Confirm Suspension'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 6: Delete Member In-App Confirmation Modal */}
      {deleteConfirmMember && (
        <div className="modal-backdrop" onClick={() => !isDeleting && setDeleteConfirmMember(null)}>
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 560,
              width: 'min(94vw, 560px)',
              borderRadius: 16,
              padding: 0,
              overflow: 'hidden',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              margin: 'auto',
              boxShadow: '0 24px 48px rgba(0, 0, 0, 0.25)',
            }}
          >
            {/* Header with Danger Accent */}
            <div style={{
              background: '#fef2f2',
              borderBottom: '1px solid #fee2e2',
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: '#fee2e2',
                  color: '#dc2626',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid #fca5a5',
                  flexShrink: 0,
                }}>
                  <Icons.Trash size={18} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: '#991b1b' }}>
                    Delete Member Record
                  </h3>
                  <div style={{ fontSize: 11.5, color: '#b91c1c', marginTop: 1 }}>
                    Permanent removal confirmation
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                disabled={isDeleting}
                onClick={() => setDeleteConfirmMember(null)}
                style={{ background: 'transparent', border: 'none', fontSize: 20, color: '#991b1b', cursor: 'pointer', lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '20px' }}>
              <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--gym-text-primary, #334155)', lineHeight: 1.5 }}>
                Are you sure you want to permanently delete member <strong style={{ color: '#0f172a' }}>"{deleteConfirmMember.name}"</strong>?
              </p>

              {/* Member Summary Card */}
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '10px 14px',
                marginBottom: 14,
                fontSize: 12,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ color: '#64748b' }}>Member ID:</span>
                  <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>{deleteConfirmMember.member_code}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
                  <span style={{ color: '#64748b' }}>Phone:</span>
                  <strong style={{ color: '#0f172a' }}>{deleteConfirmMember.phone || 'N/A'}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: '#64748b' }}>Status:</span>
                  <strong style={{ textTransform: 'uppercase', color: deleteConfirmMember.status === 'active' ? '#16a34a' : '#ea580c' }}>
                    {deleteConfirmMember.status || 'Active'}
                  </strong>
                </div>
              </div>

              {/* Consequence Warning Notice */}
              <div style={{
                background: '#fff7ed',
                border: '1px solid #fed7aa',
                borderRadius: 8,
                padding: '9px 12px',
                fontSize: 11.5,
                color: '#9a3412',
                lineHeight: 1.4,
                marginBottom: 18,
              }}>
                ⚠️ <strong>Notice:</strong> This action will erase this member profile and deactivate their turnstile QR access credentials.
              </div>

              {/* Actions Footer */}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isDeleting}
                  onClick={() => setDeleteConfirmMember(null)}
                  style={{ minWidth: 85, height: 34, fontSize: 12.5 }}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  style={{
                    minWidth: 125,
                    height: 34,
                    fontSize: 12.5,
                    fontWeight: 700,
                    background: '#dc2626',
                    borderColor: '#dc2626',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                  }}
                >
                  {isDeleting ? 'Deleting...' : (
                    <>
                      <Icons.Trash size={14} />
                      <span>Delete Member</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL: ASSIGN PERSONAL COACH (NORMAL GYMER) ==================== */}
      {assignCoachModalMember && (
        <div className="modal-backdrop" onClick={() => setAssignCoachModalMember(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.Users size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Assign Personal Coach</h3>
                  <div className="renew-header-sub">
                    <strong>{assignCoachModalMember.name}</strong>
                    <span className="renew-code-pill">{assignCoachModalMember.member_code}</span>
                  </div>
                </div>
              </div>
              <button type="button" className="btn-close" onClick={() => setAssignCoachModalMember(null)} aria-label="Close">×</button>
            </div>

            <form onSubmit={handleAssignCoachSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  {/* Notice that existing member only pays trainer fee */}
                  <div style={{
                    background: 'rgba(230, 124, 0, 0.08)',
                    border: '1px solid rgba(230, 124, 0, 0.25)',
                    borderRadius: 10,
                    padding: '10px 14px',
                    fontSize: 12,
                    lineHeight: 1.45,
                  }}>
                    <strong>Fee Policy:</strong> Since {assignCoachModalMember.name} already holds an active gym membership, they <strong>only pay the personal trainer fee</strong>.
                  </div>

                  {/* Coach Selector */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Select Coach <span style={{ color: '#ea580c' }}>*</span>
                    </label>
                    <select
                      className="form-control"
                      value={assignCoachForm.trainer_id}
                      onChange={(e) => setAssignCoachForm((prev) => ({ ...prev, trainer_id: e.target.value }))}
                      required
                      style={{ fontWeight: 600 }}
                    >
                      <option value="">-- Choose a Personal Coach --</option>
                      {availableTrainers.map((t) => (
                        <option key={t.id} value={t.id}>
                          Coach {t.name} — {t.specialization || 'Personal Trainer'} ({t.shift === 'morning' ? 'Morning' : t.shift === 'evening' ? 'Evening' : 'Full Day'}) — {Number(t.monthly_fee || 0).toLocaleString()} ETB/mo
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Selected Coach Card Preview */}
                  {assignCoachForm.trainer_id && (() => {
                    const coach = availableTrainers.find((t) => String(t.id) === String(assignCoachForm.trainer_id));
                    const coachFee = Number(coach?.monthly_fee || 0);
                    return (
                      <div style={{
                        background: 'rgba(148, 163, 184, 0.08)',
                        border: '1px solid rgba(148, 163, 184, 0.24)',
                        borderRadius: 10,
                        padding: '12px 14px',
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                          {coach?.avatar ? (
                            <img src={coach.avatar} alt={coach.name} style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                          ) : (
                            <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#ffedd5', color: '#ea580c', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>
                              {coach?.name?.charAt(0) || 'C'}
                            </div>
                          )}
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 800, fontSize: 13 }}>Coach {coach?.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b' }}>
                              {coach?.specialization || 'Personal Trainer'} • {coach?.shift === 'morning' ? 'Morning' : coach?.shift === 'evening' ? 'Evening' : 'Full Day'}
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Trainer Fee Only</div>
                            <div style={{ fontSize: 16, fontWeight: 900, color: '#ea580c' }}>{coachFee.toLocaleString()} ETB</div>
                          </div>
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', borderTop: '1px dashed rgba(148, 163, 184, 0.35)', paddingTop: 6 }}>
                          Duration: <strong>1 Month (30 Days)</strong> synchronized coaching pass.
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="modal-col">
                  {/* Payment Method */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Payment Method for Trainer Fee <span style={{ color: '#ea580c' }}>*</span>
                    </label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                      {[
                        { id: 'cash', label: 'Cash' },
                        { id: 'chapa', label: 'Chapa / Telebirr' },
                        { id: 'cbe', label: 'CBE / Bank' },
                      ].map((m) => (
                        <label
                          key={m.id}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '9px 10px',
                            borderRadius: 8,
                            border: assignCoachForm.payment_method === m.id ? '2px solid #ea580c' : '1px solid rgba(148, 163, 184, 0.3)',
                            background: assignCoachForm.payment_method === m.id ? 'rgba(230, 124, 0, 0.12)' : 'transparent',
                            color: assignCoachForm.payment_method === m.id ? '#ea580c' : 'inherit',
                            fontWeight: 700,
                            fontSize: 12,
                            cursor: 'pointer',
                          }}
                        >
                          <input
                            type="radio"
                            name="assign_coach_payment_method"
                            value={m.id}
                            checked={assignCoachForm.payment_method === m.id}
                            onChange={(e) => setAssignCoachForm((prev) => ({ ...prev, payment_method: e.target.value }))}
                            style={{ display: 'none' }}
                          />
                          {m.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Payment Reference (if electronic) */}
                  {assignCoachForm.payment_method !== 'cash' && (
                    <div className="form-group" style={{ margin: 0 }}>
                      <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                        Payment Reference / Txn ID
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Enter transaction code or transfer reference"
                        value={assignCoachForm.payment_reference}
                        onChange={(e) => setAssignCoachForm((prev) => ({ ...prev, payment_reference: e.target.value }))}
                      />
                    </div>
                  )}

                  {/* Notes */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Coaching Goals / Notes (Optional)
                    </label>
                    <textarea
                      className="form-control"
                      rows={3}
                      placeholder="e.g. Weight loss focus, evening sessions requested..."
                      value={assignCoachForm.notes}
                      onChange={(e) => setAssignCoachForm((prev) => ({ ...prev, notes: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isProcessingCoach}
                  onClick={() => setAssignCoachModalMember(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isProcessingCoach || !assignCoachForm.trainer_id}
                >
                  {isProcessingCoach ? 'Processing...' : 'Confirm Coach & Record Fee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL: SWITCH / CHANGE PERSONAL COACH ==================== */}
      {changeCoachModalMember && (
        <div className="modal-backdrop" onClick={() => setChangeCoachModalMember(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.Refresh size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Switch Personal Coach</h3>
                  <div className="renew-header-sub">
                    <strong>{changeCoachModalMember.name}</strong>
                    <span className="renew-code-pill">{changeCoachModalMember.member_code}</span>
                  </div>
                </div>
              </div>
              <button type="button" className="btn-close" onClick={() => setChangeCoachModalMember(null)} aria-label="Close">×</button>
            </div>

            <form onSubmit={handleChangeCoachSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  {/* Current Coach Strip */}
                  <div style={{
                    background: 'rgba(148, 163, 184, 0.08)',
                    border: '1px solid rgba(148, 163, 184, 0.25)',
                    borderRadius: 10,
                    padding: '12px 14px',
                    fontSize: 12,
                  }}>
                    <div style={{ color: '#64748b', marginBottom: 4 }}>Current Assigned Coach</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 13.5 }}>
                        Coach {changeCoachModalMember.assigned_trainer?.name || 'Assigned Coach'}
                      </strong>
                      <span style={{
                        background: 'rgba(230, 124, 0, 0.14)',
                        color: '#E67C00',
                        fontWeight: 800,
                        fontSize: 11,
                        padding: '2px 8px',
                        borderRadius: 6,
                      }}>
                        {changeCoachModalMember.assigned_trainer?.days_remaining ?? 30} days remaining
                      </span>
                    </div>
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 6 }}>
                      All remaining days will transfer to the new coach automatically with no extra charge.
                    </div>
                  </div>

                  {/* Select New Coach */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Select New Coach <span style={{ color: '#ea580c' }}>*</span>
                    </label>
                    <select
                      className="form-control"
                      value={changeCoachForm.new_trainer_id}
                      onChange={(e) => setChangeCoachForm((prev) => ({ ...prev, new_trainer_id: e.target.value }))}
                      required
                      style={{ fontWeight: 600 }}
                    >
                      <option value="">-- Choose New Coach --</option>
                      {availableTrainers
                        .filter((t) => t.id !== changeCoachModalMember.assigned_trainer?.trainer_id)
                        .map((t) => (
                          <option key={t.id} value={t.id}>
                            Coach {t.name} — {t.specialization || 'Personal Trainer'} ({t.shift === 'morning' ? 'Morning' : t.shift === 'evening' ? 'Evening' : 'Full Day'})
                          </option>
                        ))}
                    </select>
                  </div>
                </div>

                <div className="modal-col">
                  {/* Reason for Switch */}
                  <div className="form-group" style={{ margin: 0 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6 }}>
                      Reason for Transfer / Note <span style={{ color: '#ea580c' }}>*</span>
                    </label>
                    <textarea
                      className="form-control"
                      rows={4}
                      style={{ minHeight: 112, resize: 'none' }}
                      required
                      placeholder="e.g. Schedule adjustment, client preferred morning sessions, coach availability..."
                      value={changeCoachForm.reason}
                      onChange={(e) => setChangeCoachForm((prev) => ({ ...prev, reason: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={isProcessingCoach}
                  onClick={() => setChangeCoachModalMember(null)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isProcessingCoach || !changeCoachForm.new_trainer_id}
                >
                  {isProcessingCoach ? 'Transferring...' : 'Transfer to New Coach'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
