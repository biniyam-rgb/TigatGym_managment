<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Equipment;
use App\Models\FitnessClass;
use App\Models\MembershipPlan;
use App\Models\User;
use App\Services\AppCache;
use App\Services\GymMailService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PublicLandingController extends Controller
{
    /**
     * Return safe, read-only public data for the TIGAT GYM landing page.
     * Exposes only visitor-intended fields (plans, public classes, facility counts,
     * public trainer profiles, and configured contact settings).
     */
    public function index(Request $request): JsonResponse
    {
        $buildPayload = function () use ($request) {
            if (Cache::add('fitness_classes_cleanup_lock', true, 180)) {
                FitnessClassController::cleanupCompletedClasses();
            }

            return [
                'brand' => [
                    'name' => config('gym.brand_name', 'TIGAT GYM'),
                    'tagline' => config('gym.tagline', 'FITNESS FOR LIFE'),
                ],
                'membership_plans' => $this->getPublicMembershipPlans(),
                'fitness_classes' => $this->getPublicClasses($request),
                'trainers' => $this->getPublicTrainers($request),
                'facilities' => $this->getPublicFacilitySummary(),
                'contact' => $this->getPublicContact(),
            ];
        };

        $data = app()->runningUnitTests()
            ? $buildPayload()
            : AppCache::remember(
                AppCache::SCOPE_LANDING,
                'public_landing_'.md5($request->getSchemeAndHttpHost()),
                60,
                $buildPayload
            );

        return response()->json([
            'status' => 'success',
            'data' => $data,
        ]);
    }

    /**
     * Resolve public contact configuration using live active receptionist email by default.
     */
    protected function getPublicContact(): array
    {
        return GymMailService::resolveGymContact();
    }

    /**
     * Retrieve active public membership plans ordered by price ascending.
     */
    protected function getPublicMembershipPlans(): array
    {
        return MembershipPlan::query()
            ->where('is_active', true)
            ->orderBy('price', 'asc')
            ->get()
            ->map(function (MembershipPlan $plan) {
                $unit = ucfirst($plan->duration_type);
                $durationLabel = $plan->duration_value . ' ' . $unit . ($plan->duration_value > 1 ? 's' : '');

                return [
                    'id' => $plan->id,
                    'name' => $plan->name,
                    'slug' => $plan->slug,
                    'description' => $plan->description,
                    'price' => (float) $plan->price,
                    'currency' => $plan->currency ?? 'ETB',
                    'duration_type' => $plan->duration_type,
                    'duration_value' => (int) $plan->duration_value,
                    'duration_label' => $durationLabel,
                    'access_hours_type' => $plan->access_hours_type,
                    'has_trainer_access' => (bool) $plan->has_trainer_access,
                    'has_class_access' => (bool) $plan->has_class_access,
                    'max_class_bookings' => $plan->max_class_bookings !== null ? (int) $plan->max_class_bookings : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Resolve relative /storage/... media paths to the API host origin.
     */
    protected function resolvePublicMediaUrl(Request $request, ?string $path): ?string
    {
        if (! $path) {
            return null;
        }
        if (str_starts_with($path, '/storage/')) {
            return rtrim($request->getSchemeAndHttpHost(), '/') . $path;
        }

        return $path;
    }

    /**
     * Retrieve upcoming or ongoing group classes without exposing booking rosters.
     * Falls back to non-cancelled recurring classes if no upcoming dated slots remain.
     */
    protected function getPublicClasses(Request $request): array
    {
        $baseQuery = FitnessClass::query()
            ->with(['trainer:id,name'])
            ->withCount(['bookings as booked_count' => function ($q) {
                $q->whereIn('status', ['reserved', 'attended']);
            }]);

        $rawClasses = (clone $baseQuery)
            ->whereIn('status', ['scheduled', 'ongoing'])
            ->orderBy('start_time', 'asc')
            ->limit(12)
            ->get();

        if ($rawClasses->isEmpty()) {
            $rawClasses = (clone $baseQuery)
                ->where('status', '!=', 'cancelled')
                ->whereIn('recurrence', ['daily', 'weekly', 'biweekly'])
                ->orderBy('start_time', 'asc')
                ->limit(12)
                ->get();
        }

        return $rawClasses->map(function (FitnessClass $class) use ($request) {
            $capacity = (int) $class->capacity;
            $bookedCount = (int) ($class->booked_count ?? 0);
            $spotsRemaining = max(0, $capacity - $bookedCount);

            return [
                'id' => $class->id,
                'name' => $class->name,
                'slug' => $class->slug,
                'description' => $class->description,
                'room' => $class->room,
                'image_url' => $this->resolvePublicMediaUrl($request, $class->image_url),
                'capacity' => $capacity,
                'spots_remaining' => $spotsRemaining,
                'is_full' => $bookedCount >= $capacity,
                'start_time' => $class->start_time?->toIso8601String(),
                'end_time' => $class->end_time?->toIso8601String(),
                'recurrence' => $class->recurrence,
                'status' => $class->status,
                'price' => (float) $class->price,
                'currency' => $class->currency ?? 'ETB',
                'trainer_name' => $class->trainer?->name,
            ];
        })->values()->all();
    }

    /**
     * Retrieve active coaches with only public display details.
     */
    protected function getPublicTrainers(Request $request): array
    {
        return User::query()
            ->role('trainer')
            ->where('status', 'active')
            ->whereHas('trainerProfile', function ($q) {
                $q->where('is_available', true);
            })
            ->with(['trainerProfile:id,user_id,specialization,bio,certifications,shift'])
            ->orderBy('name', 'asc')
            ->get()
            ->map(function (User $trainer) use ($request) {
                $shiftMap = [
                    'morning' => 'Morning Shift',
                    'afternoon' => 'Afternoon Shift',
                    'evening' => 'Evening Shift',
                    'full_day' => 'Full-Day Coaching',
                ];
                $rawShift = $trainer->trainerProfile?->shift ?? 'full_day';

                return [
                    'id' => $trainer->id,
                    'name' => $trainer->name,
                    'specialization' => $trainer->trainerProfile?->specialization ?? 'Strength & Conditioning',
                    'bio' => $trainer->trainerProfile?->bio,
                    'certifications' => $trainer->trainerProfile?->certifications,
                    'shift_label' => $shiftMap[$rawShift] ?? 'Full-Day Coaching',
                    'avatar' => $this->resolvePublicMediaUrl($request, $trainer->avatar),
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Aggregate public-safe counts of operational equipment and facility zones.
     */
    protected function getPublicFacilitySummary(): array
    {
        $operational = Equipment::query()
            ->where('status', 'operational')
            ->select(['category', 'location_area'])
            ->get();

        $byCategory = $operational->groupBy('category')->map->count()->all();
        $zonesCount = $operational->pluck('location_area')->filter()->unique()->count();

        return [
            'operational_equipment_count' => $operational->count(),
            'training_zones_count' => $zonesCount,
            'categories' => [
                'strength' => (int) (($byCategory['strength'] ?? 0) + ($byCategory['machines'] ?? 0)),
                'free_weights' => (int) ($byCategory['free_weights'] ?? 0),
                'cardio' => (int) ($byCategory['cardio'] ?? 0),
                'functional' => (int) ($byCategory['accessories'] ?? 0),
                'recovery' => (int) ($byCategory['recovery'] ?? 0),
            ],
        ];
    }
}
