<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MemberResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $currentUser = $request->user();
        $isSelf = $currentUser && $currentUser->id === $this->user_id;
        $isStaff = $currentUser && $currentUser->hasAnyRole('owner', 'admin', 'receptionist');
        $isTrainer = $currentUser && $currentUser->hasRole('trainer');

        // Retrieve active trainer assignment if member has a personal coach
        $activeTrainerAssignment = null;
        if ($this->relationLoaded('user') && $this->user && $this->user->relationLoaded('currentTrainerAssignment')) {
            $activeTrainerAssignment = $this->user->currentTrainerAssignment;
        } else {
            $activeTrainerAssignment = $this->user?->activeTrainerAssignment();
        }

        // Check if trainer is assigned to this member
        $isAssignedTrainer = false;
        if ($isTrainer) {
            if ($activeTrainerAssignment) {
                $isAssignedTrainer = ((int) $activeTrainerAssignment->trainer_id === (int) $currentUser->id);
            } else {
                $isAssignedTrainer = \App\Models\TrainerAssignment::where('trainer_id', $currentUser->id)
                    ->where('member_id', $this->user_id)
                    ->where('status', 'active')
                    ->exists();
            }
        }

        $canViewSensitive = $isSelf || $isStaff || $isAssignedTrainer;

        // Retrieve active subscription covering the member's paid duration
        $activeSubscription = $this->whenLoaded('subscriptions', function () {
            $today = now()->toDateString();
            return $this->subscriptions
                ->where('status', 'active')
                ->filter(function ($s) use ($today) {
                    $end = $s->end_date ? $s->end_date->format('Y-m-d') : null;
                    return $end && $end >= $today;
                })
                ->sortByDesc('end_date')
                ->first();
        });

        // Latest subscription record (so UI distinguishes cancelled / frozen / expired passes)
        $latestSubscription = $this->whenLoaded('subscriptions', function () {
            return $this->subscriptions
                ->sortByDesc('id')
                ->first();
        });

        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'member_code' => $this->member_code,
            'name' => $this->user?->name,
            'email' => $this->user?->email,
            'phone' => $this->user?->phone,
            'avatar' => $this->user?->avatar,
            'status' => $this->user?->status ?? 'active',
            'suspension_reason' => $this->user?->suspension_reason,
            'suspended_at' => $this->user?->suspended_at?->toIso8601String(),
            'suspended_by' => $this->user?->suspended_by,
            'suspended_by_name' => $this->user?->suspender?->name,
            'date_of_birth' => $this->date_of_birth?->format('Y-m-d'),
            'gender' => $this->gender,
            'blood_type' => $this->blood_type,
            'address' => $this->address,
            'emergency_contact_name' => $this->emergency_contact_name,
            'emergency_contact_phone' => $this->emergency_contact_phone,
            'emergency_contact_relationship' => $this->emergency_contact_relationship,
            'fitness_goals' => $this->fitness_goals,
            'current_weight' => $this->current_weight ? (float) $this->current_weight : null,
            'current_height' => $this->current_height ? (float) $this->current_height : null,
            // Sensitive medical/health notes are protected by least privilege
            'health_conditions' => $canViewSensitive ? $this->health_conditions : null,
            // QR code token for scanning/display
            'qr_code_token' => $this->qr_code_token,
            'joined_at' => $this->joined_at?->format('Y-m-d'),
            'card_expires_at' => $this->joined_at ? $this->joined_at->copy()->addYear()->format('Y-m-d') : null,
            'created_at' => $this->created_at?->toIso8601String(),
            'engagement' => $this->resource->getAttribute('engagement_summary')
                ?? self::computeEngagementForUser($this->user_id),
            'active_subscription' => $activeSubscription ? [
                'id' => $activeSubscription->id,
                'subscription_number' => $activeSubscription->subscription_number,
                'membership_plan_id' => $activeSubscription->membership_plan_id,
                'plan_name' => $activeSubscription->membershipPlan?->name,
                'start_date' => $activeSubscription->start_date?->format('Y-m-d'),
                'end_date' => $activeSubscription->end_date?->format('Y-m-d'),
                'status' => $activeSubscription->status,
                'days_remaining' => $activeSubscription->days_remaining,
            ] : null,
            'latest_subscription' => $latestSubscription ? [
                'id' => $latestSubscription->id,
                'subscription_number' => $latestSubscription->subscription_number,
                'membership_plan_id' => $latestSubscription->membership_plan_id,
                'plan_name' => $latestSubscription->membershipPlan?->name,
                'start_date' => $latestSubscription->start_date?->format('Y-m-d'),
                'end_date' => $latestSubscription->end_date?->format('Y-m-d'),
                'status' => $latestSubscription->status,
                'cancelled_at' => $latestSubscription->cancelled_at?->toIso8601String(),
                'cancellation_reason' => $latestSubscription->cancellation_reason,
                'frozen_until' => $latestSubscription->frozen_until?->format('Y-m-d'),
                'days_remaining' => $latestSubscription->days_remaining,
            ] : null,
            'assigned_trainer' => $activeTrainerAssignment ? [
                'assignment_id' => $activeTrainerAssignment->id,
                'trainer_id' => $activeTrainerAssignment->trainer_id,
                'name' => $activeTrainerAssignment->trainer?->name,
                'trainer_code' => $activeTrainerAssignment->trainer?->trainerProfile?->trainer_code,
                'avatar' => $activeTrainerAssignment->trainer?->avatar,
                'specialization' => $activeTrainerAssignment->trainer?->trainerProfile?->specialization,
                'monthly_fee' => (float) ($activeTrainerAssignment->trainer?->trainerProfile?->monthly_fee ?: $activeTrainerAssignment->trainer?->trainerProfile?->hourly_rate ?: 0),
                'start_date' => $activeTrainerAssignment->start_date?->format('Y-m-d'),
                'end_date' => $activeTrainerAssignment->end_date?->format('Y-m-d'),
                'days_remaining' => $activeTrainerAssignment->end_date ? max(0, (int) \Carbon\Carbon::today()->diffInDays(\Carbon\Carbon::parse($activeTrainerAssignment->end_date), false)) : null,
            ] : null,
        ];
    }

    /**
     * Batch-attach 7-day attendance engagement metrics to a collection of MemberProfile models.
     */
    public static function attachEngagementMetrics(iterable $profiles): void
    {
        $collection = collect($profiles)->values();
        if ($collection->isEmpty()) {
            return;
        }

        $userIds = $collection->pluck('user_id')->filter()->unique()->values();
        $today = \Carbon\Carbon::today();
        $dayKeys = self::buildSevenDayKeys($today);

        if ($userIds->isEmpty()) {
            foreach ($collection as $profile) {
                $profile->setAttribute('engagement_summary', self::formatEngagementPayload(null, collect(), $dayKeys, $today));
            }
            return;
        }

        $windowStart = $today->copy()->subDays(6)->startOfDay();

        $lastVisits = \App\Models\AttendanceRecord::query()
            ->where('status', 'admitted')
            ->whereIn('member_id', $userIds)
            ->select('member_id', \Illuminate\Support\Facades\DB::raw('MAX(check_in_time) as last_check_in'))
            ->groupBy('member_id')
            ->pluck('last_check_in', 'member_id');

        $recentCheckIns = \App\Models\AttendanceRecord::query()
            ->where('status', 'admitted')
            ->whereIn('member_id', $userIds)
            ->where('check_in_time', '>=', $windowStart)
            ->get(['member_id', 'check_in_time'])
            ->groupBy('member_id');

        foreach ($collection as $profile) {
            $uid = $profile->user_id;
            $profile->setAttribute(
                'engagement_summary',
                self::formatEngagementPayload(
                    $uid ? $lastVisits->get($uid) : null,
                    $uid ? ($recentCheckIns->get($uid) ?? collect()) : collect(),
                    $dayKeys,
                    $today
                )
            );
        }
    }

    private static function computeEngagementForUser(?int $userId): array
    {
        $today = \Carbon\Carbon::today();
        $dayKeys = self::buildSevenDayKeys($today);

        if (! $userId) {
            return self::formatEngagementPayload(null, collect(), $dayKeys, $today);
        }

        $windowStart = $today->copy()->subDays(6)->startOfDay();

        $lastCheckIn = \App\Models\AttendanceRecord::query()
            ->where('status', 'admitted')
            ->where('member_id', $userId)
            ->max('check_in_time');

        $recent = \App\Models\AttendanceRecord::query()
            ->where('status', 'admitted')
            ->where('member_id', $userId)
            ->where('check_in_time', '>=', $windowStart)
            ->get(['member_id', 'check_in_time']);

        return self::formatEngagementPayload($lastCheckIn, $recent, $dayKeys, $today);
    }

    private static function buildSevenDayKeys(\Carbon\Carbon $today): array
    {
        $keys = [];
        for ($d = 6; $d >= 0; $d--) {
            $keys[] = $today->copy()->subDays($d)->toDateString();
        }
        return $keys;
    }

    private static function formatEngagementPayload($lastCheckInRaw, $recentRecords, array $dayKeys, \Carbon\Carbon $today): array
    {
        $visitedDateSet = collect($recentRecords)
            ->filter(fn ($rec) => ! empty($rec->check_in_time))
            ->map(fn ($rec) => \Carbon\Carbon::parse($rec->check_in_time)->toDateString())
            ->flip();

        $dots = array_map(fn ($dateKey) => $visitedDateSet->has($dateKey), $dayKeys);
        $recentVisits = count(array_filter($dots));

        if (! $lastCheckInRaw) {
            return [
                'dots' => $dots,
                'days_since_last_visit' => null,
                'last_visit_label' => 'NEVER',
                'recent_7d_visits' => $recentVisits,
                'last_check_in_at' => null,
            ];
        }

        $lastDay = \Carbon\Carbon::parse($lastCheckInRaw)->startOfDay();
        $daysSince = max(0, (int) $lastDay->diffInDays($today, false));
        $label = $daysSince === 0
            ? 'TODAY'
            : ($daysSince === 1 ? '1D AGO' : "{$daysSince}D AGO");

        return [
            'dots' => $dots,
            'days_since_last_visit' => $daysSince,
            'last_visit_label' => $label,
            'recent_7d_visits' => $recentVisits,
            'last_check_in_at' => \Carbon\Carbon::parse($lastCheckInRaw)->toIso8601String(),
        ];
    }
}
