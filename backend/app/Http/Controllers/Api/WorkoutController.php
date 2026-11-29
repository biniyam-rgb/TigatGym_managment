<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Exercise;
use App\Models\TrainerAssignment;
use App\Models\WorkoutAssignment;
use App\Models\WorkoutLog;
use App\Models\WorkoutPlan;
use App\Models\WorkoutPlanExercise;
use App\Services\AuditLogger;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class WorkoutController extends Controller
{
    /**
     * List exercises from directory.
     */
    public function exercises(Request $request): JsonResponse
    {
        $query = Exercise::where('is_active', true);

        if ($request->filled('muscle_group')) {
            $query->where('muscle_group', $request->muscle_group);
        }

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('search')) {
            $search = trim($request->search);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('muscle_group', 'like', "%{$search}%")
                  ->orWhere('equipment_needed', 'like', "%{$search}%");
            });
        }

        $exercises = $query->orderBy('name')->get();

        return response()->json([
            'status' => 'success',
            'data' => $exercises,
        ]);
    }

    /**
     * Add new exercise to directory (Trainers / Admin / Owner).
     */
    public function storeExercise(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'category' => ['required', 'string', 'max:50'],
            'muscle_group' => ['required', 'string', 'max:50'],
            'equipment_needed' => ['nullable', 'string', 'max:100'],
            'difficulty' => ['nullable', 'string', 'in:beginner,intermediate,advanced'],
            'instructions' => ['nullable', 'string', 'max:1000'],
        ]);

        $exercise = Exercise::create([
            'name' => $validated['name'],
            'slug' => Str::slug($validated['name']) . '-' . uniqid(),
            'category' => $validated['category'],
            'muscle_group' => $validated['muscle_group'],
            'equipment_needed' => $validated['equipment_needed'] ?? 'None',
            'difficulty' => $validated['difficulty'] ?? 'intermediate',
            'instructions' => $validated['instructions'] ?? null,
            'is_active' => true,
        ]);

        return response()->json([
            'status' => 'success',
            'message' => "Exercise {$exercise->name} added to movement directory.",
            'data' => $exercise,
        ], Response::HTTP_CREATED);
    }

    /**
     * Delete an exercise from the directory (Trainers / Admin / Owner).
     */
    public function destroyExercise(Request $request, Exercise $exercise): JsonResponse
    {
        $currentUser = $request->user();
        if (! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. Only trainers and administrators can delete movements.',
            ], Response::HTTP_FORBIDDEN);
        }

        $name = $exercise->name;
        $exercise->delete();

        return response()->json([
            'status' => 'success',
            'message' => "Exercise '{$name}' deleted successfully.",
        ]);
    }

    /**
     * List workout routine templates and plans.
     */
    public function plans(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        $query = WorkoutPlan::with(['planExercises.exercise', 'creator:id,name,email', 'targetMember:id,name,email'])
            ->where('is_active', true);

        // Members can view:
        // 1. Published templates (is_template = true, status = 'published')
        // 2. Published plans specifically targeted/assigned to them
        if ($currentUser->hasRole('member') && ! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            $query->where('status', 'published')
                ->where(function ($q) use ($currentUser) {
                    $q->where('is_template', true)
                        ->orWhere('target_member_id', $currentUser->id);
                });
        } elseif ($currentUser->hasRole('trainer') && ! $currentUser->hasAnyRole('owner', 'admin')) {
            // Trainers can view:
            // 1. Templates
            // 2. Plans created by themselves (both draft and published)
            // 3. Plans targeted to their assigned athletes
            $assignedMemberIds = TrainerAssignment::where('trainer_id', $currentUser->id)
                ->where('status', 'active')
                ->pluck('member_id');

            $query->where(function ($q) use ($currentUser, $assignedMemberIds) {
                $q->where('is_template', true)
                    ->orWhere('created_by', $currentUser->id)
                    ->orWhereIn('target_member_id', $assignedMemberIds);
            });

            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }

            if ($request->filled('target_member_id')) {
                $query->where('target_member_id', $request->target_member_id);
            }
        } else {
            // Owner / Admin
            if ($request->filled('status')) {
                $query->where('status', $request->status);
            }
            if ($request->filled('target_member_id')) {
                $query->where('target_member_id', $request->target_member_id);
            }
        }

        $plans = $query->orderByDesc('updated_at')->get();

        return response()->json([
            'status' => 'success',
            'data' => $plans,
        ]);
    }

    /**
     * Show single workout plan with exercises organized.
     */
    public function showPlan(Request $request, WorkoutPlan $plan): JsonResponse
    {
        $plan->load(['planExercises.exercise', 'creator:id,name,email', 'targetMember:id,name,email']);

        return response()->json([
            'status' => 'success',
            'data' => $plan,
        ]);
    }

    /**
     * Create workout plan (template, draft, or assigned to a member).
     */
    public function storePlan(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        if (! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. Only trainers and administrators can create workout plans.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'goal' => ['required', 'string', 'max:50'],
            'difficulty_level' => ['required', 'string', 'in:beginner,intermediate,advanced'],
            'duration_weeks' => ['required', 'integer', 'min:1'],
            'days_per_week' => ['required', 'integer', 'min:1', 'max:7'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['nullable', 'string', 'in:draft,published'],
            'target_member_id' => ['nullable', 'integer', 'exists:users,id'],
            'exercises' => ['nullable', 'array'],
            'exercises.*.exercise_id' => ['required_with:exercises', 'integer', 'exists:exercises,id'],
            'exercises.*.day_number' => ['required_with:exercises', 'integer', 'min:1', 'max:7'],
            'exercises.*.order_in_day' => ['nullable', 'integer', 'min:1'],
            'exercises.*.sets' => ['nullable', 'integer', 'min:1'],
            'exercises.*.reps_min' => ['nullable', 'integer', 'min:1'],
            'exercises.*.reps_max' => ['nullable', 'integer', 'min:1'],
            'exercises.*.rest_seconds' => ['nullable', 'integer', 'min:0'],
            'exercises.*.target_weight' => ['nullable', 'numeric', 'min:0'],
            'exercises.*.notes' => ['nullable', 'string', 'max:500'],
        ]);

        $status = $validated['status'] ?? 'published';
        $targetMemberId = $validated['target_member_id'] ?? null;
        $isTemplate = empty($targetMemberId);

        $plan = WorkoutPlan::create([
            'title' => $validated['title'],
            'slug' => Str::slug($validated['title']) . '-' . uniqid(),
            'description' => $validated['description'] ?? null,
            'goal' => $validated['goal'],
            'difficulty_level' => $validated['difficulty_level'],
            'duration_weeks' => $validated['duration_weeks'],
            'days_per_week' => $validated['days_per_week'],
            'created_by' => $currentUser->id,
            'target_member_id' => $targetMemberId,
            'status' => $status,
            'is_template' => $isTemplate,
            'is_active' => true,
        ]);

        // Insert exercises by day
        if (! empty($validated['exercises'])) {
            foreach ($validated['exercises'] as $index => $ex) {
                WorkoutPlanExercise::create([
                    'workout_plan_id' => $plan->id,
                    'exercise_id' => $ex['exercise_id'],
                    'day_number' => $ex['day_number'] ?? 1,
                    'order_in_day' => $ex['order_in_day'] ?? ($index + 1),
                    'sets' => $ex['sets'] ?? 3,
                    'reps_min' => $ex['reps_min'] ?? null,
                    'reps_max' => $ex['reps_max'] ?? null,
                    'rest_seconds' => $ex['rest_seconds'] ?? 60,
                    'target_weight' => $ex['target_weight'] ?? null,
                    'notes' => $ex['notes'] ?? null,
                ]);
            }
        }

        // If targeted to a member and published, automatically assign
        if ($targetMemberId && $status === 'published') {
            WorkoutAssignment::updateOrCreate(
                [
                    'workout_plan_id' => $plan->id,
                    'member_id' => $targetMemberId,
                ],
                [
                    'trainer_id' => $currentUser->id,
                    'start_date' => now()->toDateString(),
                    'end_date' => now()->addWeeks($plan->duration_weeks)->toDateString(),
                    'status' => 'active',
                    'custom_notes' => $plan->description,
                ]
            );

            AuditLogger::log(
                action: 'workout.assigned',
                notes: "Assigned workout '{$plan->title}' to athlete",
            );
        }

        AuditLogger::log(
            action: 'workout.plan_created',
            notes: "Created workout plan '{$plan->title}' ({$status})",
        );

        $plan->load(['planExercises.exercise', 'creator:id,name,email', 'targetMember:id,name,email']);

        $message = $status === 'draft'
            ? "Workout routine draft '{$plan->title}' saved successfully."
            : "Workout routine '{$plan->title}' published successfully.";

        return response()->json([
            'status' => 'success',
            'message' => $message,
            'data' => $plan,
        ], Response::HTTP_CREATED);
    }

    /**
     * Update an existing workout plan (draft or published).
     */
    public function updatePlan(Request $request, WorkoutPlan $plan): JsonResponse
    {
        $currentUser = $request->user();
        if (! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. Only trainers and administrators can edit workout plans.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:150'],
            'goal' => ['sometimes', 'required', 'string', 'max:50'],
            'difficulty_level' => ['sometimes', 'required', 'string', 'in:beginner,intermediate,advanced'],
            'duration_weeks' => ['sometimes', 'required', 'integer', 'min:1'],
            'days_per_week' => ['sometimes', 'required', 'integer', 'min:1', 'max:7'],
            'description' => ['nullable', 'string', 'max:1000'],
            'status' => ['nullable', 'string', 'in:draft,published'],
            'target_member_id' => ['nullable', 'integer', 'exists:users,id'],
            'exercises' => ['nullable', 'array'],
            'exercises.*.exercise_id' => ['required_with:exercises', 'integer', 'exists:exercises,id'],
            'exercises.*.day_number' => ['required_with:exercises', 'integer', 'min:1', 'max:7'],
            'exercises.*.order_in_day' => ['nullable', 'integer', 'min:1'],
            'exercises.*.sets' => ['nullable', 'integer', 'min:1'],
            'exercises.*.reps_min' => ['nullable', 'integer', 'min:1'],
            'exercises.*.reps_max' => ['nullable', 'integer', 'min:1'],
            'exercises.*.rest_seconds' => ['nullable', 'integer', 'min:0'],
            'exercises.*.target_weight' => ['nullable', 'numeric', 'min:0'],
            'exercises.*.notes' => ['nullable', 'string', 'max:500'],
        ]);

        $fieldsToUpdate = [];
        foreach (['title', 'goal', 'difficulty_level', 'duration_weeks', 'days_per_week', 'description', 'status', 'target_member_id'] as $f) {
            if (array_key_exists($f, $validated)) {
                $fieldsToUpdate[$f] = $validated[$f];
            }
        }

        if (array_key_exists('target_member_id', $validated)) {
            $fieldsToUpdate['is_template'] = empty($validated['target_member_id']);
        }

        $plan->update($fieldsToUpdate);

        // If exercises array passed, replace/sync
        if ($request->has('exercises')) {
            $plan->planExercises()->delete();
            if (! empty($validated['exercises'])) {
                foreach ($validated['exercises'] as $index => $ex) {
                    WorkoutPlanExercise::create([
                        'workout_plan_id' => $plan->id,
                        'exercise_id' => $ex['exercise_id'],
                        'day_number' => $ex['day_number'] ?? 1,
                        'order_in_day' => $ex['order_in_day'] ?? ($index + 1),
                        'sets' => $ex['sets'] ?? 3,
                        'reps_min' => $ex['reps_min'] ?? null,
                        'reps_max' => $ex['reps_max'] ?? null,
                        'rest_seconds' => $ex['rest_seconds'] ?? 60,
                        'target_weight' => $ex['target_weight'] ?? null,
                        'notes' => $ex['notes'] ?? null,
                    ]);
                }
            }
        }

        // Check if now published with a target member
        if ($plan->status === 'published' && $plan->target_member_id) {
            WorkoutAssignment::updateOrCreate(
                [
                    'workout_plan_id' => $plan->id,
                    'member_id' => $plan->target_member_id,
                ],
                [
                    'trainer_id' => $currentUser->id,
                    'start_date' => now()->toDateString(),
                    'end_date' => now()->addWeeks($plan->duration_weeks)->toDateString(),
                    'status' => 'active',
                    'custom_notes' => $plan->description,
                ]
            );

            AuditLogger::log(
                action: 'workout.assigned',
                notes: "Assigned workout '{$plan->title}' to athlete",
            );
        }

        AuditLogger::log(
            action: 'workout.plan_updated',
            notes: "Updated workout plan '{$plan->title}' ({$plan->status})",
        );

        $plan->load(['planExercises.exercise', 'creator:id,name,email', 'targetMember:id,name,email']);

        return response()->json([
            'status' => 'success',
            'message' => "Workout routine '{$plan->title}' updated successfully.",
            'data' => $plan,
        ]);
    }

    /**
     * Delete a workout plan.
     */
    public function destroyPlan(Request $request, WorkoutPlan $plan): JsonResponse
    {
        $currentUser = $request->user();
        if (! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. Only trainers and administrators can delete workout plans.',
            ], Response::HTTP_FORBIDDEN);
        }

        $title = $plan->title;
        $plan->delete();

        AuditLogger::log(
            action: 'workout.plan_deleted',
            notes: "Deleted workout plan '{$title}'",
        );

        return response()->json([
            'status' => 'success',
            'message' => "Workout routine '{$title}' deleted successfully.",
        ]);
    }

    /**
     * List workout plan assignments.
     */
    public function assignments(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        $query = WorkoutAssignment::with(['plan', 'member:id,name,email', 'trainer:id,name,email'])
            ->orderByDesc('id');

        if ($currentUser->hasRole('trainer') && ! $currentUser->hasAnyRole('owner', 'admin')) {
            $assignedMemberIds = TrainerAssignment::where('trainer_id', $currentUser->id)
                ->where('status', 'active')
                ->pluck('member_id');

            $query->where(function ($q) use ($currentUser, $assignedMemberIds) {
                $q->where('trainer_id', $currentUser->id)
                    ->orWhereIn('member_id', $assignedMemberIds);
            });
        } elseif ($currentUser->hasRole('member') && ! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            $query->where('member_id', $currentUser->id);
        }

        if ($request->filled('member_id')) {
            $query->where('member_id', $request->member_id);
        }

        return response()->json([
            'status' => 'success',
            'data' => $query->get(),
        ]);
    }

    /**
     * Assign a workout plan to an athlete.
     */
    public function storeAssignment(Request $request): JsonResponse
    {
        $currentUser = $request->user();
        if (! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            return response()->json([
                'status' => 'error',
                'message' => 'Unauthorized. Only trainers and administrators can assign workout routines.',
            ], Response::HTTP_FORBIDDEN);
        }

        $validated = $request->validate([
            'workout_plan_id' => ['required', 'integer', 'exists:workout_plans,id'],
            'member_id' => ['required', 'integer', 'exists:users,id'],
            'start_date' => ['required', 'date'],
            'end_date' => ['nullable', 'date', 'after_or_equal:start_date'],
            'custom_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $plan = WorkoutPlan::findOrFail($validated['workout_plan_id']);

        $assignment = WorkoutAssignment::create([
            'workout_plan_id' => $plan->id,
            'member_id' => $validated['member_id'],
            'trainer_id' => $currentUser->id,
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'] ?? Carbon::parse($validated['start_date'])->addWeeks($plan->duration_weeks ?? 4)->toDateString(),
            'status' => 'active',
            'custom_notes' => $validated['custom_notes'] ?? null,
        ]);

        $assignment->load(['plan', 'member:id,name,email', 'trainer:id,name,email']);

        AuditLogger::log(
            action: 'workout.assigned',
            notes: "Assigned workout '{$plan->title}' to athlete",
        );

        return response()->json([
            'status' => 'success',
            'message' => "Workout routine '{$plan->title}' successfully sent to athlete.",
            'data' => $assignment,
        ], Response::HTTP_CREATED);
    }

    /**
     * Log a completed workout set for member progress tracking.
     */
    public function logSet(Request $request): JsonResponse
    {
        $currentUser = $request->user();

        // 1. Members with an assigned trainer cannot self-log: progress is managed by their trainer
        if ($currentUser->hasRole('member') && ! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            if ($currentUser->activeTrainerAssignment()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Your training progress is managed by your assigned personal trainer. Self-service logging is disabled.',
                ], Response::HTTP_FORBIDDEN);
            }
        }

        $validated = $request->validate([
            'member_id' => ['nullable', 'integer', 'exists:users,id'],
            'exercise_id' => ['required_without:exercise_name', 'nullable', 'integer', 'exists:exercises,id'],
            'exercise_name' => ['required_without:exercise_id', 'nullable', 'string', 'max:120'],
            'logged_date' => ['nullable', 'date'],
            'set_number' => ['nullable', 'integer', 'min:1'],
            'reps_completed' => ['nullable', 'integer', 'min:1'],
            'weight_used' => ['nullable', 'numeric', 'min:0'],
            'weight_unit' => ['nullable', 'string', 'in:kg,lbs'],
            'rpe' => ['nullable', 'numeric', 'min:1', 'max:10'],
            'notes' => ['nullable', 'string', 'max:255'],
        ]);

        $memberId = $validated['member_id'] ?? $currentUser->id;

        $trainerId = null;
        if ($currentUser->hasRole('trainer')) {
            $trainerId = $currentUser->id;
        }

        if ($currentUser->hasRole('trainer') && ! $currentUser->hasAnyRole('owner', 'admin')) {
            if ((int) $memberId !== (int) $currentUser->id) {
                $isAssigned = TrainerAssignment::where('trainer_id', $currentUser->id)
                    ->where('member_id', $memberId)
                    ->where('status', 'active')
                    ->exists();

                if (! $isAssigned) {
                    return response()->json([
                        'message' => 'Unauthorized. Trainers can only log workouts for their assigned athletes.',
                    ], Response::HTTP_FORBIDDEN);
                }
            }
        }

        $exerciseId = $validated['exercise_id'] ?? null;
        if (! $exerciseId && ! empty($validated['exercise_name'])) {
            $exerciseName = trim($validated['exercise_name']);
            $baseSlug = Str::slug($exerciseName) ?: 'movement';
            $slug = $baseSlug;
            $counter = 1;
            while (Exercise::withTrashed()->where('slug', $slug)->exists()) {
                $slug = "{$baseSlug}-{$counter}";
                $counter++;
            }

            $exercise = Exercise::firstOrCreate(
                ['name' => $exerciseName],
                [
                    'slug' => $slug,
                    'category' => 'strength',
                    'muscle_group' => 'full_body',
                    'difficulty' => 'intermediate',
                    'is_active' => true,
                ]
            );
            $exerciseId = $exercise->id;
        }

        $log = WorkoutLog::create([
            'member_id' => $memberId,
            'exercise_id' => $exerciseId,
            'trainer_id' => $trainerId,
            'recorded_by' => $currentUser->id,
            'logged_date' => $validated['logged_date'] ?? now()->toDateString(),
            'set_number' => $validated['set_number'] ?? 1,
            'reps_completed' => $validated['reps_completed'] ?? 10,
            'weight_used' => $validated['weight_used'] ?? 0,
            'weight_unit' => $validated['weight_unit'] ?? 'kg',
            'rpe' => $validated['rpe'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        $log->load(['exercise', 'member:id,name,email', 'trainer:id,name,email', 'recorder:id,name,email']);

        return response()->json([
            'status' => 'success',
            'message' => 'Workout set recorded.',
            'data' => $log,
        ], Response::HTTP_CREATED);
    }

    /**
     * List workout logs for member.
     */
    public function logs(Request $request): JsonResponse
    {
        $currentUser = $request->user();

        // If trainer requests without a specific member_id, fetch recent logs across all their assigned athletes
        if ($currentUser->hasRole('trainer') && ! $request->has('member_id') && ! $currentUser->hasAnyRole('owner', 'admin')) {
            $assignedMemberIds = TrainerAssignment::where('trainer_id', $currentUser->id)
                ->where('status', 'active')
                ->pluck('member_id');

            $query = WorkoutLog::with(['exercise', 'member:id,name,email', 'trainer:id,name,email', 'recorder:id,name,email'])
                ->whereIn('member_id', $assignedMemberIds);

            if ($request->filled('date')) {
                $query->whereDate('logged_date', $request->date);
            }

            $logs = $query->orderByDesc('logged_date')
                ->orderByDesc('id')
                ->limit(50)
                ->get();

            return response()->json([
                'status' => 'success',
                'data' => $logs,
            ]);
        }

        // If member is viewing their progress:
        if ($currentUser->hasRole('member') && ! $currentUser->hasAnyRole('owner', 'admin', 'trainer')) {
            $memberId = $currentUser->id;
            $activeAssignment = $currentUser->activeTrainerAssignment();

            $query = WorkoutLog::with(['exercise', 'member:id,name,email', 'trainer:id,name,email', 'recorder:id,name,email'])
                ->where('member_id', $memberId);

            if ($activeAssignment) {
                // 1. Members with assigned trainer: display only records submitted by their trainer
                $query->where(function ($q) use ($activeAssignment) {
                    $q->where('trainer_id', $activeAssignment->trainer_id)
                        ->orWhere('recorded_by', $activeAssignment->trainer_id)
                        ->orWhereHas('workoutAssignment', function ($w) use ($activeAssignment) {
                            $w->where('trainer_id', $activeAssignment->trainer_id);
                        });
                });
            } else {
                // 2. Members without assigned trainer: display their self-recorded progress history
                $query->where(function ($q) use ($currentUser) {
                    $q->whereNull('trainer_id')
                        ->orWhere('recorded_by', $currentUser->id);
                });
            }

            if ($request->filled('date')) {
                $query->whereDate('logged_date', $request->date);
            }

            $logs = $query->orderByDesc('logged_date')
                ->orderByDesc('id')
                ->limit(100)
                ->get();

            return response()->json([
                'status' => 'success',
                'data' => $logs,
            ]);
        }

        $memberId = $request->input('member_id', $currentUser->id);

        if ($currentUser->hasRole('trainer') && ! $currentUser->hasAnyRole('owner', 'admin')) {
            if ((int) $memberId !== (int) $currentUser->id) {
                $isAssigned = TrainerAssignment::where('trainer_id', $currentUser->id)
                    ->where('member_id', $memberId)
                    ->where('status', 'active')
                    ->exists();

                if (! $isAssigned) {
                    return response()->json([
                        'message' => 'Unauthorized. Trainers can only access progress logs for their assigned athletes.',
                    ], Response::HTTP_FORBIDDEN);
                }
            }
        }

        $query = WorkoutLog::with(['exercise', 'member:id,name,email', 'trainer:id,name,email', 'recorder:id,name,email'])
            ->where('member_id', $memberId);

        if ($request->filled('date')) {
            $query->whereDate('logged_date', $request->date);
        }

        $logs = $query->orderByDesc('logged_date')
            ->orderByDesc('id')
            ->limit(100)
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $logs,
        ]);
    }
}
