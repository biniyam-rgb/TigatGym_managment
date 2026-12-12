<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AttendanceRecord;
use App\Models\AuditLog;
use App\Models\ClassBooking;
use App\Models\Expense;
use App\Models\FitnessClass;
use App\Models\Payment;
use App\Models\Subscription;
use App\Models\User;
use App\Services\AppCache;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpFoundation\Response;

class ReceptionDashboardController extends Controller
{
    /**
     * Get aggregated operational data for the Reception Overview Dashboard.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        // Enforce role and permission access: Receptionists, Admins, and Owners with dashboard or notification access
        if (! $user->hasAnyRole('owner', 'admin', 'receptionist') || ! $user->hasAnyPermission('dashboard.view', 'notifications.view')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. You do not have permission to access this dashboard.',
            ], Response::HTTP_FORBIDDEN);
        }

        $now = Carbon::now();
        $today = Carbon::today();
        $startOfDay = $today->copy()->startOfDay();
        $endOfDay = $today->copy()->endOfDay();
        $nextSevenDays = Carbon::today()->addDays(7)->endOfDay();

        if ($request->boolean('refresh')) {
            AppCache::bumpDashboard();
        }

        // Cache operational stats for 30s (invalidated immediately on writes) so repeat dashboard loads are instantaneous
        $dashboardPayload = AppCache::remember(AppCache::SCOPE_DASHBOARD, 'reception_stats_'.$today->toDateString(), 30, function () use ($now, $today, $startOfDay, $endOfDay, $nextSevenDays) {
            // -------------------------------------------------------------------------
            // 1. Statistics Cards (Actual Database Counts with Index-Optimized Queries)
            // -------------------------------------------------------------------------

            // Card 1: Active Members (Total members with currently active subscriptions)
            $activeMembersCount = Subscription::where('status', 'active')
                ->where('end_date', '>=', $today->toDateString())
                ->distinct('member_id')
                ->count('member_id');

            // Fallback to active member users if subscriptions table has not yet been populated
            if ($activeMembersCount === 0) {
                $activeMembersCount = User::role('member')->where('status', 'active')->count();
            }

            // Card 2, Denied, Floor Occupancy: Combined single attendance aggregate
            $attendanceStats = AttendanceRecord::whereBetween('check_in_time', [$startOfDay, $endOfDay])
                ->selectRaw("
                    COUNT(CASE WHEN status = 'admitted' THEN 1 END) as today_check_ins,
                    COUNT(CASE WHEN status = 'denied' THEN 1 END) as denied_count,
                    COUNT(CASE WHEN status = 'admitted' AND check_out_time IS NULL THEN 1 END) as currently_inside
                ")
                ->first();

            $todayCheckInsCount = (int) ($attendanceStats->today_check_ins ?? 0);
            $deniedCount = (int) ($attendanceStats->denied_count ?? 0);
            $currentlyInside = (int) ($attendanceStats->currently_inside ?? 0);

            // Card 3: Expected Members Today (Derived from today's fitness class bookings + scheduled sessions)
            $todayClassBookings = ClassBooking::join('fitness_classes', 'fitness_classes.id', '=', 'class_bookings.fitness_class_id')
                ->whereBetween('fitness_classes.start_time', [$startOfDay, $endOfDay])
                ->where('class_bookings.status', 'reserved')
                ->count();

            // Total expected attendees: actual bookings plus historical daily baseline if available
            $expectedMembersCount = $todayClassBookings;
            if ($expectedMembersCount === 0) {
                // If no class reservations, check average daily check-ins over the past 7 days
                $weeklyAverage = (int) round(
                    AttendanceRecord::where('status', 'admitted')
                        ->whereBetween('check_in_time', [$today->copy()->subDays(7)->startOfDay(), $endOfDay])
                        ->count() / 7
                );
                $expectedMembersCount = max($weeklyAverage, $todayCheckInsCount);
            }

            // Card 4: Expiring Memberships (Expiring within the next 7 days)
            $expiringMembershipsCount = Subscription::where('status', 'active')
                ->whereBetween('end_date', [$today->toDateString(), $nextSevenDays->toDateString()])
                ->count();

            // Card 5: Revenue this month (Completed payments)
            $startOfMonth = $today->copy()->startOfMonth();
            $endOfMonth = $today->copy()->endOfMonth();
            $monthlyRevenue = (float) Payment::where('status', 'completed')
                ->whereBetween('paid_at', [$startOfMonth, $endOfMonth])
                ->sum('amount');

            // Member Sign-ups in past 30 days
            $thirtyDaysAgo = $today->copy()->subDays(30)->startOfDay();
            $signupsCount = User::role('member')
                ->where('created_at', '>=', $thirtyDaysAgo)
                ->count();

            // Suspended Members Count
            $suspendedMembersCount = User::role('member')
                ->where('status', 'suspended')
                ->count();

            // -------------------------------------------------------------------------
            // 2. Recent Check-ins (Latest 10 Attendance Records)
            // -------------------------------------------------------------------------
            $recentCheckIns = AttendanceRecord::with([
                'member:id,name,email,status',
                'member.memberProfile:id,user_id,member_code',
                'subscription:id,membership_plan_id,status,end_date',
                'subscription.plan:id,name',
            ])
                ->whereHas('member')
                ->latest('check_in_time')
                ->limit(10)
                ->get()
                ->map(function ($record) use ($today) {
                    $member = $record->member;
                    $profile = $member?->memberProfile;
                    $subscription = $record->subscription;

                    // Determine membership status display
                    $membershipStatus = 'Active';
                    if ($subscription) {
                        if ($subscription->status === 'expired' || ($subscription->end_date && $subscription->end_date < $today)) {
                            $membershipStatus = 'Expired';
                        } elseif ($subscription->end_date && Carbon::parse($subscription->end_date)->diffInDays($today) <= 7) {
                            $membershipStatus = 'Expiring Soon';
                        } else {
                            $membershipStatus = ucfirst($subscription->status);
                        }
                    } elseif ($member) {
                        $membershipStatus = ucfirst($member->status);
                    }

                    return [
                        'id' => $record->id,
                        'member_id' => $record->member_id,
                        'member_name' => $member?->name ?? 'Unknown Member',
                        'member_code' => $profile?->member_code ?? ('TG-'.(1000 + $record->member_id)),
                        'check_in_time' => $record->check_in_time ? $record->check_in_time->format('h:i A') : '—',
                        'check_in_datetime' => $record->check_in_time ? $record->check_in_time->toIso8601String() : null,
                        'method' => $record->method ?? 'qr_code',
                        'attendance_status' => $record->status,
                        'membership_status' => $membershipStatus,
                        'plan_name' => $subscription?->plan?->name ?? 'Standard Membership',
                        'duration_minutes' => $record->duration_minutes,
                    ];
                });

            // -------------------------------------------------------------------------
            // 3. Membership Alerts (Expiring Soon, Expired, Inactive)
            // -------------------------------------------------------------------------
            $expiringSoonSubscriptions = Subscription::with([
                'member:id,name,phone,email,status',
                'member.memberProfile:id,user_id,member_code',
                'plan:id,name',
            ])
                ->whereHas('member')
                ->where('status', 'active')
                ->whereBetween('end_date', [$today->toDateString(), $nextSevenDays->toDateString()])
                ->orderBy('end_date')
                ->limit(8)
                ->get()
                ->map(function ($sub) use ($today) {
                    $endDate = Carbon::parse($sub->end_date);
                    $daysRemaining = max(0, $today->diffInDays($endDate, false));

                    return [
                        'id' => $sub->id,
                        'member_id' => $sub->member_id,
                        'member_name' => $sub->member?->name ?? 'Member',
                        'member_code' => $sub->member?->memberProfile?->member_code ?? ('TG-'.(1000 + $sub->member_id)),
                        'phone' => $sub->member?->phone,
                        'email' => $sub->member?->email,
                        'plan_name' => $sub->plan?->name ?? 'Membership Plan',
                        'expiration_date' => $endDate->format('M d, Y'),
                        'days_remaining' => (int) $daysRemaining,
                        'type' => 'expiring_soon',
                        'status_label' => $daysRemaining === 0 ? 'Expires Today' : ($daysRemaining === 1 ? '1 day left' : "{$daysRemaining} days left"),
                        'severity' => $daysRemaining <= 2 ? 'high' : 'medium',
                    ];
                });

            $expiredSubscriptions = Subscription::with([
                'member:id,name,phone,status',
                'member.memberProfile:id,user_id,member_code',
                'plan:id,name',
            ])
                ->whereHas('member')
                ->where(function ($query) use ($today) {
                    $query->where('status', 'expired')
                        ->orWhere(function ($q) use ($today) {
                            $q->where('status', 'active')->where('end_date', '<', $today->toDateString());
                        });
                })
                ->orderByDesc('end_date')
                ->limit(6)
                ->get()
                ->map(function ($sub) {
                    $endDate = $sub->end_date ? Carbon::parse($sub->end_date) : null;

                    return [
                        'id' => $sub->id,
                        'member_id' => $sub->member_id,
                        'member_name' => $sub->member?->name ?? 'Member',
                        'member_code' => $sub->member?->memberProfile?->member_code ?? ('TG-'.(1000 + $sub->member_id)),
                        'plan_name' => $sub->plan?->name ?? 'Membership Plan',
                        'expiration_date' => $endDate ? $endDate->format('M d, Y') : 'Expired',
                        'days_remaining' => 0,
                        'type' => 'expired',
                        'status_label' => 'Expired',
                        'severity' => 'high',
                    ];
                });

            $inactiveMembers = User::role('member')
                ->where('status', 'inactive')
                ->with('memberProfile:id,user_id,member_code')
                ->limit(5)
                ->get()
                ->map(function ($member) {
                    return [
                        'id' => $member->id,
                        'member_id' => $member->id,
                        'member_name' => $member->name,
                        'member_code' => $member->memberProfile?->member_code ?? ('TG-'.(1000 + $member->id)),
                        'plan_name' => 'Account Inactive',
                        'expiration_date' => '—',
                        'days_remaining' => 0,
                        'type' => 'inactive',
                        'status_label' => 'Inactive Account',
                        'severity' => 'medium',
                    ];
                });

            $suspendedMembers = User::where('status', 'suspended')
                ->with(['memberProfile:id,user_id,member_code', 'suspender:id,name'])
                ->latest('updated_at')
                ->limit(10)
                ->get()
                ->map(function ($member) {
                    $suspendedDate = $member->suspended_at ? Carbon::parse($member->suspended_at) : ($member->updated_at ? Carbon::parse($member->updated_at) : null);

                    return [
                        'id' => 'susp_'.$member->id,
                        'member_id' => $member->id,
                        'member_name' => $member->name,
                        'member_code' => $member->memberProfile?->member_code ?? ('TG-'.(1000 + $member->id)),
                        'plan_name' => 'Account Suspended',
                        'expiration_date' => '—',
                        'days_remaining' => 0,
                        'type' => 'suspended',
                        'status_label' => 'Suspended',
                        'severity' => 'critical',
                        'reason' => (! empty($member->suspension_reason)) ? $member->suspension_reason : 'Administrative Suspension',
                        'suspended_at' => $suspendedDate ? $suspendedDate->format('M d, Y h:i A') : 'Recently',
                        'suspended_by' => $member->suspender?->name ?? 'Gym Administration',
                    ];
                });

            $membershipAlerts = $suspendedMembers->concat($expiringSoonSubscriptions)->concat($expiredSubscriptions)->concat($inactiveMembers)->values();

            // -------------------------------------------------------------------------
            // 4. Today's Front-Desk Activities (Chronological Real Feed)
            // -------------------------------------------------------------------------
            $activities = collect();

            // A. Today's check-ins
            AttendanceRecord::with('member:id,name')
                ->whereBetween('check_in_time', [$startOfDay, $endOfDay])
                ->latest('check_in_time')
                ->limit(6)
                ->get()
                ->each(function ($att) use (&$activities) {
                    $activities->push([
                        'id' => 'att_'.$att->id,
                        'category' => 'check_in',
                        'title' => 'Member Admitted',
                        'description' => ($att->member?->name ?? 'Member').' verified via '.($att->method === 'qr_code' ? 'QR Pass' : 'front desk'),
                        'status' => $att->status,
                        'timestamp' => $att->check_in_time?->toIso8601String(),
                        'time_formatted' => $att->check_in_time ? $att->check_in_time->format('h:i A') : '—',
                    ]);
                });

            // B. Recent registrations (past 48 hours)
            User::role('member')
                ->where('created_at', '>=', $today->copy()->subDays(2)->startOfDay())
                ->latest('created_at')
                ->limit(4)
                ->get()
                ->each(function ($mem) use (&$activities) {
                    $activities->push([
                        'id' => 'reg_'.$mem->id,
                        'category' => 'registration',
                        'title' => 'New Registration',
                        'description' => $mem->name.' registered at reception desk',
                        'status' => $mem->status,
                        'timestamp' => $mem->created_at?->toIso8601String(),
                        'time_formatted' => $mem->created_at ? $mem->created_at->format('h:i A') : '—',
                    ]);
                });

            // C. Recent payments
            Payment::with('member:id,name')
                ->whereBetween('paid_at', [$startOfDay, $endOfDay])
                ->latest('paid_at')
                ->limit(4)
                ->get()
                ->each(function ($pay) use (&$activities) {
                    $amountFormatted = number_format($pay->amount, 2).' ETB';
                    $activities->push([
                        'id' => 'pay_'.$pay->id,
                        'category' => 'payment',
                        'title' => 'Payment Received',
                        'description' => "{$amountFormatted} collected from ".($pay->member?->name ?? 'Member').' via '.ucfirst(str_replace('_', ' ', $pay->payment_method ?? 'cash')),
                        'status' => $pay->status,
                        'timestamp' => $pay->paid_at?->toIso8601String(),
                        'time_formatted' => $pay->paid_at ? $pay->paid_at->format('h:i A') : '—',
                    ]);
                });

            // Sort combined activities by timestamp descending
            $todayActivities = $activities->sortByDesc('timestamp')->values()->take(10);

            // -------------------------------------------------------------------------
            // 5. Today's Classes (Today's Scheduled Fitness Classes)
            // -------------------------------------------------------------------------
            $todayClasses = FitnessClass::with(['trainer:id,name'])
                ->withCount(['bookings as reserved_count' => fn ($q) => $q->where('status', 'reserved')])
                ->whereBetween('start_time', [$startOfDay, $endOfDay])
                ->orderBy('start_time')
                ->get()
                ->map(function ($class) {
                    $reservedCount = (int) $class->reserved_count;
                    $available = max(0, (int) $class->capacity - $reservedCount);

                    return [
                        'id' => $class->id,
                        'name' => $class->name,
                        'trainer_name' => $class->trainer?->name ?? 'Assigned Trainer',
                        'room' => $class->room ?? 'Main Studio',
                        'start_time' => $class->start_time ? $class->start_time->format('h:i A') : '—',
                        'end_time' => $class->end_time ? $class->end_time->format('h:i A') : '—',
                        'start_datetime' => $class->start_time?->toIso8601String(),
                        'capacity' => $class->capacity,
                        'booking_count' => $reservedCount,
                        'available_capacity' => $available,
                        'is_full' => $available === 0,
                        'status' => $class->status ?? 'scheduled',
                    ];
                });

            // -------------------------------------------------------------------------
            // 6. Notifications (Receptionist Alerts & Reminders)
            // -------------------------------------------------------------------------
            $notifications = collect();

            // A. Expiration alerts
            if ($expiringMembershipsCount > 0) {
                $notifications->push([
                    'id' => 'notif_expiring',
                    'type' => 'warning',
                    'title' => 'Membership Expiration Warning',
                    'message' => "{$expiringMembershipsCount} member memberships are expiring within the next 7 days.",
                    'action_label' => 'View Expiring',
                    'action_target' => 'memberships',
                    'created_at' => $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            // B. Uncollected/Pending Payments notice
            $pendingPaymentsCount = Payment::where('status', 'pending')
                ->where('created_at', '>=', $today->copy()->subDays(3)->startOfDay())
                ->count();
            if ($pendingPaymentsCount > 0) {
                $notifications->push([
                    'id' => 'notif_pending_payments',
                    'type' => 'warning',
                    'title' => 'Pending Invoices',
                    'message' => "There are {$pendingPaymentsCount} pending transactions awaiting payment verification.",
                    'action_label' => 'Open Ledger',
                    'action_target' => 'payments',
                    'created_at' => $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            // C. Denied check-ins today (Computed in Card 2 query above)
            if ($deniedCount > 0) {
                $notifications->push([
                    'id' => 'notif_denied',
                    'type' => 'error',
                    'title' => 'Turnstile Entry Denials',
                    'message' => "{$deniedCount} check-in attempts denied today due to inactive pass or anti-passback rule.",
                    'action_label' => 'Review Check-ins',
                    'action_target' => 'attendance',
                    'created_at' => $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            // D. High floor occupancy warning if capacity > 80% (Computed in Card 2 query above)
            $capacityLimit = 100;

            if ($currentlyInside >= ($capacityLimit * 0.8)) {
                $notifications->push([
                    'id' => 'notif_capacity',
                    'type' => 'warning',
                    'title' => 'High Floor Occupancy',
                    'message' => "Gym floor is at {$currentlyInside}/{$capacityLimit} capacity.",
                    'action_label' => 'View Floor',
                    'action_target' => 'attendance',
                    'created_at' => $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            // E. Suspended members notification
            if ($suspendedMembersCount > 0) {
                $notifications->push([
                    'id' => 'notif_suspended_members',
                    'type' => 'error',
                    'title' => 'Suspended Member Accounts',
                    'message' => "{$suspendedMembersCount} member(s) are suspended by management. Check alerts tab for details and reasons.",
                    'action_label' => 'View Suspended',
                    'action_target' => 'notifications',
                    'created_at' => $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            // F. Deleted members notice today
            $deletedTodayLogs = AuditLog::with('user:id,name')
                ->where('action', 'member.deleted')
                ->whereBetween('created_at', [$startOfDay, $endOfDay])
                ->latest('id')
                ->limit(5)
                ->get();

            if ($deletedTodayLogs->isNotEmpty()) {
                $deletedCount = $deletedTodayLogs->count();
                $lastLog = $deletedTodayLogs->first();
                $notifications->push([
                    'id' => 'notif_member_deleted_'.$lastLog->id,
                    'type' => 'warning',
                    'title' => 'Member Record Removed',
                    'message' => "{$deletedCount} member record(s) removed today by management ({$lastLog->notes}).",
                    'action_label' => 'View Directory',
                    'action_target' => 'members',
                    'created_at' => $lastLog->created_at?->toIso8601String() ?? $now->toIso8601String(),
                    'read' => false,
                ]);
            }

            $retention = self::buildRetentionInsights($today, $expiringSoonSubscriptions, $expiringMembershipsCount);

            return [
                'stats' => [
                    'active_members' => $activeMembersCount,
                    'today_check_ins' => $todayCheckInsCount,
                    'expected_members' => $expectedMembersCount,
                    'expiring_memberships' => $expiringMembershipsCount,
                    'suspended_members' => $suspendedMembersCount,
                    'revenue_this_month' => $monthlyRevenue,
                    'signups_last_30_days' => $signupsCount,
                    'currently_inside' => $currentlyInside,
                    'capacity_limit' => $capacityLimit,
                ],
                'recent_check_ins' => $recentCheckIns->values()->all(),
                'membership_alerts' => $membershipAlerts->values()->all(),
                'retention' => $retention,
                'today_activities' => $todayActivities->values()->all(),
                'today_classes' => $todayClasses->values()->all(),
                'notifications' => $notifications->values()->all(),
            ];
        });

        // Attach live user information to cached metrics
        $dashboardPayload['receptionist'] = [
            'name' => $user->name,
            'role' => $user->roles->first()?->display_name ?? 'Staff',
            'current_date' => $now->format('l, F j, Y'),
        ];

        // -------------------------------------------------------------------------
        // Role-Based Activity Notifications
        // 1. All activity occurred by Receptionist are notified to Admin (and Owner)
        // 2. All activity that takes place in Admin are notified to Owner
        // -------------------------------------------------------------------------
        $isOwner = $user->hasRole('owner');
        $isAdmin = $user->hasRole('admin');
        $isReceptionist = $user->hasRole('receptionist');
        $roleKey = $isOwner ? 'owner' : ($isAdmin ? 'admin' : 'receptionist');

        $activityNotifications = AppCache::remember(
            AppCache::SCOPE_DASHBOARD,
            "reception_act_notifs_{$roleKey}_".$today->toDateString(),
            30,
            function () use ($isOwner, $isAdmin, $isReceptionist, $user) {
            $notifications = collect();

            $relevantLogs = AuditLog::with(['user:id,name', 'user.roles:id,name'])
                ->where('action', 'not like', 'auth.%')
                ->latest('id')
                ->limit(40)
                ->get();

            foreach ($relevantLogs as $log) {
                $role = $log->user?->roles->first()?->name ?? 'Staff';
                $isClassAction = str_starts_with($log->action, 'class.');
                $isAdminRole = in_array($role, ['admin', 'owner'], true);
                $isRecRole = ($role === 'receptionist');

                if ($isClassAction) {
                    $notifications->push([
                        'id' => 'act_cls_'.$log->id,
                        'type' => 'class_activity',
                        'badge' => 'Class Booking',
                        'title' => self::formatActivityTitle($log->action, $log->user?->name, $role),
                        'message' => $log->notes ?: 'Class booking updated',
                        'actor_name' => $log->user?->name ?? 'Staff',
                        'actor_role' => ucfirst($role),
                        'action' => $log->action,
                        'time' => $log->created_at?->diffForHumans() ?? 'Recent',
                        'timestamp' => $log->created_at?->toIso8601String(),
                        'view' => 'classes',
                    ]);
                    continue;
                }

                if ($isReceptionist && $isAdminRole) {
                    $notifications->push([
                        'id' => 'act_mgr_'.$log->id,
                        'type' => 'admin_activity',
                        'badge' => 'Management Update',
                        'title' => self::formatActivityTitle($log->action, $log->user?->name, 'admin'),
                        'message' => $log->notes ?: "Performed {$log->action}",
                        'actor_name' => $log->user?->name ?? 'Management',
                        'actor_role' => 'Admin',
                        'action' => $log->action,
                        'time' => $log->created_at?->diffForHumans() ?? 'Recent',
                        'timestamp' => $log->created_at?->toIso8601String(),
                        'view' => self::resolveActivityView($log->action),
                    ]);
                } elseif (($isAdmin || $isOwner) && $isRecRole) {
                    $notifications->push([
                        'id' => 'act_rec_'.$log->id,
                        'type' => 'reception_activity',
                        'badge' => 'Reception Activity',
                        'title' => self::formatActivityTitle($log->action, $log->user?->name, 'receptionist'),
                        'message' => $log->notes ?: "Performed {$log->action}",
                        'actor_name' => $log->user?->name ?? 'Receptionist',
                        'actor_role' => 'Receptionist',
                        'action' => $log->action,
                        'time' => $log->created_at?->diffForHumans() ?? 'Recent',
                        'timestamp' => $log->created_at?->toIso8601String(),
                        'view' => self::resolveActivityView($log->action),
                    ]);
                } elseif ($isOwner && $isAdminRole && (int) $log->user_id !== (int) $user->id) {
                    $notifications->push([
                        'id' => 'act_adm_'.$log->id,
                        'type' => 'admin_activity',
                        'badge' => $log->action === 'expense.recorded' ? 'Approval Required' : 'Admin Activity',
                        'title' => self::formatActivityTitle($log->action, $log->user?->name, 'admin'),
                        'message' => $log->notes ?: "Performed {$log->action}",
                        'actor_name' => $log->user?->name ?? 'Admin',
                        'actor_role' => 'Admin',
                        'action' => $log->action,
                        'time' => $log->created_at?->diffForHumans() ?? 'Recent',
                        'timestamp' => $log->created_at?->toIso8601String(),
                        'view' => self::resolveActivityView($log->action),
                    ]);
                }
            }

            return $notifications->sortByDesc('timestamp')->values()->all();
        });

        $dashboardPayload['activity_notifications'] = $activityNotifications;

        // Consolidated Owner/Admin overview block (eliminates multiple concurrent HTTP roundtrips on dashboard load)
        if ($isOwner || $isAdmin) {
            $dashboardPayload['owner_overview'] = AppCache::remember(
                AppCache::SCOPE_DASHBOARD,
                'owner_overview_'.$today->toDateString(),
                30,
                function () use ($today) {
                    $trainers = TrainerController::buildTrainerListData();
                    $activeSubscriptions = Subscription::where('status', 'active')
                        ->where('end_date', '>=', $today->toDateString())
                        ->count();
                    $monthExpenses = (float) Expense::whereIn('status', ['approved', 'paid'])
                        ->where('expense_date', '>=', $today->copy()->startOfMonth()->toDateString())
                        ->sum('amount');
                    $pendingExpensesQuery = Expense::where('status', 'pending');
                    $pendingExpensesCount = (clone $pendingExpensesQuery)->count();
                    $pendingExpensesAmount = (float) $pendingExpensesQuery->sum('amount');

                    return [
                        'stats' => [
                            'active_subscriptions' => $activeSubscriptions,
                            'month_expenses' => $monthExpenses,
                            'pending_expenses_count' => $pendingExpensesCount,
                            'pending_expenses_amount' => $pendingExpensesAmount,
                            'total_trainers' => $trainers->count(),
                        ],
                        'trainers' => $trainers->values()->all(),
                        'monthly_summary' => PaymentController::buildMonthlySummaryData(),
                    ];
                }
            );
        }

        if (Cache::add('absence_reminders_auto_sent_'.$today->toDateString(), true, $today->copy()->endOfDay())) {
            dispatch(function () {
                \App\Services\GymMailService::dispatchAbsentMemberReminders(7, 7);
            })->afterResponse();
        }

        return response()->json([
            'status' => 'success',
            'data' => $dashboardPayload,
        ]);
    }

    /**
     * Identify active members with attendance drops or inactivity streaks alongside expiring passes.
     */
    protected static function buildRetentionInsights(Carbon $today, Collection $expiringSoonSubscriptions, int $expiringCount): array
    {
        $activeSubMemberIds = Subscription::where('status', 'active')
            ->where('end_date', '>=', $today->toDateString())
            ->pluck('member_id')
            ->unique()
            ->values();

        if ($activeSubMemberIds->isEmpty()) {
            $activeSubMemberIds = User::role('member')
                ->where('status', 'active')
                ->pluck('id');
        }

        if ($activeSubMemberIds->isEmpty()) {
            return [
                'expiring_count' => $expiringCount,
                'attendance_drop_count' => 0,
                'at_risk_total' => $expiringCount,
                'expiring_members' => $expiringSoonSubscriptions->values()->all(),
                'attendance_drops' => [],
            ];
        }

        $recentStart = $today->copy()->subDays(13)->startOfDay();
        $priorStart = $today->copy()->subDays(27)->startOfDay();
        $absentCutoff = $today->copy()->subDays(7)->startOfDay();

        $attendanceAggregates = AttendanceRecord::query()
            ->whereIn('member_id', $activeSubMemberIds)
            ->where('status', 'admitted')
            ->groupBy('member_id')
            ->selectRaw('
                member_id,
                SUM(CASE WHEN check_in_time >= ? THEN 1 ELSE 0 END) as recent_14_visits,
                SUM(CASE WHEN check_in_time >= ? AND check_in_time < ? THEN 1 ELSE 0 END) as prior_14_visits,
                MAX(check_in_time) as last_visit_at
            ', [$recentStart, $priorStart, $recentStart])
            ->get()
            ->keyBy('member_id');

        $candidateUsers = User::whereIn('id', $activeSubMemberIds)
            ->where('status', 'active')
            ->with([
                'memberProfile:id,user_id,member_code,joined_at',
                'subscriptions' => function ($q) use ($today) {
                    $q->where('status', 'active')
                        ->where('end_date', '>=', $today->toDateString())
                        ->with('plan:id,name')
                        ->latest('end_date');
                },
            ])
            ->get(['id', 'name', 'phone', 'email', 'status', 'created_at']);

        $attendanceDrops = collect();

        foreach ($candidateUsers as $memberUser) {
            $agg = $attendanceAggregates->get($memberUser->id);
            $recent14 = (int) ($agg->recent_14_visits ?? 0);
            $prior14 = (int) ($agg->prior_14_visits ?? 0);
            $lastVisitAt = ($agg && $agg->last_visit_at) ? Carbon::parse($agg->last_visit_at) : null;
            $daysInactive = $lastVisitAt ? max(0, (int) $lastVisitAt->copy()->startOfDay()->diffInDays($today)) : null;

            $joinedAt = $memberUser->memberProfile?->joined_at
                ? Carbon::parse($memberUser->memberProfile->joined_at)
                : Carbon::parse($memberUser->created_at);

            $isVisitDrop = $prior14 >= 2 && $recent14 <= (int) floor($prior14 / 2);
            $isAbsentStreak = ($lastVisitAt && $lastVisitAt->lt($absentCutoff))
                || (! $lastVisitAt && $joinedAt && $joinedAt->lt($absentCutoff));

            if (! $isVisitDrop && ! $isAbsentStreak) {
                continue;
            }

            $planName = $memberUser->subscriptions->first()?->plan?->name ?? 'Active Membership';
            $memberCode = $memberUser->memberProfile?->member_code ?? ('TG-'.(1000 + $memberUser->id));

            if ($isVisitDrop) {
                $riskType = 'attendance_drop';
                if ($recent14 === 0) {
                    $riskLabel = "0 visits in last 14 days (had {$prior14} before)";
                } else {
                    $recentVisitWord = $recent14 === 1 ? 'visit' : 'visits';
                    $riskLabel = "Only {$recent14} {$recentVisitWord} in last 14 days (had {$prior14} before)";
                }
                $severity = ($recent14 === 0 || ($daysInactive !== null && $daysInactive >= 10)) ? 'high' : 'medium';
                $sortWeight = 1000 + ($prior14 - $recent14) * 20 + ($daysInactive ?? 15);
            } else {
                $riskType = 'inactive_streak';
                if ($daysInactive !== null) {
                    $dayWord = $daysInactive === 1 ? 'day' : 'days';
                    $riskLabel = "Absent for {$daysInactive} {$dayWord}";
                } else {
                    $riskLabel = 'Has not visited yet';
                }
                $severity = ($daysInactive === null || $daysInactive >= 14) ? 'high' : 'medium';
                $sortWeight = $daysInactive !== null ? (500 + $daysInactive) : 700;
            }

            $attendanceDrops->push([
                'id' => 'drop_'.$memberUser->id,
                'member_id' => $memberUser->id,
                'member_name' => $memberUser->name,
                'member_code' => $memberCode,
                'phone' => $memberUser->phone,
                'email' => $memberUser->email,
                'plan_name' => $planName,
                'last_visit_label' => $lastVisitAt
                    ? ($daysInactive === 0 ? 'Today' : ($daysInactive === 1 ? '1 day ago' : "{$daysInactive} days ago"))
                    : 'Never visited',
                'days_inactive' => $daysInactive,
                'prior_visits' => $prior14,
                'recent_visits' => $recent14,
                'risk_type' => $riskType,
                'risk_label' => $riskLabel,
                'severity' => $severity,
                '_sort_weight' => $sortWeight,
            ]);
        }

        $sortedDrops = $attendanceDrops
            ->sortByDesc('_sort_weight')
            ->map(function ($row) {
                unset($row['_sort_weight']);
                return $row;
            })
            ->values();

        $uniqueAtRiskMemberIds = $expiringSoonSubscriptions
            ->pluck('member_id')
            ->merge($sortedDrops->pluck('member_id'))
            ->unique()
            ->count();

        return [
            'expiring_count' => $expiringCount,
            'attendance_drop_count' => $sortedDrops->count(),
            'at_risk_total' => max($expiringCount, $uniqueAtRiskMemberIds),
            'expiring_members' => $expiringSoonSubscriptions->values()->all(),
            'attendance_drops' => $sortedDrops->take(8)->values()->all(),
        ];
    }

    /**
     * Build clear, informative activity notification titles.
     */
    protected static function formatActivityTitle(string $action, ?string $actorName, string $role): string
    {
        $actor = $actorName ?: ucfirst($role);

        return match ($action) {
            'attendance.check_in' => "{$actor} admitted member to gym floor",
            'attendance.denied' => "{$actor} denied entry at front turnstile",
            'attendance.anti_passback_alert' => "{$actor} flagged anti-passback violation",
            'attendance.check_out' => "{$actor} checked out member",
            'attendance.auto_checkout' => "Front desk auto-checked out overstay member",
            'member.created' => "{$actor} registered a new gym member",
            'member.updated' => "{$actor} modified member profile",
            'member.deleted' => "{$actor} deleted member record",
            'member.suspended' => "{$actor} suspended member access",
            'member.unsuspended' => "{$actor} restored member access",
            'payment.recorded', 'payment.created' => "{$actor} recorded desk payment",
            'payment.refund' => "{$actor} processed payment refund",
            'subscription.created' => "{$actor} created membership subscription",
            'subscription.renewed' => "{$actor} renewed membership subscription",
            'subscription.frozen' => "{$actor} froze membership pass",
            'subscription.unfrozen' => "{$actor} unfroze membership pass",
            'subscription.cancelled' => "{$actor} cancelled membership subscription",
            'user.created' => "{$actor} created staff user account",
            'user.updated' => "{$actor} updated staff user account",
            'user.deleted' => "{$actor} removed staff user account",
            'membership_plan.created' => "{$actor} created membership package",
            'membership_plan.updated' => "{$actor} modified membership package",
            'expense.recorded' => "{$actor} recorded operating expense",
            'expense.approved' => "{$actor} approved operating expense",
            'class.booked' => "{$actor} booked a spot in fitness class",
            'class.booking_removed' => "{$actor} removed reservation from class",
            'class.booking_cancelled' => "{$actor} cancelled class spot",
            'class.scheduled' => "{$actor} scheduled a new fitness class",
            'class.cancelled' => "{$actor} cancelled a fitness class",
            default => "{$actor} performed {$action}",
        };
    }

    /**
     * Map audit actions to frontend navigation views.
     */
    protected static function resolveActivityView(string $action): string
    {
        if (str_starts_with($action, 'class.')) return 'classes';
        if (str_starts_with($action, 'attendance')) return 'attendance';
        if (str_starts_with($action, 'payment')) return 'payments';
        if (str_starts_with($action, 'subscription') || str_starts_with($action, 'membership_plan')) return 'memberships';
        if (str_starts_with($action, 'member')) return 'members';
        if (str_starts_with($action, 'expense')) return 'expenses';
        if (str_starts_with($action, 'user') || str_starts_with($action, 'role')) return 'users';
        return 'notifications';
    }
}
