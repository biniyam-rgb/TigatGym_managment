<?php

namespace App\Support;

use App\Models\User;

class PermissionCatalog
{
    /**
     * Canonical list of all granular system permissions organized by functional module.
     *
     * @return list<array<string, mixed>>
     */
    public static function catalog(): array
    {
        return [
            // 1. Overview & Alerts
            [
                'key' => 'dashboard.view',
                'label' => 'View Overview Dashboard',
                'description' => 'Access the main operational dashboard and metrics.',
                'group' => 'Overview & Alerts',
                'default_roles' => ['owner', 'admin', 'receptionist', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'notifications.view',
                'label' => 'View Notifications & Alerts',
                'description' => 'Read turnstile alerts, expiring pass notices, and activity updates.',
                'group' => 'Overview & Alerts',
                'default_roles' => ['owner', 'admin', 'receptionist', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],

            // 2. Members & Attendance
            [
                'key' => 'members.view',
                'label' => 'View Member Directory',
                'description' => 'Browse member profiles, passes, and engagement history.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin', 'receptionist', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'members.create',
                'label' => 'Register New Members',
                'description' => 'Onboard new gym members and issue digital QR passes.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'members.edit',
                'label' => 'Edit Profiles & Assign Coaches',
                'description' => 'Update member contact info, regenerate QR tokens, and link personal trainers.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'members.manage_status',
                'label' => 'Suspend, Reactivate & Delete Members',
                'description' => 'Suspend/reactivate member accounts or remove member records.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => true,
            ],
            [
                'key' => 'attendance.manage',
                'label' => 'Attendance Scanner & Check-In / Out',
                'description' => 'Scan QR passes and admit or check out members at the desk.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'attendance.correct',
                'label' => 'Correct Attendance Logs',
                'description' => 'Modify historical turnstile entry status with audit logging.',
                'group' => 'Members & Attendance',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => true,
            ],

            // 3. Memberships & Payments
            [
                'key' => 'memberships.view',
                'label' => 'View Memberships & Plans',
                'description' => 'Inspect active, frozen, and expired gym subscriptions.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'memberships.manage',
                'label' => 'Assign, Renew & Freeze Passes',
                'description' => 'Assign membership plans, renew dates, and freeze/unfreeze passes.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],
            [
                'key' => 'memberships.cancel_plans',
                'label' => 'Cancel Passes & Manage Plan Pricing',
                'description' => 'Terminate active passes and create, edit, or archive plan packages.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => true,
            ],
            [
                'key' => 'payments.view',
                'label' => 'View Payments & Receipts',
                'description' => 'Browse payment ledger, transaction details, and PDF receipts.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'payments.collect',
                'label' => 'Collect Payments & Resend Docs',
                'description' => 'Record desk payments, verify Chapa slips, and resend email receipts.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin', 'receptionist'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],
            [
                'key' => 'payments.refund',
                'label' => 'Issue Audited Refunds',
                'description' => 'Reverse completed payment receipts with a mandatory audit reason.',
                'group' => 'Memberships & Payments',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],

            // 4. Operating Expenses & Approvals
            [
                'key' => 'expenses.view',
                'label' => 'View Operating Expenses',
                'description' => 'Open the Expenses ledger and view facility cost breakdowns.',
                'group' => 'Expenses & Financial Control',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],
            [
                'key' => 'expenses.create',
                'label' => 'Submit Operating Expenses',
                'description' => 'Record gym expenses (remains pending until Owner approves unless direct approval is granted).',
                'group' => 'Expenses & Financial Control',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],
            [
                'key' => 'expenses.approve',
                'label' => 'Approve Expenses Directly (Bypass Owner Hold)',
                'description' => 'Mark pending expenses as Paid immediately; without this, the Owner must approve.',
                'group' => 'Expenses & Financial Control',
                'default_roles' => ['owner'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],
            [
                'key' => 'expenses.delete',
                'label' => 'Delete Expense Records',
                'description' => 'Soft-delete expense vouchers from the operating ledger.',
                'group' => 'Expenses & Financial Control',
                'default_roles' => ['owner'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],

            // 5. Coaching, Classes & Equipment
            [
                'key' => 'trainers.view',
                'label' => 'View Coaches & Trainers Roster',
                'description' => 'View trainer profiles, coaching fees, shifts, and assigned athletes.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'trainers.manage',
                'label' => 'Add, Edit & Manage Trainers',
                'description' => 'Register coaches, edit profiles/fees, activate/deactivate, and reassign clients.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],
            [
                'key' => 'classes.view',
                'label' => 'View Group Classes & Rosters',
                'description' => 'View class schedules, bookings, and attendee rosters.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'receptionist', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'classes.manage',
                'label' => 'Schedule, Edit & Manage Class Bookings',
                'description' => 'Create/edit/cancel group classes, book members, and mark roster check-ins.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'receptionist', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'workouts.manage',
                'label' => 'Manage Workout Plans & Assignments',
                'description' => 'Create workout routines and assign or complete athlete programs.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'exercises.manage',
                'label' => 'Manage Exercise Library',
                'description' => 'Add or remove movements in the exercise directory.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'progress.manage',
                'label' => 'Track & Log Member Progress',
                'description' => 'View strength logs and record set/rep/body metrics for athletes.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin', 'trainer'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'equipment.view',
                'label' => 'View Equipment Inventory',
                'description' => 'Inspect gym floor machinery and maintenance schedules.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist', 'trainer'],
                'sensitive' => false,
            ],
            [
                'key' => 'equipment.manage',
                'label' => 'Add, Inspect & Delete Equipment',
                'description' => 'Register new equipment, log maintenance inspections, or remove assets.',
                'group' => 'Coaching, Classes & Facility',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin', 'receptionist'],
                'sensitive' => false,
            ],

            // 6. Staff & System Governance
            [
                'key' => 'users.view',
                'label' => 'View Staff & User Accounts',
                'description' => 'Open Staff & Users list and inspect system accounts.',
                'group' => 'Staff & System Governance',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin'],
                'sensitive' => false,
            ],
            [
                'key' => 'users.manage',
                'label' => 'Create, Edit & Reset Passwords',
                'description' => 'Provision staff accounts, modify status, and reset user passwords.',
                'group' => 'Staff & System Governance',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],
            [
                'key' => 'users.permissions',
                'label' => 'Configure Staff Permissions',
                'description' => 'Customize what permissions Receptionists and Trainers receive.',
                'group' => 'Staff & System Governance',
                'default_roles' => ['owner', 'admin'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],
            [
                'key' => 'audit.view',
                'label' => 'View Security Audit Trail',
                'description' => 'Inspect immutable system audit logs across all staff and transactions.',
                'group' => 'Staff & System Governance',
                'default_roles' => ['owner'],
                'assignable_roles' => ['admin'],
                'sensitive' => true,
            ],
        ];
    }

    /**
     * All valid permission keys.
     *
     * @return list<string>
     */
    public static function allKeys(): array
    {
        return array_values(array_map(fn (array $item) => $item['key'], self::catalog()));
    }

    /**
     * Default permissions granted to a given role name when custom permissions are null.
     *
     * @return list<string>
     */
    public static function defaultsForRole(string $roleName): array
    {
        $role = strtolower(trim($roleName));
        if ($role === 'owner') {
            return self::allKeys();
        }

        $defaults = [];
        foreach (self::catalog() as $item) {
            if (in_array($role, $item['default_roles'], true)) {
                $defaults[] = $item['key'];
            }
        }

        return $defaults;
    }

    /**
     * Default permission arrays mapped by role name.
     *
     * @return array<string, list<string>>
     */
    public static function roleDefaultsMap(): array
    {
        $map = [];
        foreach (['owner', 'admin', 'receptionist', 'trainer', 'member'] as $role) {
            $map[$role] = self::defaultsForRole($role);
        }

        return $map;
    }

    /**
     * Permissions the given actor is permitted to grant to other staff members.
     *
     * @return list<string>
     */
    public static function grantableKeysFor(?User $actor): array
    {
        if (! $actor) {
            return [];
        }

        if ($actor->isOwner()) {
            return self::allKeys();
        }

        if ($actor->isAdmin()) {
            return $actor->getResolvedPermissions();
        }

        return [];
    }

    /**
     * Sanitize and validate submitted permission keys.
     * Returns only known keys from the catalog.
     *
     * @param array<int, mixed> $permissions
     * @return list<string>
     */
    public static function sanitizeKeys(array $permissions): array
    {
        $valid = array_flip(self::allKeys());
        $clean = [];

        foreach ($permissions as $key) {
            if (is_string($key) && isset($valid[$key])) {
                $clean[$key] = $key;
            }
        }

        return array_values($clean);
    }
}
