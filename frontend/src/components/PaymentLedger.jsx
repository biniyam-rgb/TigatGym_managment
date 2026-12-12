import { useState, useEffect, useCallback } from 'react';
import apiClient from '../services/api';
import { useAuth } from '../context/useAuth';
import useDebounce from '../hooks/useDebounce';
import BrandLogo from './BrandLogo';
import QRCodeDisplay from './QRCodeDisplay';
import PermanentMemberCard from './PermanentMemberCard';
import { TablePanelSkeleton } from './SkeletonUI';
import ActionMenu from './ActionMenu';

const Icons = {
  Search: ({ size = 15 }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  ),
  CreditCard: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  ),
  Calendar: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="4" rx="2" ry="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  ),
  TrendingUp: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
      <polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  TrendingDown: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" />
      <polyline points="17 18 23 18 23 12" />
    </svg>
  ),
  Scale: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
      <path d="M7 21h10" />
      <path d="M12 3v18" />
      <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
    </svg>
  ),
  Receipt: ({ size = 16, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z" />
      <path d="M16 8H8" />
      <path d="M16 12H8" />
      <path d="M13 16H8" />
    </svg>
  ),
  Dumbbell: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 5v14M18 5v14M3 9v6M21 9v6M6 12h12" />
    </svg>
  ),
  Activity: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  ),
  Ticket: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2" />
      <path d="M13 17v2" />
      <path d="M13 11v2" />
    </svg>
  ),
  Download: ({ size = 13, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  RotateCcw: ({ size = 13, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </svg>
  ),
  Check: ({ size = 13, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
  Trash: ({ size = 13, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  ),
  XCircle: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  ),
  Eye: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Mail: ({ size = 14, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  ),
  AlertCircle: ({ size = 18, color = 'currentColor' }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
};

export default function PaymentLedger({
  initialTab = 'payments',
  initialOpenRecordExpense = false,
  initialNavToken = 0,
}) {
  const { user, hasRole, hasPermission, hasAnyPermission } = useAuth();
  const isOwner = hasRole('owner');
  const isMemberOnly = hasRole('member') && !hasRole('owner') && !hasRole('admin') && !hasRole('receptionist');
  const canViewPayments = !isMemberOnly && (isOwner || hasAnyPermission(['payments.view', 'payments.collect', 'payments.refund']));
  const canRefundPayments = isOwner || hasPermission('payments.refund');
  const canResendDocs = isOwner || hasPermission('payments.collect');
  const canViewExpenses = !isMemberOnly && (isOwner || hasAnyPermission(['expenses.view', 'expenses.create', 'expenses.approve', 'expenses.delete']));
  const canCreateExpense = isOwner || hasPermission('expenses.create');
  const canApproveExpense = isOwner || hasPermission('expenses.approve');
  const canDeleteExpense = isOwner || hasPermission('expenses.delete');
  const isStaff = hasRole('owner') || hasRole('admin') || hasRole('receptionist') || canViewExpenses || canViewPayments;

  // Member identifiers for QR and digital pass
  const memberCode = user?.member_profile?.member_code || user?.member_code || `MEM-${String(user?.id || 1).padStart(5, '0')}`;
  const qrToken = user?.member_profile?.qr_code_token || user?.qr_code_token || `TIGAT-GYM-PASS:${memberCode}:${user?.id}`;

  // Main active tab: 'payments' | 'expenses' | 'card' | 'qr'
  const [activeTab, setActiveTab] = useState(initialTab);

  useEffect(() => {
    if (initialTab) {
      setTimeout(() => {
        setActiveTab(initialTab);
      }, 0);
    }
  }, [initialTab]);

  // Payments State
  const [payments, setPayments] = useState([]);
  const [isLoadingPayments, setIsLoadingPayments] = useState(true);
  const [paymentsSearch, setPaymentsSearch] = useState('');
  const debouncedPaymentsSearch = useDebounce(paymentsSearch, 250);
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('');
  const [paymentTypeFilter, setPaymentTypeFilter] = useState('');
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [paymentsMeta, setPaymentsMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [showPayFilters, setShowPayFilters] = useState(false);

  // Summary State
  const [paymentSummary, setPaymentSummary] = useState(null);
  const [expenseSummary, setExpenseSummary] = useState(null);

  // Expenses State
  const [expenses, setExpenses] = useState([]);
  const [isLoadingExpenses, setIsLoadingExpenses] = useState(false);
  const [expensesSearch, setExpensesSearch] = useState('');
  const debouncedExpensesSearch = useDebounce(expensesSearch, 250);
  const [expenseCategoryFilter, setExpenseCategoryFilter] = useState('');
  const [expenseStatusFilter, setExpenseStatusFilter] = useState('');
  const [expensesPage, setExpensesPage] = useState(1);
  const [expensesMeta, setExpensesMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [showExpFilters, setShowExpFilters] = useState(false);

  // Members list for recording payments — removed (payments are recorded via Member Registration and Subscription Renewal)
  // Modals state
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [isRecordExpenseOpen, setIsRecordExpenseOpen] = useState(false);

  const [selectedPayment, setSelectedPayment] = useState(null);
  const [detailPayment, setDetailPayment] = useState(null);
  const [detailExpense, setDetailExpense] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    if (initialOpenRecordExpense && canCreateExpense) {
      setTimeout(() => {
        setActiveTab('expenses');
        setFormErrors({});
        setIsRecordExpenseOpen(true);
      }, 0);
    }
  }, [initialOpenRecordExpense, initialNavToken, canCreateExpense]);

  // Refund Form
  const [refundForm, setRefundForm] = useState({
    reason: '',
  });

  // Expense Form
  const [expenseForm, setExpenseForm] = useState({
    title: '',
    category: 'utilities',
    amount: '',
    payment_method: 'cash',
    expense_date: new Date().toISOString().split('T')[0],
    recipient: '',
    description: '',
  });

  const showNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  // Fetch Payment Summary
  const fetchPaymentSummary = useCallback(async () => {
    try {
      const res = await apiClient.getPaymentSummary();
      setPaymentSummary(res.data);
    } catch (err) {
      console.error('Failed to fetch payment summary:', err);
    }
  }, []);

  // Fetch Expense Summary
  const fetchExpenseSummary = useCallback(async () => {
    if (!canViewExpenses) return;
    try {
      const res = await apiClient.getExpenseSummary();
      setExpenseSummary(res.data);
    } catch (err) {
      console.error('Failed to fetch expense summary:', err);
    }
  }, [canViewExpenses]);

  // Fetch Payments List
  const fetchPayments = useCallback(async () => {
    setIsLoadingPayments(true);
    try {
      const params = {
        page: paymentsPage,
        per_page: 10,
      };
      if (debouncedPaymentsSearch.trim()) params.search = debouncedPaymentsSearch.trim();
      if (paymentStatusFilter) params.status = paymentStatusFilter;
      if (paymentMethodFilter) params.payment_method = paymentMethodFilter;
      if (paymentTypeFilter) params.payment_type = paymentTypeFilter;

      const res = await apiClient.getPayments(params);
      setPayments(res.data || []);
      if (res.meta) setPaymentsMeta(res.meta);
    } catch (err) {
      showNotification('error', err.message || 'Failed to load payments ledger');
    } finally {
      setIsLoadingPayments(false);
    }
  }, [paymentsPage, debouncedPaymentsSearch, paymentStatusFilter, paymentMethodFilter, paymentTypeFilter]);

  // Fetch Expenses List
  const fetchExpenses = useCallback(async () => {
    if (!canViewExpenses) return;
    setIsLoadingExpenses(true);
    try {
      const params = {
        page: expensesPage,
        per_page: 10,
      };
      if (debouncedExpensesSearch.trim()) params.search = debouncedExpensesSearch.trim();
      if (expenseCategoryFilter) params.category = expenseCategoryFilter;
      if (expenseStatusFilter) params.status = expenseStatusFilter;

      const res = await apiClient.getExpenses(params);
      setExpenses(res.data || []);
      if (res.meta) setExpensesMeta(res.meta);
    } catch (err) {
      showNotification('error', err.message || 'Failed to load expenses ledger');
    } finally {
      setIsLoadingExpenses(false);
    }
  }, [canViewExpenses, expensesPage, debouncedExpensesSearch, expenseCategoryFilter, expenseStatusFilter]);

  // Load summaries only when needed for the active tab
  useEffect(() => {
    let ignore = false;

    if (activeTab === 'payments' && !paymentSummary) {
      apiClient.getPaymentSummary()
        .then(res => {
          if (!ignore && res?.data) {
            setPaymentSummary(res.data);
          }
        })
        .catch(err => console.error('Failed to load payment summary:', err));
    }

    if (canViewExpenses && activeTab === 'expenses' && !expenseSummary) {
      apiClient.getExpenseSummary()
        .then(res => {
          if (!ignore && res?.data) {
            setExpenseSummary(res.data);
          }
        })
        .catch(err => console.error('Failed to load expense summary:', err));
    }

    return () => {
      ignore = true;
    };
  }, [canViewExpenses, activeTab, paymentSummary, expenseSummary]);

  // Payments data loading (only when Payments tab is active)
  useEffect(() => {
    if (activeTab !== 'payments') return;
    let ignore = false;
    setTimeout(() => {
      if (!ignore) setIsLoadingPayments(true);
    }, 0);

    const paymentParams = {
      page: paymentsPage,
      per_page: 10,
    };
    if (debouncedPaymentsSearch.trim()) paymentParams.search = debouncedPaymentsSearch.trim();
    if (paymentStatusFilter) paymentParams.status = paymentStatusFilter;
    if (paymentMethodFilter) paymentParams.payment_method = paymentMethodFilter;
    if (paymentTypeFilter) paymentParams.payment_type = paymentTypeFilter;

    apiClient.getPayments(paymentParams)
      .then(res => {
        if (!ignore && res) {
          setPayments(res.data || []);
          if (res.meta) setPaymentsMeta(res.meta);
          setIsLoadingPayments(false);
        }
      })
      .catch(err => {
        if (!ignore) {
          showNotification('error', err.message || 'Failed to load payments ledger');
          setIsLoadingPayments(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [activeTab, paymentsPage, debouncedPaymentsSearch, paymentStatusFilter, paymentMethodFilter, paymentTypeFilter]);

  // Expenses data loading (deferred until Expenses tab is active)
  useEffect(() => {
    if (!isStaff || activeTab !== 'expenses') return;
    let ignore = false;
    setTimeout(() => {
      if (!ignore) setIsLoadingExpenses(true);
    }, 0);

    const expenseParams = {
      page: expensesPage,
      per_page: 10,
    };
    if (debouncedExpensesSearch.trim()) expenseParams.search = debouncedExpensesSearch.trim();
    if (expenseCategoryFilter) expenseParams.category = expenseCategoryFilter;
    if (expenseStatusFilter) expenseParams.status = expenseStatusFilter;

    apiClient.getExpenses(expenseParams)
      .then(res => {
        if (!ignore && res) {
          setExpenses(res.data || []);
          if (res.meta) setExpensesMeta(res.meta);
          setIsLoadingExpenses(false);
        }
      })
      .catch(err => {
        if (!ignore) {
          showNotification('error', err.message || 'Failed to load expenses');
          setIsLoadingExpenses(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, [isStaff, activeTab, expensesPage, debouncedExpensesSearch, expenseCategoryFilter, expenseStatusFilter]);

  // Format currency in ETB
  const formatETB = (amount) => {
    const val = Number(amount) || 0;
    return `${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ETB`;
  };

  // Render human-readable Payment Reason badge & description
  const renderPaymentReason = (p) => {
    const type = (p.payment_type || '').toLowerCase();
    const payableType = (p.payable_type || '').toLowerCase();
    const notes = p.notes || '';

    // 1. Personal Trainer Coaching
    if (type === 'trainer_fee' || payableType.includes('trainerassignment') || notes.toLowerCase().includes('trainer') || notes.toLowerCase().includes('coach')) {
      return (
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#ff7a00' }}>
            <Icons.Dumbbell size={14} color="#ff7a00" />
            <span>Personal Trainer Coaching</span>
          </div>
          {notes && (
            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={notes}>
              {notes}
            </div>
          )}
        </div>
      );
    }

    // 2. Group Fitness Class
    if (type === 'class_fee' || payableType.includes('fitnessclass') || notes.toLowerCase().includes('class')) {
      return (
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#3b82f6' }}>
            <Icons.Activity size={14} color="#3b82f6" />
            <span>Fitness Group Class</span>
          </div>
          {notes && (
            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={notes}>
              {notes}
            </div>
          )}
        </div>
      );
    }

    // 3. Subscription & Registration Pass
    if (type === 'subscription' || type === 'registration' || payableType.includes('subscription') || notes.toLowerCase().includes('subscription') || notes.toLowerCase().includes('registration') || notes.toLowerCase().includes('plan')) {
      const planName = p.payable?.plan_name || (notes.includes(':') ? notes.split(':')[1]?.trim() : null);
      return (
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#10b981' }}>
            <Icons.Ticket size={14} color="#10b981" />
            <span>Gym Membership Plan</span>
          </div>
          {planName ? (
            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
              Plan: <strong style={{ color: 'var(--gym-text-main, #0f172a)' }}>{planName}</strong>
            </div>
          ) : notes ? (
            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={notes}>
              {notes}
            </div>
          ) : null}
        </div>
      );
    }

    // 4. Products / Nutrition
    if (type === 'product' || notes.toLowerCase().includes('shake') || notes.toLowerCase().includes('gear')) {
      return (
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: '#8b5cf6' }}>
            <Icons.Receipt size={14} color="#8b5cf6" />
            <span>Gym Fuel / Merchandise</span>
          </div>
          {notes && (
            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {notes}
            </div>
          )}
        </div>
      );
    }

    // 5. Default Fallback
    return (
      <div>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, color: 'var(--gym-text-main, #0f172a)' }}>
          <Icons.CreditCard size={14} />
          <span style={{ textTransform: 'capitalize' }}>{(type || 'General Payment').replace(/_/g, ' ')}</span>
        </div>
        {notes && (
          <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={notes}>
            {notes}
          </div>
        )}
      </div>
    );
  };


  // Open Receipt Modal
  const handleOpenReceipt = (payment) => {
    setSelectedPayment(payment);
    setIsReceiptModalOpen(true);
  };

  // Open Refund Modal
  const handleOpenRefund = (payment) => {
    setSelectedPayment(payment);
    setRefundForm({ reason: '' });
    setFormErrors({});
    setIsRefundModalOpen(true);
  };

  // Submit Refund
  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPayment) return;
    const trimmedReason = refundForm.reason.trim();
    if (trimmedReason.length < 5) {
      setFormErrors({ reason: ['Please enter a refund reason (at least 5 characters) or select a quick reason.'] });
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const res = await apiClient.refundPayment(selectedPayment.id, {
        reason: trimmedReason,
      });
      const updatedPayment = res?.data;
      setPayments((prev) =>
        prev.map((p) =>
          p.id === selectedPayment.id
            ? (updatedPayment || {
                ...p,
                status: 'refunded',
                notes: (p.notes ? p.notes + '\n' : '') + `[REFUNDED: ${trimmedReason}]`,
              })
            : p
        )
      );
      showNotification('success', res.message || `Payment ${selectedPayment.receipt_number} successfully refunded.`);
      setIsRefundModalOpen(false);
      setSelectedPayment(null);
      fetchPayments();
      fetchPaymentSummary();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      }
      showNotification('error', err.message || 'Failed to refund payment');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Record Expense Modal
  const handleOpenRecordExpense = () => {
    setFormErrors({});
    setExpenseForm({
      title: '',
      category: 'utilities',
      amount: '',
      payment_method: 'cash',
      expense_date: new Date().toISOString().split('T')[0],
      recipient: '',
      description: '',
    });
    setIsRecordExpenseOpen(true);
  };

  // Submit Expense
  const handleRecordExpenseSubmit = async (e) => {
    e.preventDefault();
    const numericAmount = Number(expenseForm.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setFormErrors({ amount: ['Amount must be greater than 0.'] });
      return;
    }

    setIsSubmitting(true);
    setFormErrors({});

    try {
      const payload = {
        ...expenseForm,
        amount: numericAmount,
      };
      const res = await apiClient.createExpense(payload);
      showNotification('success', res.message || 'Operating expense recorded successfully.');
      setIsRecordExpenseOpen(false);
      fetchExpenses();
      fetchExpenseSummary();
      window.dispatchEvent(new CustomEvent('gymcore:refresh'));
    } catch (err) {
      if (err.errors) {
        setFormErrors(err.errors);
      }
      showNotification('error', err.message || 'Failed to record expense');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Approve Expense
  const handleApproveExpense = async (expense) => {
    try {
      const res = await apiClient.approveExpense(expense.id);
      showNotification('success', res.message || `Expense ${expense.expense_number} approved and marked paid.`);
      fetchExpenses();
      fetchExpenseSummary();
    } catch (err) {
      showNotification('error', err.message || 'Failed to approve expense');
    }
  };

  // Delete Expense
  const handleDeleteExpense = async (expense) => {
    if (!window.confirm(`Are you sure you want to delete expense ${expense.expense_number} (${expense.title})?`)) {
      return;
    }
    try {
      const res = await apiClient.deleteExpense(expense.id);
      showNotification('success', res.message || 'Expense deleted successfully.');
      fetchExpenses();
      fetchExpenseSummary();
    } catch (err) {
      showNotification('error', err.message || 'Failed to delete expense');
    }
  };

  // Print Receipt Action
  const handlePrintReceipt = () => {
    window.print();
  };

  const [isSendingReceiptEmail, setIsSendingReceiptEmail] = useState(false);
  const [receiptEmailStatus, setReceiptEmailStatus] = useState(null);

  const handleEmailReceipt = async () => {
    if (!selectedPayment?.id) return;
    setIsSendingReceiptEmail(true);
    setReceiptEmailStatus(null);
    try {
      const res = await apiClient.sendPaymentReceiptEmail(selectedPayment.id);
      if (res?.document_delivery) {
        const updatedDelivery = res.document_delivery;
        setSelectedPayment((prev) => (prev ? { ...prev, document_delivery: updatedDelivery } : prev));
        setDetailPayment((prev) =>
          prev && prev.id === selectedPayment.id ? { ...prev, document_delivery: updatedDelivery } : prev
        );
        setPayments((prev) =>
          prev.map((p) => (p.id === selectedPayment.id ? { ...p, document_delivery: updatedDelivery } : p))
        );
      }
      fetchPayments();
      setReceiptEmailStatus({ success: true, message: res.message || 'Payment receipt emailed successfully!' });
      setTimeout(() => setReceiptEmailStatus(null), 4000);
    } catch (err) {
      if (err?.data?.document_delivery) {
        const failedDelivery = err.data.document_delivery;
        setPayments((prev) =>
          prev.map((p) => (p.id === selectedPayment.id ? { ...p, document_delivery: failedDelivery } : p))
        );
      }
      fetchPayments();
      setReceiptEmailStatus({ success: false, message: err.message || 'Could not send receipt email.' });
      setTimeout(() => setReceiptEmailStatus(null), 5000);
    } finally {
      setIsSendingReceiptEmail(false);
    }
  };

  const handleResendDocuments = async (payment) => {
    const targetPayment = payment || selectedPayment;
    const delivery = targetPayment?.document_delivery;
    if (!delivery?.id) {
      showNotification('error', 'No document delivery record found for this payment.');
      return;
    }

    const currentEmail = delivery.recipient_email || targetPayment.member?.email || '';
    const updatedEmail = window.prompt(
      'Resend Membership Card & Receipt PDFs?\nEnter recipient email address:',
      currentEmail && !currentEmail.endsWith('@members.tigatgym.com') ? currentEmail : ''
    );

    if (updatedEmail === null) return;

    if (!updatedEmail || !updatedEmail.includes('@')) {
      showNotification('error', 'Please enter a valid email address.');
      return;
    }

    try {
      showNotification('info', 'Queueing membership documents for delivery...');
      const res = await apiClient.resendDocumentDelivery(delivery.id, { recipient_email: updatedEmail });
      showNotification('success', res.message || 'Membership documents queued for delivery!');
      fetchPayments();
      if (selectedPayment && selectedPayment.id === targetPayment.id) {
        setSelectedPayment(prev => ({
          ...prev,
          document_delivery: res.data || { ...prev.document_delivery, status: 'pending', recipient_email: updatedEmail },
        }));
      }
    } catch (err) {
      showNotification('error', err.message || 'Failed to resend documents.');
    }
  };

  const handleDownloadCard = async (payment) => {
    const targetPayment = payment || selectedPayment;
    const deliveryId = targetPayment?.document_delivery?.id;
    if (!deliveryId) {
      showNotification('error', 'Document delivery record not found for card download.');
      return;
    }
    try {
      showNotification('info', 'Downloading Membership Card PDF...');
      await apiClient.downloadDeliveryCard(deliveryId);
      showNotification('success', 'Membership Card PDF downloaded successfully.');
    } catch (err) {
      showNotification('error', err.message || 'Failed to download Membership Card PDF.');
    }
  };

  const handleDownloadReceipt = async (payment) => {
    const targetPayment = payment || selectedPayment;
    const deliveryId = targetPayment?.document_delivery?.id;
    if (!deliveryId) {
      showNotification('error', 'Document delivery record not found for receipt download.');
      return;
    }
    try {
      showNotification('info', 'Downloading Payment Receipt PDF...');
      await apiClient.downloadDeliveryReceipt(deliveryId);
      showNotification('success', 'Payment Receipt PDF downloaded successfully.');
    } catch (err) {
      showNotification('error', err.message || 'Failed to download Receipt PDF.');
    }
  };

  return (
    <div className="payment-ledger-container">
      {/* Toast Notification */}
      {notification && (
        <div className={`notification-toast ${notification.type === 'error' ? 'toast-error' : 'toast-success'}`} style={{
          position: 'fixed',
          top: 24,
          right: 24,
          zIndex: 9999,
          padding: '12px 20px',
          borderRadius: 8,
          background: notification.type === 'error' ? '#ef4444' : '#22c55e',
          color: '#fff',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
        }}>
          {notification.message}
        </div>
      )}

      {/* Top Level Financial KPIs: Payments view vs Dedicated Expenses view */}
      {activeTab === 'expenses' && canViewExpenses ? (
        <div className="clean-kpi-grid" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Total Approved Expenses</span>
              <div className="clean-kpi-icon" title="Total Approved Expenses">
                <Icons.Scale size={16} />
              </div>
            </div>
            <div className="kpi-value" style={{ color: '#dc2626' }}>
              {expenseSummary ? formatETB(expenseSummary.total_expenses) : '...'}
            </div>
            <span className="kpi-trend" style={{ color: '#64748b' }}>
              Paid operating expenditures (ETB)
            </span>
          </div>

          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Expenses This Month</span>
              <div className="clean-kpi-icon" title="Expenses This Month">
                <Icons.Calendar size={16} />
              </div>
            </div>
            <div className="kpi-value">
              {expenseSummary ? formatETB(expenseSummary.month_expenses) : '...'}
            </div>
            <span className="kpi-trend" style={{ color: '#64748b' }}>
              Current billing cycle outflow
            </span>
          </div>

          <div className="clean-kpi-card" style={{ borderLeft: Number(expenseSummary?.pending_count || 0) > 0 ? '3px solid #f59e0b' : undefined }}>
            <div className="clean-kpi-top">
              <span className="kpi-label">Pending Owner Approval</span>
              <div className="clean-kpi-icon" title="Pending Owner Approval">
                <Icons.TrendingDown size={16} />
              </div>
            </div>
            <div className="kpi-value" style={{ color: Number(expenseSummary?.pending_count || 0) > 0 ? '#d97706' : undefined }}>
              {expenseSummary ? formatETB(expenseSummary.pending_expenses) : '...'}
            </div>
            <span className="kpi-trend" style={{ color: Number(expenseSummary?.pending_count || 0) > 0 ? '#d97706' : '#64748b' }}>
              {Number(expenseSummary?.pending_count || 0)} voucher{Number(expenseSummary?.pending_count || 0) === 1 ? '' : 's'} awaiting approval
            </span>
          </div>
        </div>
      ) : (
        <div className="clean-kpi-grid" style={{ marginBottom: 24, gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
          {/* Total Collected Revenue */}
          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Total Revenue (ETB)</span>
              <div className="clean-kpi-icon" title="Total Revenue">
                <Icons.CreditCard size={16} />
              </div>
            </div>
            <div className="kpi-value">
              {paymentSummary ? formatETB(paymentSummary.total_revenue) : '...'}
            </div>
            <span className="kpi-trend trend-positive" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span>●</span> {paymentSummary?.completed_count || 0} completed receipts
            </span>
          </div>

          {/* Today's Collections */}
          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Today&apos;s Collections</span>
              <div className="clean-kpi-icon" title="Today's Collections">
                <Icons.Calendar size={16} />
              </div>
            </div>
            <div className="kpi-value">
              {paymentSummary ? formatETB(paymentSummary.today_revenue) : '...'}
            </div>
            <span className="kpi-trend" style={{ color: '#64748b' }}>
              Daily desk turnover (ETB)
            </span>
          </div>

          {/* Monthly Revenue */}
          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Monthly Revenue</span>
              <div className="clean-kpi-icon" title="Monthly Revenue">
                <Icons.TrendingUp size={16} />
              </div>
            </div>
            <div className="kpi-value">
              {paymentSummary ? formatETB(paymentSummary.month_revenue) : '...'}
            </div>
            <span className="kpi-trend trend-positive">
              Current billing cycle collections
            </span>
          </div>

          {/* Completed Receipts Count */}
          <div className="clean-kpi-card">
            <div className="clean-kpi-top">
              <span className="kpi-label">Total Receipts</span>
              <div className="clean-kpi-icon" title="Total Receipts">
                <Icons.Receipt size={16} />
              </div>
            </div>
            <div className="kpi-value" style={{ color: '#ff8a00' }}>
              {paymentSummary?.completed_count || 0}
            </div>
            <span className="kpi-trend" style={{ color: '#64748b' }}>
              {isStaff ? 'Audited desk transactions' : 'Official gym receipts'}
            </span>
          </div>
        </div>
      )}

      {/* ==================== MEMBER PORTAL SUB-TABS ==================== */}
      {!isStaff && (
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              background: activeTab === 'payments' ? 'rgba(255, 138, 0, 0.16)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'payments' ? '#ff8a00' : 'var(--gym-text-muted, #94a3b8)',
              border: activeTab === 'payments' ? '1px solid rgba(255, 138, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s',
            }}
          >
            <Icons.Receipt size={16} />
            <span>Payment History & Receipts</span>
            <span style={{
              background: activeTab === 'payments' ? '#ff8a00' : 'rgba(255,255,255,0.1)',
              color: activeTab === 'payments' ? '#fff' : 'inherit',
              padding: '1px 6px',
              borderRadius: 10,
              fontSize: 11,
              fontWeight: 800,
            }}>
              {paymentsMeta.total || payments.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('card')}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              background: activeTab === 'card' ? 'rgba(255, 138, 0, 0.16)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'card' ? '#ff8a00' : 'var(--gym-text-muted, #94a3b8)',
              border: activeTab === 'card' ? '1px solid rgba(255, 138, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s',
            }}
          >
            <Icons.CreditCard size={16} />
            <span>Digital Membership Card</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('qr')}
            style={{
              padding: '10px 18px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
              background: activeTab === 'qr' ? 'rgba(255, 138, 0, 0.16)' : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === 'qr' ? '#ff8a00' : 'var(--gym-text-muted, #94a3b8)',
              border: activeTab === 'qr' ? '1px solid rgba(255, 138, 0, 0.45)' : '1px solid rgba(255, 255, 255, 0.08)',
              transition: 'all 0.2s',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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
            <span>Personal QR Code</span>
          </button>
        </div>
      )}

      {/* ==================== TAB 1: PAYMENTS LEDGER ==================== */}
      {activeTab === 'payments' && (
        <div className="pay-section-stack">
          {/* Header Row */}
          <div className="pay-header-bar">
            <div>
              <h3 className="pay-section-heading" style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                {isStaff ? 'Financial Transactions & Receipts' : 'My Payment History & Receipts'}
              </h3>
              <p style={{ margin: '4px 0 0 0', color: 'var(--gym-text-muted, #64748b)', fontSize: 13 }}>
                {isStaff
                  ? 'Audited ledger of all front-desk cash, mobile bank slip, and online transactions.'
                  : 'View and download official gym receipts for your membership passes and fitness bookings.'}
              </p>
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--gym-text-muted, #64748b)' }}>
              {paymentsMeta.total || payments.length} transaction{(paymentsMeta.total || payments.length) === 1 ? '' : 's'}
            </div>
          </div>

          {/* Clean Search & Unified Filter Controls Toolbar (Matching System Search Bar & Filter Pattern) */}
          <div className="gymflow-controls-bar" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            <div className="search-bar-wrapper" style={{ flex: '1 1 260px', position: 'relative' }}>
              <input
                type="text"
                className="form-input search-input-field"
                placeholder="Search receipt #, member name, phone, or bank ref..."
                value={paymentsSearch}
                onChange={(e) => {
                  setPaymentsSearch(e.target.value);
                  setPaymentsPage(1);
                }}
                style={{
                  paddingLeft: 36,
                  paddingRight: paymentsSearch ? 34 : 14,
                  width: '100%',
                  height: 42,
                  minHeight: 42,
                  boxSizing: 'border-box',
                  fontSize: 13.5,
                  borderRadius: 8,
                }}
              />
              {paymentsSearch && (
                <button
                  type="button"
                  onClick={() => { setPaymentsSearch(''); setPaymentsPage(1); }}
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

            {(() => {
              const activeFilterCount =
                Number(Boolean(paymentStatusFilter))
                + Number(Boolean(paymentMethodFilter))
                + Number(Boolean(paymentTypeFilter));
              return (
                <button
                  type="button"
                  className={`gymflow-filter-btn ${showPayFilters || activeFilterCount > 0 ? 'active' : ''}`}
                  onClick={() => setShowPayFilters((prev) => !prev)}
                  style={{ borderRadius: 8, height: 42, padding: '0 16px' }}
                  title="Toggle status, method, and purpose filters"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  <span>FILTERS</span>
                  {activeFilterCount > 0 && (
                    <span
                      style={{
                        background: '#ff7a00',
                        color: '#ffffff',
                        borderRadius: 999,
                        fontSize: 10.5,
                        fontWeight: 800,
                        minWidth: 18,
                        height: 18,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 5px',
                      }}
                    >
                      {activeFilterCount}
                    </span>
                  )}
                </button>
              );
            })()}

            {(paymentsSearch || paymentStatusFilter || paymentMethodFilter || paymentTypeFilter) && (
              <button
                type="button"
                className="gymflow-filter-btn"
                style={{ borderRadius: 8, height: 42, padding: '0 14px' }}
                onClick={() => {
                  setPaymentsSearch('');
                  setPaymentStatusFilter('');
                  setPaymentMethodFilter('');
                  setPaymentTypeFilter('');
                  setPaymentsPage(1);
                }}
                title="Reset all payment filters"
              >
                <Icons.XCircle size={14} />
                <span>CLEAR</span>
              </button>
            )}
          </div>

          {/* Unified Expandable Filter Panel (Status + Method + Purpose) */}
          {showPayFilters && (
            <div className="gymflow-expanded-filters" style={{ marginBottom: 0, flexWrap: 'wrap', alignItems: 'center', borderRadius: 10 }}>
              {isStaff && (
                <div className="filter-group">
                  <label>Status:</label>
                  <select
                    className="gymflow-select"
                    value={paymentStatusFilter}
                    onChange={(e) => {
                      setPaymentStatusFilter(e.target.value);
                      setPaymentsPage(1);
                    }}
                  >
                    <option value="">All Statuses</option>
                    <option value="completed">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="refunded">Refunded</option>
                  </select>
                </div>
              )}

              <div className="filter-group">
                <label>Method:</label>
                <select
                  className="gymflow-select"
                  value={paymentMethodFilter}
                  onChange={(e) => {
                    setPaymentMethodFilter(e.target.value);
                    setPaymentsPage(1);
                  }}
                >
                  <option value="">All Payment Methods</option>
                  <option value="cash">Cash (Desk Drawer)</option>
                  <option value="chapa">Chapa Pay</option>
                  <option value="bank_transfer">Bank Transfer / Slip</option>
                </select>
              </div>

              <div className="filter-group">
                <label>Purpose:</label>
                <select
                  className="gymflow-select"
                  value={paymentTypeFilter}
                  onChange={(e) => {
                    setPaymentTypeFilter(e.target.value);
                    setPaymentsPage(1);
                  }}
                >
                  <option value="">All Purposes</option>
                  <option value="subscription">Subscription Pass</option>
                  <option value="registration">Registration Fee</option>
                  <option value="trainer_fee">Personal Trainer</option>
                  <option value="class_fee">Special Class</option>
                </select>
              </div>
            </div>
          )}

          {/* Structured Transactions Table Card */}
          <div className="gymflow-table-wrapper pay-table-card">
            {isLoadingPayments ? (
              <div style={{ padding: 16 }}>
                <TablePanelSkeleton rows={7} columns={isStaff ? 7 : 6} />
              </div>
            ) : payments.length === 0 ? (
              <div className="pay-empty-box">
                <div style={{ display: 'inline-flex', padding: 12, borderRadius: 12, background: 'rgba(255, 122, 0, 0.1)', color: '#ff7a00' }}>
                  <Icons.Receipt size={26} />
                </div>
                <p className="pay-empty-box-title">No payments found</p>
                <p style={{ fontSize: 13, margin: 0 }}>Try adjusting your search keywords or filter options.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="gymflow-table">
                  <thead>
                    <tr>
                      <th>
                        RECEIPT #
                        <span className="th-subtext">Code & Date</span>
                      </th>
                      {isStaff && (
                        <th>
                          MEMBER
                          <span className="th-subtext">Click for Details</span>
                        </th>
                      )}
                      <th>
                        METHOD
                        <span className="th-subtext">Channel & Ref</span>
                      </th>
                      <th>
                        AMOUNT
                        <span className="th-subtext">Currency (ETB)</span>
                      </th>
                      <th>
                        STATUS
                        <span className="th-subtext">Payment State</span>
                      </th>
                      <th>
                        DELIVERY
                        <span className="th-subtext">Email Receipt</span>
                      </th>
                      <th style={{ textAlign: 'right' }}>
                        ACTIONS
                        <span className="th-subtext">Menu</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {payments.map((p) => {
                      const isCompleted = p.status === 'completed';
                      const isRefunded = p.status === 'refunded';
                      const method = p.payment_method;
                      const paidDateStr = p.paid_at || p.created_at
                        ? new Date(p.paid_at || p.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                        : null;

                      const paymentMenuItems = [
                        {
                          id: 'details',
                          label: 'View Payment & Reason',
                          icon: <Icons.Eye size={14} />,
                          onClick: () => setDetailPayment(p),
                        },
                        {
                          id: 'receipt',
                          label: 'View & Print Receipt',
                          icon: <Icons.Receipt size={14} />,
                          onClick: () => handleOpenReceipt(p),
                        },
                        p.document_delivery?.id && {
                          id: 'pdf-receipt',
                          label: 'Download Receipt PDF',
                          icon: <Icons.Download size={14} color="#ea580c" />,
                          onClick: () => handleDownloadReceipt(p),
                        },
                        p.document_delivery?.id && p.document_delivery?.card_filename && {
                          id: 'pdf-card',
                          label: 'Download Card PDF',
                          icon: <Icons.CreditCard size={14} color="#3b82f6" />,
                          onClick: () => handleDownloadCard(p),
                        },
                        canResendDocs && p.document_delivery?.id && {
                          id: 'resend',
                          label: 'Resend Receipt Email',
                          icon: <Icons.Mail size={14} color="#16a34a" />,
                          onClick: () => handleResendDocuments(p),
                        },
                        canRefundPayments && String(p.status).toLowerCase() === 'completed' && {
                          id: 'refund',
                          label: 'Issue Audited Refund',
                          icon: <Icons.RotateCcw size={14} />,
                          tone: 'danger',
                          dividerBefore: true,
                          onClick: () => handleOpenRefund(p),
                        },
                      ];

                      return (
                        <tr key={p.id}>
                          {/* Receipt Code */}
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              onClick={() => setDetailPayment(p)}
                              title="Click to inspect full payment reason & transaction details"
                              style={{
                                background: 'transparent',
                                border: 'none',
                                padding: 0,
                                textAlign: 'left',
                                cursor: 'pointer',
                                fontFamily: 'monospace',
                                fontWeight: 700,
                                color: '#ff8a00',
                                fontSize: 13,
                              }}
                            >
                              {p.receipt_number || p.payment_number}
                            </button>
                            {paidDateStr && (
                              <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', marginTop: 2 }}>
                                {paidDateStr}
                              </div>
                            )}
                          </td>

                          {/* Member (Staff only - clickable for Member & Payment Details) */}
                          {isStaff && (
                            <td>
                              <button
                                type="button"
                                className="member-cell-clickable"
                                onClick={() => setDetailPayment(p)}
                                title="Click member to view payment reason & full details"
                              >
                                <div
                                  className="gymflow-avatar-square"
                                  style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 9,
                                    fontSize: 13,
                                    background: 'rgba(255, 122, 0, 0.14)',
                                    border: '1px solid rgba(255, 122, 0, 0.3)',
                                    color: '#ff7a00',
                                  }}
                                >
                                  {p.member?.name ? p.member.name.charAt(0).toUpperCase() : 'M'}
                                </div>
                                <div className="gymflow-member-meta" style={{ minWidth: 0 }}>
                                  <span
                                    className="member-name-text"
                                    style={{
                                      fontSize: 13.5,
                                      whiteSpace: 'nowrap',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      maxWidth: 165,
                                    }}
                                  >
                                    {p.member?.name || `Member #${p.user_id}`}
                                  </span>
                                  <span className="member-id-text" style={{ color: '#ff8a00' }}>
                                    {p.member?.member_code || `TG-${String(p.user_id).padStart(4, '0')}`}
                                  </span>
                                </div>
                              </button>
                            </td>
                          )}

                          {/* Method & Ref */}
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span style={{
                              display: 'inline-block',
                              padding: '3px 9px',
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 700,
                              background: method === 'cash' ? 'rgba(34, 197, 94, 0.14)' :
                                          method === 'pos' ? 'rgba(168, 85, 247, 0.14)' :
                                          method === 'chapa' ? 'rgba(255, 138, 0, 0.14)' :
                                          'rgba(59, 130, 246, 0.14)',
                              color: method === 'cash' ? '#16a34a' :
                                     method === 'pos' ? '#9333ea' :
                                     method === 'chapa' ? '#ea580c' :
                                     '#2563eb',
                              textTransform: 'uppercase',
                            }}>
                              {method === 'bank_slip' || method === 'bank_transfer' ? 'BANK SLIP' : method}
                            </span>
                            {p.transactions?.[0]?.gateway_reference && (
                              <div style={{ fontSize: 11, color: 'var(--gym-text-muted, #64748b)', marginTop: 3, fontFamily: 'monospace', maxWidth: 135, overflow: 'hidden', textOverflow: 'ellipsis' }} title={p.transactions[0].gateway_reference}>
                                Ref: {p.transactions[0].gateway_reference}
                              </div>
                            )}
                            {p.transactions?.[0]?.bank_name && (
                              <div style={{ fontSize: 10.5, color: 'var(--gym-text-muted, #64748b)' }}>
                                {p.transactions[0].bank_name}
                              </div>
                            )}
                          </td>

                          {/* Amount */}
                          <td style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                            <div style={{ fontWeight: 800, color: isRefunded ? '#ef4444' : '#16a34a', fontSize: 13.5 }}>
                              {isRefunded && '-'}{formatETB(p.amount)}
                            </div>
                          </td>

                          {/* Status */}
                          <td style={{ whiteSpace: 'nowrap' }}>
                            <span style={{
                              display: 'inline-block',
                              padding: '3px 10px',
                              borderRadius: 999,
                              fontSize: 11,
                              fontWeight: 700,
                              background: isCompleted ? 'rgba(34, 197, 94, 0.14)' :
                                          isRefunded ? 'rgba(239, 68, 68, 0.14)' :
                                          'rgba(245, 158, 11, 0.14)',
                              color: isCompleted ? '#16a34a' :
                                     isRefunded ? '#dc2626' :
                                     '#d97706',
                              textTransform: 'uppercase',
                            }}>
                              {p.status}
                            </span>
                          </td>

                          {/* Document Delivery */}
                          <td>
                            {p.document_delivery ? (
                              <div>
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    padding: '3px 9px',
                                    borderRadius: 999,
                                    fontSize: 11,
                                    fontWeight: 700,
                                    whiteSpace: 'nowrap',
                                    background: p.document_delivery.status === 'sent' ? 'rgba(34, 197, 94, 0.14)' :
                                                p.document_delivery.status === 'failed' ? 'rgba(239, 68, 68, 0.14)' :
                                                p.document_delivery.status === 'skipped_no_email' ? 'rgba(148, 163, 184, 0.15)' :
                                                'rgba(245, 158, 11, 0.14)',
                                    color: p.document_delivery.status === 'sent' ? '#16a34a' :
                                           p.document_delivery.status === 'failed' ? '#dc2626' :
                                           p.document_delivery.status === 'skipped_no_email' ? '#64748b' :
                                           '#d97706',
                                    textTransform: 'uppercase',
                                  }}
                                  title={p.document_delivery.error_message || (p.document_delivery.sent_at ? `Sent to ${p.document_delivery.recipient_email} at ${new Date(p.document_delivery.sent_at).toLocaleString()}` : '')}
                                >
                                  {p.document_delivery.status === 'sent' ? 'Sent' :
                                   p.document_delivery.status === 'failed' ? 'Failed' :
                                   p.document_delivery.status === 'skipped_no_email' ? 'No Email' :
                                   'Pending'}
                                </span>
                                {p.document_delivery.recipient_email && p.document_delivery.status !== 'skipped_no_email' && (
                                  <div style={{ fontSize: 10.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 2, maxWidth: 130, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.document_delivery.recipient_email}>
                                    {p.document_delivery.recipient_email}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span style={{ fontSize: 12, color: 'var(--gym-text-muted, #64748b)' }}>—</span>
                            )}
                          </td>

                          {/* 3-Dot Action Menu */}
                          <td style={{ textAlign: 'right' }}>
                            <ActionMenu
                              items={paymentMenuItems}
                              ariaLabel={`Actions for payment ${p.receipt_number || p.payment_number}`}
                              title="Payment Actions"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination (10 per page) */}
            {paymentsMeta.total > 0 && (
              <div className="subs-pagination-bar">
                <div>
                  Showing <strong>{(paymentsMeta.current_page - 1) * 10 + 1}</strong> to{' '}
                  <strong>{Math.min(paymentsMeta.current_page * 10, paymentsMeta.total)}</strong> of{' '}
                  <strong style={{ color: '#ff7a00' }}>{paymentsMeta.total}</strong> transactions
                  {paymentsMeta.last_page > 1 && (
                    <span style={{ marginLeft: 8, opacity: 0.8 }}>
                      (Page {paymentsMeta.current_page} of {paymentsMeta.last_page})
                    </span>
                  )}
                </div>
                {paymentsMeta.last_page > 1 && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={paymentsPage <= 1}
                      onClick={() => setPaymentsPage(prev => Math.max(1, prev - 1))}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={paymentsPage >= paymentsMeta.last_page}
                      onClick={() => setPaymentsPage(prev => Math.min(paymentsMeta.last_page, prev + 1))}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: OPERATING EXPENSES ==================== */}
      {activeTab === 'expenses' && canViewExpenses && (
        <div className="pay-section-stack">
          {/* Header Row */}
          <div className="pay-header-bar">
            <div>
              <h3 className="pay-section-heading" style={{ margin: 0, fontSize: 18, fontWeight: 800 }}>
                Gym Operating Expenditures & Outflows
              </h3>
              <p style={{ margin: '4px 0 0 0', color: 'var(--gym-text-muted, #64748b)', fontSize: 13 }}>
                Track facility overhead {expenseSummary?.total_expenses ? `(Total Approved: ${formatETB(expenseSummary.total_expenses)})` : ''}{Number(expenseSummary?.pending_count || 0) > 0 ? ` • ${expenseSummary.pending_count} awaiting Owner approval` : ''}.
              </p>
            </div>

            {canCreateExpense && (
              <button
                type="button"
                className="renew-btn-primary"
                onClick={handleOpenRecordExpense}
              >
                <span>+</span>
                <span>Record Operating Expense</span>
              </button>
            )}
          </div>

          {!canApproveExpense && canCreateExpense && (
            <div
              style={{
                padding: '10px 14px',
                borderRadius: 10,
                background: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                color: '#b45309',
                fontSize: 12.5,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
                flexWrap: 'wrap',
              }}
            >
              <span>
                Owner Approval Policy: Expenses submitted from this account enter <strong>Pending</strong> status until approved by the Gym Owner (unless Owner grants direct approval permission).
              </span>
            </div>
          )}

          {/* Clean Search & Unified Filter Controls (Matching System Design) */}
          <div className="gymflow-controls-bar" style={{ marginBottom: 0, flexWrap: 'wrap' }}>
            <div className="search-bar-wrapper" style={{ flex: '1 1 260px', position: 'relative' }}>
              <input
                type="text"
                className="form-input search-input-field"
                placeholder="Search expense #, title, or vendor recipient..."
                value={expensesSearch}
                onChange={(e) => {
                  setExpensesSearch(e.target.value);
                  setExpensesPage(1);
                }}
                style={{
                  paddingLeft: 36,
                  paddingRight: expensesSearch ? 34 : 14,
                  width: '100%',
                  height: 42,
                  minHeight: 42,
                  boxSizing: 'border-box',
                  fontSize: 13.5,
                  borderRadius: 8,
                }}
              />
              {expensesSearch && (
                <button
                  type="button"
                  onClick={() => { setExpensesSearch(''); setExpensesPage(1); }}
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

            {(() => {
              const expFilterCount = Number(Boolean(expenseStatusFilter)) + Number(Boolean(expenseCategoryFilter));
              return (
                <button
                  type="button"
                  className={`gymflow-filter-btn ${showExpFilters || expFilterCount > 0 ? 'active' : ''}`}
                  onClick={() => setShowExpFilters((prev) => !prev)}
                  style={{ borderRadius: 8, height: 42, padding: '0 16px' }}
                  title="Toggle expense status and category filters"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  <span>FILTERS</span>
                  {expFilterCount > 0 && (
                    <span
                      style={{
                        background: '#ff7a00',
                        color: '#ffffff',
                        borderRadius: 999,
                        fontSize: 10.5,
                        fontWeight: 800,
                        minWidth: 18,
                        height: 18,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '0 5px',
                      }}
                    >
                      {expFilterCount}
                    </span>
                  )}
                </button>
              );
            })()}

            {(expensesSearch || expenseCategoryFilter || expenseStatusFilter) && (
              <button
                type="button"
                className="gymflow-filter-btn"
                style={{ borderRadius: 8, height: 42, padding: '0 14px' }}
                onClick={() => {
                  setExpensesSearch('');
                  setExpenseCategoryFilter('');
                  setExpenseStatusFilter('');
                  setExpensesPage(1);
                }}
                title="Reset expense filters"
              >
                <Icons.XCircle size={14} />
                <span>CLEAR</span>
              </button>
            )}
          </div>

          {showExpFilters && (
            <div className="gymflow-expanded-filters" style={{ marginBottom: 0, flexWrap: 'wrap', alignItems: 'center', borderRadius: 10 }}>
              <div className="filter-group">
                <label>Status:</label>
                <select
                  className="gymflow-select"
                  value={expenseStatusFilter}
                  onChange={(e) => {
                    setExpenseStatusFilter(e.target.value);
                    setExpensesPage(1);
                  }}
                >
                  <option value="">All Statuses</option>
                  <option value="paid">Paid / Approved</option>
                  <option value="pending">Pending Owner Approval</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Category:</label>
                <select
                  className="gymflow-select"
                  value={expenseCategoryFilter}
                  onChange={(e) => {
                    setExpenseCategoryFilter(e.target.value);
                    setExpensesPage(1);
                  }}
                >
                  <option value="">All Categories</option>
                  <option value="rent">Facility Rent</option>
                  <option value="utilities">Utilities (Water, Power, Net)</option>
                  <option value="equipment">Gym Equipment Purchase</option>
                  <option value="maintenance">Maintenance & Repairs</option>
                  <option value="salary">Staff Salaries / Coaching</option>
                  <option value="cleaning">Sanitation & Cleaning</option>
                  <option value="marketing">Marketing & Promotion</option>
                  <option value="supplies">Gym Supplies</option>
                  <option value="tax">Licensing & Taxes</option>
                  <option value="other">Other Overhead</option>
                </select>
              </div>
            </div>
          )}

          {/* Structured Expenses Table Card */}
          <div className="gymflow-table-wrapper pay-table-card">
            {isLoadingExpenses ? (
              <div style={{ padding: 16 }}>
                <TablePanelSkeleton rows={6} columns={6} />
              </div>
            ) : expenses.length === 0 ? (
              <div className="pay-empty-box">
                <div style={{ display: 'inline-flex', padding: 12, borderRadius: 12, background: 'rgba(255, 122, 0, 0.1)', color: '#ff7a00' }}>
                  <Icons.Scale size={26} />
                </div>
                <p className="pay-empty-box-title">No operating expenses recorded yet</p>
                <p style={{ fontSize: 13, margin: 0 }}>Record outgoing gym expenses to maintain accurate net profit metrics.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="gymflow-table">
                  <thead>
                    <tr>
                      <th>
                        EXPENSE #
                        <span className="th-subtext">Voucher Code</span>
                      </th>
                      <th>
                        TITLE & NOTES
                        <span className="th-subtext">Description</span>
                      </th>
                      <th>
                        CATEGORY
                        <span className="th-subtext">Cost Type</span>
                      </th>
                      <th>
                        VENDOR
                        <span className="th-subtext">Recipient</span>
                      </th>
                      <th>
                        AMOUNT
                        <span className="th-subtext">Total (ETB)</span>
                      </th>
                      <th>
                        DATE
                        <span className="th-subtext">Incurred On</span>
                      </th>
                      <th>
                        STATUS
                        <span className="th-subtext">Approval</span>
                      </th>
                      <th style={{ textAlign: 'right' }}>
                        ACTIONS
                        <span className="th-subtext">Manage</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((exp) => (
                      <tr key={exp.id}>
                        <td style={{ fontFamily: 'monospace', fontWeight: 700, color: '#ff8a00', whiteSpace: 'nowrap' }}>
                          {exp.expense_number}
                        </td>
                        <td>
                          <div style={{ fontWeight: 700, color: 'var(--gym-text-main, #0f172a)', fontSize: 13.5 }}>{exp.title}</div>
                          {exp.description && (
                            <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', maxWidth: 240, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }} title={exp.description}>
                              {exp.description}
                            </div>
                          )}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '3px 9px',
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 700,
                            background: 'rgba(255, 138, 0, 0.12)',
                            color: '#ea580c',
                            textTransform: 'uppercase',
                          }}>
                            {exp.category}
                          </span>
                        </td>
                        <td style={{ color: 'var(--gym-text-muted, #475569)', fontSize: 13 }}>
                          {exp.recipient || '—'}
                        </td>
                        <td style={{ fontWeight: 800, color: '#dc2626', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                          {formatETB(exp.amount)}
                        </td>
                        <td style={{ fontSize: 12.5, color: 'var(--gym-text-muted, #64748b)', whiteSpace: 'nowrap' }}>
                          {exp.expense_date}
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <span style={{
                            display: 'inline-block',
                            padding: '3px 10px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: exp.status === 'paid' ? 'rgba(34, 197, 94, 0.14)' : 'rgba(245, 158, 11, 0.14)',
                            color: exp.status === 'paid' ? '#16a34a' : '#d97706',
                            textTransform: 'uppercase',
                          }}>
                            {exp.status === 'pending' ? 'Pending Owner Approval' : exp.status}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <ActionMenu
                            ariaLabel={`Actions for expense ${exp.expense_number}`}
                            title="Expense Actions"
                            items={[
                              {
                                id: 'details',
                                label: 'View Expense Details',
                                icon: <Icons.Eye size={14} />,
                                onClick: () => setDetailExpense(exp),
                              },
                              canApproveExpense && exp.status === 'pending' && {
                                id: 'approve',
                                label: 'Approve & Mark Paid',
                                icon: <Icons.Check size={14} />,
                                tone: 'success',
                                onClick: () => handleApproveExpense(exp),
                              },
                              canDeleteExpense && {
                                id: 'delete',
                                label: 'Delete Expense',
                                icon: <Icons.Trash size={14} />,
                                tone: 'danger',
                                dividerBefore: true,
                                onClick: () => handleDeleteExpense(exp),
                              },
                            ]}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Expenses Pagination (10 per page) */}
            {expensesMeta.total > 0 && (
              <div className="subs-pagination-bar">
                <div>
                  Showing <strong>{(expensesMeta.current_page - 1) * 10 + 1}</strong> to{' '}
                  <strong>{Math.min(expensesMeta.current_page * 10, expensesMeta.total)}</strong> of{' '}
                  <strong style={{ color: '#ff7a00' }}>{expensesMeta.total}</strong> expenses
                  {expensesMeta.last_page > 1 && (
                    <span style={{ marginLeft: 8, opacity: 0.8 }}>
                      (Page {expensesMeta.current_page} of {expensesMeta.last_page})
                    </span>
                  )}
                </div>
                {expensesMeta.last_page > 1 && (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={expensesPage <= 1}
                      onClick={() => setExpensesPage(prev => Math.max(1, prev - 1))}
                    >
                      ← Previous
                    </button>
                    <button
                      type="button"
                      className="subs-page-btn"
                      disabled={expensesPage >= expensesMeta.last_page}
                      onClick={() => setExpensesPage(prev => Math.min(expensesMeta.last_page, prev + 1))}
                    >
                      Next →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: DIGITAL MEMBERSHIP CARD (MEMBER VIEW) ==================== */}
      {activeTab === 'card' && !isStaff && (
        <div className="dashboard-card" style={{ padding: '32px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ textAlign: 'center', marginBottom: 24, maxWidth: 520 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 20, background: 'rgba(255, 138, 0, 0.1)', color: '#ff8a00', fontSize: 12, fontWeight: 700, marginBottom: 8, border: '1px solid rgba(255, 138, 0, 0.25)' }}>
              <span>🪪</span>
              <span>Official Digital Access Pass</span>
            </div>
            <h3 className="pay-section-heading" style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#f8fafc' }}>
              Digital Membership Card
            </h3>
            <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: 13, lineHeight: 1.5 }}>
              Your verified TigatGym athlete ID pass with photo, QR optical token, and active membership dates. Tap or click "Flip Card" to view both sides, or download/print for physical backup.
            </p>
          </div>

          <div style={{ width: '100%', maxWidth: 540, display: 'flex', justifyContent: 'center' }}>
            <PermanentMemberCard
              member={user}
              membershipTitle={user?.subscription?.plan?.name || user?.active_subscription?.plan?.name || 'PREMIUM GYM MEMBER'}
            />
          </div>
        </div>
      )}

      {/* ==================== TAB 4: PERSONAL QR CODE (MEMBER VIEW) ==================== */}
      {activeTab === 'qr' && !isStaff && (
        <div className="dashboard-card" style={{ padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ maxWidth: 480, marginBottom: 24 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 20, background: 'rgba(34, 197, 94, 0.12)', color: '#22c55e', fontSize: 12, fontWeight: 700, marginBottom: 8, border: '1px solid rgba(34, 197, 94, 0.25)' }}>
              <span className="pulse-dot" style={{ width: 6, height: 6, display: 'inline-block', borderRadius: '50%', background: '#22c55e' }} />
              <span>Turnstile Optical Pass Active</span>
            </div>
            <h3 className="pay-section-heading" style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#f8fafc' }}>
              Personal Turnstile QR Code
            </h3>
            <p style={{ margin: '6px 0 0', color: '#94a3b8', fontSize: 13, lineHeight: 1.5 }}>
              Present this high-contrast ISO/IEC QR pass at the entrance turnstile optical reader gun or front desk scanner for immediate admission.
            </p>
          </div>

          <div style={{
            background: '#ffffff',
            padding: '22px',
            borderRadius: '16px',
            boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
            marginBottom: '20px',
            display: 'inline-block',
          }}>
            <QRCodeDisplay
              value={qrToken}
              memberCode={memberCode}
              memberName={user?.name}
              size={230}
              bare
            />
          </div>

          <div style={{ fontSize: 18, fontWeight: 800, color: '#f8fafc', marginBottom: 4 }}>
            {user?.name}
          </div>
          <div style={{
            fontFamily: 'monospace',
            fontSize: 14,
            fontWeight: 800,
            color: '#ff8a00',
            background: 'rgba(255, 138, 0, 0.1)',
            padding: '4px 16px',
            borderRadius: 8,
            marginBottom: 20,
            letterSpacing: '0.05em',
            border: '1px solid rgba(255, 138, 0, 0.25)',
          }}>
            {memberCode}
          </div>

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => window.print()}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
            >
              <span>🖨️ Print Pass</span>
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setActiveTab('card')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
            >
              <span>View Full Card</span>
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL 1A: MEMBER & PAYMENT DETAILS ==================== */}
      {detailPayment && (
        <div className="modal-backdrop" onClick={() => setDetailPayment(null)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.CreditCard size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">
                    {detailPayment.member?.name || `Member #${detailPayment.user_id}`} — Payment Details
                  </h3>
                  <div className="renew-header-sub">
                    Receipt <strong>{detailPayment.receipt_number || detailPayment.payment_number}</strong> •{' '}
                    <span>{detailPayment.paid_at || detailPayment.created_at ? new Date(detailPayment.paid_at || detailPayment.created_at).toLocaleString() : 'Recorded'}</span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDetailPayment(null)}
                aria-label="Close payment details modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="pay-detail-grid">
              {/* Left Card: Member & Reason */}
              <div className="pay-detail-box">
                <h4 className="pay-detail-box-title">Member & Payment Reason</h4>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Member Name</span>
                  <span className="pay-detail-val">{detailPayment.member?.name || `Member #${detailPayment.user_id}`}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Member Code</span>
                  <span className="pay-detail-val" style={{ fontFamily: 'monospace', color: '#ff8a00' }}>
                    {detailPayment.member?.member_code || `TG-${String(detailPayment.user_id).padStart(4, '0')}`}
                  </span>
                </div>
                {detailPayment.member?.phone && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Phone</span>
                    <span className="pay-detail-val">{detailPayment.member.phone}</span>
                  </div>
                )}
                {detailPayment.member?.email && !detailPayment.member.email.endsWith('@members.tigatgym.com') && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Email</span>
                    <span className="pay-detail-val">{detailPayment.member.email}</span>
                  </div>
                )}
                <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px solid rgba(148, 163, 184, 0.25)' }}>
                  <div className="pay-detail-lbl" style={{ marginBottom: 6, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    Payment Reason
                  </div>
                  {renderPaymentReason(detailPayment)}
                  {detailPayment.payable?.start_date && detailPayment.payable?.end_date && (
                    <div style={{ fontSize: 11.5, color: 'var(--gym-text-muted, #64748b)', marginTop: 6 }}>
                      Coverage: <strong>{detailPayment.payable.start_date} → {detailPayment.payable.end_date}</strong>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Card: Financial & Delivery Breakdown */}
              <div className="pay-detail-box">
                <h4 className="pay-detail-box-title">Transaction & Delivery Breakdown</h4>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Amount Paid</span>
                  <span className="pay-detail-val" style={{ color: detailPayment.status === 'refunded' ? '#ef4444' : '#16a34a', fontSize: 15 }}>
                    {detailPayment.status === 'refunded' && '-'}{formatETB(detailPayment.amount)}
                  </span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Payment Status</span>
                  <span className="pay-detail-val" style={{ textTransform: 'uppercase' }}>{detailPayment.status}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Method</span>
                  <span className="pay-detail-val" style={{ textTransform: 'uppercase' }}>
                    {detailPayment.payment_method === 'bank_slip' || detailPayment.payment_method === 'bank_transfer'
                      ? 'BANK SLIP'
                      : detailPayment.payment_method}
                  </span>
                </div>
                {detailPayment.transactions?.[0]?.gateway_reference && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Gateway Ref</span>
                    <span className="pay-detail-val" style={{ fontFamily: 'monospace' }}>
                      {detailPayment.transactions[0].gateway_reference}
                    </span>
                  </div>
                )}
                {detailPayment.transactions?.[0]?.bank_name && (
                  <div className="pay-detail-row">
                    <span className="pay-detail-lbl">Bank Name</span>
                    <span className="pay-detail-val">{detailPayment.transactions[0].bank_name}</span>
                  </div>
                )}
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Processed By</span>
                  <span className="pay-detail-val">{detailPayment.recorded_by?.name || 'System / Desk'}</span>
                </div>
                <div className="pay-detail-row">
                  <span className="pay-detail-lbl">Email Delivery</span>
                  <span className="pay-detail-val" style={{ textTransform: 'uppercase' }}>
                    {detailPayment.document_delivery?.status?.replace(/_/g, ' ') || '—'}
                  </span>
                </div>
                {detailPayment.notes && (
                  <div style={{ marginTop: 10, padding: '8px 10px', borderRadius: 8, background: 'rgba(148, 163, 184, 0.1)', fontSize: 12 }}>
                    <span className="pay-detail-lbl" style={{ display: 'block', marginBottom: 2 }}>Full Notes:</span>
                    <span style={{ color: 'var(--gym-text-main, #334155)' }}>{detailPayment.notes}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="renew-modal-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDetailPayment(null)}
              >
                Close
              </button>
              {detailPayment.document_delivery?.id && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => handleDownloadReceipt(detailPayment)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  <Icons.Download size={14} />
                  <span>Receipt PDF</span>
                </button>
              )}
              {canRefundPayments && String(detailPayment.status).toLowerCase() === 'completed' && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    const target = detailPayment;
                    setDetailPayment(null);
                    handleOpenRefund(target);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 700 }}
                >
                  <Icons.RotateCcw size={14} />
                  <span>Refund</span>
                </button>
              )}
              <button
                type="button"
                className="renew-btn-primary"
                onClick={() => {
                  const target = detailPayment;
                  setDetailPayment(null);
                  handleOpenReceipt(target);
                }}
              >
                <Icons.Receipt size={14} />
                <span>Open Official Receipt</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 1B: EXPENSE DETAILS ==================== */}
      {detailExpense && (
        <div className="modal-backdrop" onClick={() => setDetailExpense(null)}>
          <div className="modal-card modal-wide-md" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.Scale size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">{detailExpense.title}</h3>
                  <div className="renew-header-sub">
                    Voucher <strong>{detailExpense.expense_number}</strong> • {detailExpense.expense_date}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setDetailExpense(null)}
                aria-label="Close expense details modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="pay-detail-box">
              <div className="pay-detail-row">
                <span className="pay-detail-lbl">Category</span>
                <span className="pay-detail-val" style={{ textTransform: 'uppercase' }}>{detailExpense.category}</span>
              </div>
              <div className="pay-detail-row">
                <span className="pay-detail-lbl">Amount</span>
                <span className="pay-detail-val" style={{ color: '#dc2626', fontSize: 15 }}>{formatETB(detailExpense.amount)}</span>
              </div>
              <div className="pay-detail-row">
                <span className="pay-detail-lbl">Vendor / Recipient</span>
                <span className="pay-detail-val">{detailExpense.recipient || '—'}</span>
              </div>
              <div className="pay-detail-row">
                <span className="pay-detail-lbl">Status</span>
                <span className="pay-detail-val" style={{ textTransform: 'uppercase' }}>{detailExpense.status}</span>
              </div>
              {detailExpense.description && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed rgba(148, 163, 184, 0.25)', fontSize: 12.5 }}>
                  <span className="pay-detail-lbl" style={{ display: 'block', marginBottom: 4 }}>Description / Notes:</span>
                  <span style={{ color: 'var(--gym-text-main, #334155)' }}>{detailExpense.description}</span>
                </div>
              )}
            </div>

            <div className="renew-modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setDetailExpense(null)}>
                Close
              </button>
              {canApproveExpense && detailExpense.status === 'pending' && (
                <button
                  type="button"
                  className="renew-btn-primary"
                  onClick={() => {
                    const target = detailExpense;
                    setDetailExpense(null);
                    handleApproveExpense(target);
                  }}
                >
                  <Icons.Check size={14} />
                  <span>Approve & Mark Paid</span>
                </button>
              )}
              {canDeleteExpense && (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => {
                    const target = detailExpense;
                    setDetailExpense(null);
                    handleDeleteExpense(target);
                  }}
                >
                  <Icons.Trash size={14} />
                  <span>Delete Expense</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 2: BRANDED PRINTABLE RECEIPT ==================== */}
      {isReceiptModalOpen && selectedPayment && (
        <div className="modal-backdrop" onClick={() => setIsReceiptModalOpen(false)}>
          <div className="modal-card receipt-modal-card" onClick={(e) => e.stopPropagation()} style={{
            maxWidth: 520,
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: 16,
            padding: 24,
            boxShadow: '0 20px 50px rgba(0,0,0,0.18)',
            color: '#0f172a',
          }}>
            {/* Receipt Modal Controls (Hidden in print) */}
            <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <span className="badge" style={{ background: 'rgba(34, 197, 94, 0.12)', color: '#16a34a', border: '1px solid rgba(34, 197, 94, 0.3)', fontWeight: 700 }}>
                Verified Official Receipt
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setIsReceiptModalOpen(false)}
                style={{ padding: '4px 8px', fontSize: 13 }}
              >
                ✕
              </button>
            </div>

            {/* Printable Receipt Container */}
            <div id="printable-receipt" style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: 12,
              padding: 24,
              color: '#0f172a',
              boxShadow: '0 2px 8px rgba(0,0,0,0.03)',
            }}>
              {/* Header Branding */}
              <div style={{ textAlign: 'center', borderBottom: '1px solid #e2e8f0', paddingBottom: 16, marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>
                  <BrandLogo variant="sidebar" size={80} showSubtext={false} />
                </div>
                <h4 style={{ margin: 0, color: '#0f172a', fontSize: 18, fontWeight: 900, letterSpacing: '0.06em' }}>
                  TIGAT GYM
                </h4>
                <div style={{ fontSize: 11, color: '#E67C00', fontWeight: 800, letterSpacing: '0.12em', marginTop: 3 }}>
                  OFFICIAL PAYMENT RECEIPT
                </div>
                <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>
                  Tigat Gym • Addis Ababa, Ethiopia
                </div>
              </div>

              {/* Receipt Metadata */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 12, marginBottom: 16 }}>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>Receipt Number:</div>
                  <div style={{ fontWeight: 800, color: '#E67C00', fontFamily: 'monospace', fontSize: 13.5, marginTop: 1 }}>
                    {selectedPayment.receipt_number || selectedPayment.payment_number}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>Date & Time:</div>
                  <div style={{ fontWeight: 600, color: '#0f172a', marginTop: 1 }}>
                    {selectedPayment.paid_at ? new Date(selectedPayment.paid_at).toLocaleString() : new Date(selectedPayment.created_at).toLocaleString()}
                  </div>
                </div>
                <div>
                  <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>Billed To:</div>
                  <div style={{ fontWeight: 800, color: '#0f172a', fontSize: 13.5, marginTop: 1 }}>
                    {selectedPayment.member?.name || 'Member'}
                  </div>
                  <div style={{ fontSize: 11, color: '#E67C00', fontWeight: 700, fontFamily: 'monospace', marginTop: 1 }}>
                    Code: {selectedPayment.member?.member_code || '—'}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#64748b', fontSize: 11, fontWeight: 600 }}>Front Desk Officer:</div>
                  <div style={{ fontWeight: 600, color: '#334155', marginTop: 1 }}>
                    {selectedPayment.recorded_by?.name || user?.name || 'Reception Staff'}
                  </div>
                </div>
              </div>

              {/* Itemized Breakdown Table */}
              <div style={{ borderTop: '1px solid #e2e8f0', borderBottom: '1px solid #e2e8f0', padding: '12px 0', marginBottom: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', fontWeight: 800, textTransform: 'uppercase', marginBottom: 8 }}>
                  <span>Description</span>
                  <span>Amount (ETB)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5, fontWeight: 700, color: '#0f172a' }}>
                  <span>
                    {selectedPayment.payable?.plan_name ||
                     (selectedPayment.payment_type ? selectedPayment.payment_type.replace('_', ' ').toUpperCase() : 'MEMBERSHIP ACCESS')}
                  </span>
                  <span>{formatETB(selectedPayment.amount)}</span>
                </div>
                {selectedPayment.notes && (
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4, fontStyle: 'italic' }}>
                    "{selectedPayment.notes}"
                  </div>
                )}
              </div>

              {/* Grand Total */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 16,
                background: '#f8fafc',
                padding: '12px 14px',
                borderRadius: 8,
                border: '1px solid #e2e8f0',
              }}>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 800 }}>
                    Total Paid
                  </div>
                  <div style={{ fontSize: 12, color: '#E67C00', fontWeight: 700, textTransform: 'capitalize', marginTop: 2 }}>
                    Method: {selectedPayment.payment_method?.replace('_', ' ')}
                  </div>
                  {selectedPayment.transactions?.[0]?.gateway_reference && (
                    <div style={{ fontSize: 10, color: '#64748b', fontFamily: 'monospace', marginTop: 2 }}>
                      Txn Ref: {selectedPayment.transactions[0].gateway_reference}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: 24, fontWeight: 900, color: '#16a34a' }}>
                  {formatETB(selectedPayment.amount)}
                </div>
              </div>

              {/* QR Verification Matrix */}
              <div style={{ textAlign: 'center', borderTop: '1px dashed #e2e8f0', paddingTop: 16 }}>
                <div style={{
                  display: 'inline-block',
                  background: '#ffffff',
                  padding: 8,
                  borderRadius: 10,
                  marginBottom: 8,
                  border: '1.5px solid #fed7aa',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}>
                  <QRCodeDisplay
                    value={`TIGAT-VERIFIED-RECEIPT:${selectedPayment.receipt_number}:${selectedPayment.amount}ETB`}
                    size={80}
                  />
                </div>
                <div style={{ fontSize: 10, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 600 }}>
                  Security Token: {selectedPayment.payment_number}
                </div>
                <div style={{ fontSize: 12, color: '#E67C00', fontWeight: 700, marginTop: 4 }}>
                  Thank you for training with TIGAT GYM! 💪
                </div>
              </div>
            </div>

            {/* Document Delivery Status Banner in Receipt Modal */}
            {selectedPayment?.document_delivery && (
              <div style={{
                background: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                padding: '12px 14px',
                marginTop: 16,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 12,
              }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#E67C00', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                    Automated Document Delivery (Card & Receipt PDFs)
                  </div>
                  <div style={{ fontSize: 12, color: '#0f172a', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{
                      fontWeight: 700,
                      color: selectedPayment.document_delivery.status === 'sent' ? '#16a34a' :
                             selectedPayment.document_delivery.status === 'failed' ? '#ef4444' :
                             selectedPayment.document_delivery.status === 'skipped_no_email' ? '#64748b' : '#f59e0b',
                    }}>
                      ● {selectedPayment.document_delivery.status?.toUpperCase()}
                    </span>
                    {selectedPayment.document_delivery.recipient_email && (
                      <span style={{ color: '#475569' }}>
                        to <strong>{selectedPayment.document_delivery.recipient_email}</strong>
                      </span>
                    )}
                    {selectedPayment.document_delivery.sent_at && (
                      <span style={{ color: '#64748b', fontSize: 11 }}>
                        ({new Date(selectedPayment.document_delivery.sent_at).toLocaleString()})
                      </span>
                    )}
                  </div>
                  {selectedPayment.document_delivery.error_message && (
                    <div style={{ fontSize: 11, color: '#ef4444', marginTop: 2 }}>
                      {selectedPayment.document_delivery.error_message}
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDownloadCard(selectedPayment)}
                    style={{ fontSize: 12, padding: '5px 10px', color: '#E67C00', fontWeight: 600 }}
                  >
                    📇 Download Card PDF
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleDownloadReceipt(selectedPayment)}
                    style={{ fontSize: 12, padding: '5px 10px', fontWeight: 600 }}
                  >
                    📄 Download Receipt PDF
                  </button>
                  {isStaff && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => handleResendDocuments(selectedPayment)}
                      style={{ fontSize: 12, padding: '5px 10px', fontWeight: 600 }}
                    >
                      ✉️ Resend Documents
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Print, Email & Close Buttons */}
            <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsReceiptModalOpen(false)}
                >
                  Close
                </button>
                {canRefundPayments && String(selectedPayment?.status).toLowerCase() === 'completed' && (
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setIsReceiptModalOpen(false);
                      handleOpenRefund(selectedPayment);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontWeight: 700,
                      color: '#ef4444',
                      borderColor: 'rgba(239, 68, 68, 0.4)',
                      background: 'rgba(239, 68, 68, 0.08)',
                    }}
                    title="Issue Audited Refund for this Payment"
                  >
                    <span>↩️</span> Issue Refund
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleEmailReceipt}
                  disabled={isSendingReceiptEmail}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}
                >
                  <span>✉️</span> {isSendingReceiptEmail ? 'Sending...' : 'Email Receipt'}
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handlePrintReceipt}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}
                >
                  <span>🖨️</span> Print Official Receipt
                </button>
              </div>

              {receiptEmailStatus && (
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: receiptEmailStatus.success ? '#16a34a' : '#dc2626',
                    background: receiptEmailStatus.success ? '#f0fdf4' : '#fef2f2',
                    padding: '6px 12px',
                    borderRadius: 6,
                    border: `1px solid ${receiptEmailStatus.success ? '#bbf7d0' : '#fecaca'}`,
                    textAlign: 'right',
                  }}
                >
                  {receiptEmailStatus.message}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ==================== MODAL 3: REFUND CONFIRMATION ==================== */}
      {isRefundModalOpen && selectedPayment && (
        <div className="modal-backdrop" onClick={() => setIsRefundModalOpen(false)}>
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
                  <Icons.AlertCircle size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title" style={{ color: '#ef4444' }}>Issue Audited Refund</h3>
                  <div className="renew-header-sub">
                    Receipt <strong>{selectedPayment.receipt_number}</strong> • {formatETB(selectedPayment.amount)}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsRefundModalOpen(false)}
                aria-label="Close refund modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleRefundSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  <div style={{
                    background: 'rgba(239, 68, 68, 0.08)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: 10,
                    padding: '12px 14px',
                    fontSize: 12.5,
                    lineHeight: 1.5,
                  }}>
                    <div style={{ fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>Audited Reversal</div>
                    Issuing a refund reverses Receipt <strong>{selectedPayment.receipt_number}</strong> of <strong>{formatETB(selectedPayment.amount)}</strong> and writes an immutable entry to the owner audit trail.
                  </div>
                  <div>
                    <label className="form-label" style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                      Quick Reasons
                    </label>
                    <div className="modal-chip-row">
                      {['Duplicate payment', 'Membership cancelled', 'Plan downgrade', 'Billing adjustment'].map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          className={`modal-chip danger ${refundForm.reason === chip ? 'active' : ''}`}
                          onClick={() => setRefundForm({ reason: chip })}
                        >
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="modal-col">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: 6, fontSize: 12, fontWeight: 700 }}>
                      Mandatory Refund Reason <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <textarea
                      className="form-control"
                      rows={4}
                      style={{ minHeight: 110, resize: 'none' }}
                      placeholder="Explain why this refund is being granted (minimum 5 characters)..."
                      value={refundForm.reason}
                      onChange={(e) => {
                        setRefundForm({ reason: e.target.value });
                        if (formErrors.reason) setFormErrors((prev) => ({ ...prev, reason: null }));
                      }}
                      required
                      minLength={5}
                    />
                    <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 4 }}>
                      {refundForm.reason.trim().length < 5
                        ? 'Enter at least 5 characters or click a Quick Reason pill on the left to enable confirmation.'
                        : 'Ready to process audited refund.'}
                    </div>
                    {formErrors.reason && (
                      <div style={{ color: '#ef4444', fontSize: 12, marginTop: 4 }}>{formErrors.reason[0]}</div>
                    )}
                  </div>
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsRefundModalOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={isSubmitting || refundForm.reason.trim().length < 5}
                  style={{ fontWeight: 700 }}
                >
                  {isSubmitting ? 'Processing...' : 'Confirm Audited Refund'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== MODAL 4: RECORD EXPENSE ==================== */}
      {isRecordExpenseOpen && (
        <div className="modal-backdrop" onClick={() => setIsRecordExpenseOpen(false)}>
          <div className="modal-card modal-wide-lg" onClick={(e) => e.stopPropagation()}>
            <div className="renew-modal-header">
              <div className="renew-header-left">
                <div className="renew-header-icon">
                  <Icons.CreditCard size={18} />
                </div>
                <div>
                  <h3 className="renew-header-title">Record Gym Operating Expense</h3>
                  <div className="renew-header-sub">
                    {canApproveExpense
                      ? 'Log facility expenditures (rent, utilities, gear repairs) for net accounting'
                      : 'Submitted expenses will be queued as Pending until approved by the Gym Owner'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setIsRecordExpenseOpen(false)}
                aria-label="Close record expense modal"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleRecordExpenseSubmit}>
              <div className="modal-grid-2">
                <div className="modal-col">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                      Expense Title <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Monthly Backup Generator Fuel (Diesel)"
                      value={expenseForm.title}
                      onChange={(e) => setExpenseForm(prev => ({ ...prev, title: e.target.value }))}
                      required
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                        Category <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select
                        className="form-control"
                        value={expenseForm.category}
                        onChange={(e) => setExpenseForm(prev => ({ ...prev, category: e.target.value }))}
                        required
                      >
                        <option value="rent">Facility Rent</option>
                        <option value="utilities">Utilities (Water, Power, Net)</option>
                        <option value="equipment">Gym Equipment Purchase</option>
                        <option value="maintenance">Maintenance & Repairs</option>
                        <option value="salary">Staff Salaries / Coaching</option>
                        <option value="cleaning">Sanitation & Cleaning</option>
                        <option value="marketing">Marketing & Promotion</option>
                        <option value="supplies">Gym Supplies</option>
                        <option value="tax">Licensing & Taxes</option>
                        <option value="other">Other Overhead</option>
                      </select>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                        Amount (ETB) <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        className="form-control"
                        placeholder="Enter any amount > 0"
                        value={expenseForm.amount}
                        onChange={(e) => {
                          setExpenseForm(prev => ({ ...prev, amount: e.target.value }));
                          if (formErrors.amount) setFormErrors(prev => ({ ...prev, amount: null }));
                        }}
                        required
                      />
                      {formErrors.amount && (
                        <div style={{ color: '#ef4444', fontSize: 11.5, marginTop: 4 }}>{formErrors.amount[0]}</div>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                        Payment Method <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select
                        className="form-control"
                        value={expenseForm.payment_method}
                        onChange={(e) => setExpenseForm(prev => ({ ...prev, payment_method: e.target.value }))}
                        required
                      >
                        <option value="cash">Petty Cash</option>
                        <option value="bank_transfer">Bank Transfer (CBE/Telebirr)</option>
                        <option value="check">Check</option>
                        <option value="card">Debit Card</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                        Date of Expense <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="date"
                        className="form-control"
                        value={expenseForm.expense_date}
                        onChange={(e) => setExpenseForm(prev => ({ ...prev, expense_date: e.target.value }))}
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="modal-col">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                      Recipient / Vendor Name
                    </label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Utility & Electricity Authority, Vendor"
                      value={expenseForm.recipient}
                      onChange={(e) => setExpenseForm(prev => ({ ...prev, recipient: e.target.value }))}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" style={{ display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 700 }}>
                      Description / Notes
                    </label>
                    <textarea
                      className="form-control"
                      rows={3}
                      style={{ minHeight: 92, resize: 'none' }}
                      placeholder="Additional expense details..."
                      value={expenseForm.description}
                      onChange={(e) => setExpenseForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="renew-modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsRecordExpenseOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="renew-btn-primary"
                  disabled={isSubmitting || !expenseForm.title || !expenseForm.amount}
                >
                  {isSubmitting
                    ? 'Submitting...'
                    : (canApproveExpense ? 'Record & Approve Expense' : 'Submit for Owner Approval')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
