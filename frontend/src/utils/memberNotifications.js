import apiClient from '../services/api';

const NON_DATE_LABELS = new Set([
  'today',
  'yesterday',
  'active',
  'recent',
  'urgent',
  'attention needed',
]);

export function getNotifDismissStorageKey(userId) {
  return userId ? `tigat_dismissed_notifs_${userId}` : 'tigat_dismissed_notifs';
}

export function readDismissedNotifIds(userId) {
  const key = getNotifDismissStorageKey(userId);
  try {
    const raw = localStorage.getItem(key);
    const list = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(list) ? list : []);
  } catch {
    return new Set();
  }
}

export function persistDismissedNotifIds(userId, idsIterable) {
  const key = getNotifDismissStorageKey(userId);
  const next = Array.from(new Set(idsIterable));
  try {
    localStorage.setItem(key, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent('gymcore:notifications-updated'));
  } catch {
    // ignore storage errors
  }
  return new Set(next);
}

/**
 * Formats ISO dates/timestamps like "2026-12-02T00:00:00.000000Z" into readable labels.
 */
export function formatNotificationDate(value) {
  if (!value) return 'Recent';
  const str = String(value).trim();
  if (!str) return 'Recent';
  if (NON_DATE_LABELS.has(str.toLowerCase())) return str;

  // Date-only or midnight UTC ISO timestamp -> render calendar date without TZ shift
  const dateOnlyMatch = str.match(/^(\d{4})-(\d{2})-(\d{2})(?:T00:00:00(?:\.0+)?Z)?$/);
  if (dateOnlyMatch) {
    const y = Number(dateOnlyMatch[1]);
    const m = Number(dateOnlyMatch[2]) - 1;
    const d = Number(dateOnlyMatch[3]);
    const localDate = new Date(y, m, d);
    if (!Number.isNaN(localDate.getTime())) {
      return localDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    }
  }

  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return str;

  const hasTime = /\d{2}:\d{2}/.test(str);
  if (hasTime) {
    return parsed.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function settledArray(result) {
  if (result?.status !== 'fulfilled') return [];
  const data = result.value?.data;
  return Array.isArray(data) ? data : [];
}

function formatPaymentReason(payment) {
  const type = String(payment?.payment_type || '').toLowerCase();
  if (type === 'membership' || type === 'subscription') {
    return payment?.payable?.plan_name ? `${payment.payable.plan_name} Membership` : 'Membership Plan';
  }
  if (type === 'trainer' || type === 'personal_training' || type === 'pt_session') {
    return 'Personal Trainer Package';
  }
  if (type === 'class' || type === 'fitness_class') {
    return 'Group Fitness Class';
  }
  if (type === 'registration') {
    return 'Gym Registration';
  }
  return payment?.payable?.plan_name || payment?.notes || 'Gym Payment';
}

/**
 * Loads personalized, live notifications for an authenticated member across
 * workouts, membership status, booked group classes, and recent payments.
 */
export async function fetchMemberNotifications(user) {
  const [assignRes, subsRes, classesRes, paymentsRes, sessionsRes] = await Promise.allSettled([
    apiClient.getWorkoutAssignments(),
    apiClient.getSubscriptions({ per_page: 20 }),
    apiClient.getFitnessClasses(),
    apiClient.getPayments({ per_page: 10 }),
    apiClient.getTrainingSessions(),
  ]);

  const notifications = [];

  // 1. Account & Membership Alerts ('membership')
  if (user?.status === 'suspended') {
    notifications.push({
      id: `mem_hold_${user.id}`,
      title: 'Account Notice',
      message: user.suspension_reason
        ? `Your account currently has a notice: "${user.suspension_reason}". Please contact front desk for assistance.`
        : 'Your account currently has a temporary notice. Please speak with front desk staff.',
      type: 'membership',
      severity: 'danger',
      headerType: 'danger',
      badge: 'Account Notice',
      date: 'Attention Needed',
      actionText: 'My Membership',
      actionView: 'memberships',
    });
  }

  const subscriptions = settledArray(subsRes);
  const activeSub = subscriptions.find(
    (s) => s.status === 'active' || s.status === 'expiring_soon' || s.is_active
  );
  const frozenSub = subscriptions.find((s) => s.status === 'frozen' || s.is_frozen);
  const expiredSub = subscriptions.find((s) => s.status === 'expired' || s.is_expired);

  if (activeSub) {
    const daysLeft = activeSub.days_remaining;
    const isUrgent = daysLeft !== null && daysLeft !== undefined && Number(daysLeft) <= 14;
    notifications.push({
      id: `mem_sub_${activeSub.id}_${isUrgent ? 'soon' : 'active'}`,
      title: isUrgent
        ? `Membership Expiring in ${daysLeft} Day${Number(daysLeft) === 1 ? '' : 's'}`
        : `Active Membership: ${activeSub.plan?.name || 'Gym Plan'}`,
      message: isUrgent
        ? `Your ${activeSub.plan?.name || 'gym membership'} ends on ${formatNotificationDate(activeSub.end_date)}. Renew ahead of time to keep uninterrupted gym access.`
        : `Your pass is active through ${formatNotificationDate(activeSub.end_date)}${daysLeft != null ? ` (${daysLeft} days remaining)` : ''}.`,
      type: 'membership',
      severity: isUrgent ? 'warning' : 'membership',
      headerType: isUrgent ? 'warning' : 'info',
      badge: isUrgent ? 'Renewal Reminder' : 'Active Plan',
      date: formatNotificationDate(activeSub.end_date),
      actionText: isUrgent ? 'Renew Membership' : 'My Membership',
      actionView: 'memberships',
    });
  } else if (frozenSub) {
    notifications.push({
      id: `mem_sub_frozen_${frozenSub.id}`,
      title: `Membership Paused: ${frozenSub.plan?.name || 'Gym Plan'}`,
      message: frozenSub.frozen_until
        ? `Your membership is temporarily frozen until ${formatNotificationDate(frozenSub.frozen_until)}.`
        : 'Your membership pass is currently frozen.',
      type: 'membership',
      severity: 'warning',
      headerType: 'warning',
      badge: 'Frozen Pass',
      date: formatNotificationDate(frozenSub.frozen_until || frozenSub.updated_at),
      actionText: 'My Membership',
      actionView: 'memberships',
    });
  } else if (expiredSub) {
    notifications.push({
      id: `mem_sub_exp_${expiredSub.id}`,
      title: `Membership Expired: ${expiredSub.plan?.name || 'Gym Plan'}`,
      message: `Your membership ended on ${formatNotificationDate(expiredSub.end_date)}. Open My Membership to review renewal options.`,
      type: 'membership',
      severity: 'danger',
      headerType: 'danger',
      badge: 'Expired Pass',
      date: formatNotificationDate(expiredSub.end_date),
      actionText: 'My Membership',
      actionView: 'memberships',
    });
  }

  // 2. Workout Plans & 1-on-1 Coaching Sessions ('workout')
  const assignments = settledArray(assignRes).filter(
    (a) => !a.member_id || !user?.id || String(a.member_id) === String(user.id)
  );
  assignments.forEach((a) => {
    const isCompleted = a.status === 'completed';
    notifications.push({
      id: `wo_assign_${a.id}`,
      title: isCompleted ? 'Completed Workout Program' : 'New Workout Program Assigned',
      message: `Coach ${a.trainer?.name || 'Head Coach'} assigned "${a.plan?.title || 'Workout Program'}" to your training portal.${a.custom_notes ? ` Coach Notes: "${a.custom_notes}"` : ''}`,
      type: 'workout',
      headerType: 'primary',
      badge: isCompleted ? 'Completed Plan' : 'Workout Plan',
      date: formatNotificationDate(a.start_date || a.created_at || 'Active'),
      actionText: 'Open Workout Plans',
      actionView: 'workouts',
    });
  });

  const ptSessions = settledArray(sessionsRes)
    .filter((s) => s.status === 'scheduled' || s.status === 'confirmed')
    .slice(0, 3);
  ptSessions.forEach((s) => {
    notifications.push({
      id: `mem_pt_${s.id}`,
      title: `Coaching Session: ${s.focus_area || 'Personal Training'}`,
      message: `Scheduled 1-on-1 training with Coach ${s.trainer?.name || 'Assigned Coach'}${s.scheduled_start ? ` on ${formatNotificationDate(s.scheduled_start)}` : ''}.`,
      type: 'workout',
      headerType: 'primary',
      badge: 'PT Session',
      date: formatNotificationDate(s.scheduled_start),
      actionText: 'View Overview',
      actionView: 'dashboard',
    });
  });

  // 3. Booked Group Classes ('classes')
  const bookedClasses = settledArray(classesRes)
    .filter(
      (c) =>
        c.is_booked_by_current_user &&
        c.status !== 'cancelled' &&
        c.status !== 'completed'
    )
    .slice(0, 4);
  bookedClasses.forEach((c) => {
    const isPending = c.my_booking_status === 'pending';
    notifications.push({
      id: `mem_class_${c.id}_${c.my_booking_status || 'reserved'}`,
      title: isPending ? `Class Cancellation Pending: ${c.name}` : `Upcoming Class: ${c.name}`,
      message: `${c.trainer?.name ? `Led by Coach ${c.trainer.name}` : 'Group Fitness Class'}${c.room ? ` in ${c.room}` : ''}${c.start_time ? ` • ${formatNotificationDate(c.start_time)}` : ''}.`,
      type: 'classes',
      headerType: isPending ? 'warning' : 'info',
      badge: isPending ? 'Pending Request' : 'Booked Class',
      date: formatNotificationDate(c.start_time),
      actionText: 'Group Classes',
      actionView: 'classes',
    });
  });

  // 4. Recent Payments & Receipts ('payments')
  const recentPayments = settledArray(paymentsRes).slice(0, 3);
  recentPayments.forEach((p) => {
    const status = String(p.status || 'completed').toLowerCase();
    const reason = formatPaymentReason(p);
    const amountText = `${Number(p.amount || 0).toLocaleString()} ${p.currency || 'ETB'}`;
    const methodText = p.payment_method ? p.payment_method.replace(/_/g, ' ') : 'payment';

    notifications.push({
      id: `mem_pay_${p.id}_${status}`,
      title:
        status === 'pending'
          ? 'Payment Pending Confirmation'
          : status === 'refunded'
            ? 'Payment Refunded'
            : `Payment Receipt Confirmed`,
      message: `${amountText} for ${reason} (${methodText})${p.receipt_number ? ` — Receipt #${p.receipt_number}` : ''}.`,
      type: 'payments',
      severity: status === 'pending' ? 'warning' : 'payments',
      headerType: status === 'pending' ? 'warning' : 'info',
      badge: status === 'pending' ? 'Pending Payment' : status === 'refunded' ? 'Refunded' : 'Receipt Ready',
      date: formatNotificationDate(p.paid_at || p.created_at),
      actionText: 'Payments & QR Card',
      actionView: 'payments',
    });
  });

  if (notifications.length === 0) {
    notifications.push({
      id: 'mem_welcome',
      title: 'Welcome to TigatGym Member Updates',
      message: 'Your assigned workout plans, membership reminders, group class bookings, and payment receipts will appear here.',
      type: 'workout',
      headerType: 'info',
      badge: 'Member Portal',
      date: 'Today',
      actionText: 'Open Workout Plans',
      actionView: 'workouts',
    });
  }

  return notifications;
}
