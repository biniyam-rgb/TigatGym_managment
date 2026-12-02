<?php

namespace Tests\Feature;

use App\Models\Exercise;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class WorkoutExerciseTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        foreach (['owner', 'admin', 'receptionist', 'trainer', 'member'] as $roleName) {
            Role::firstOrCreate(['name' => $roleName], [
                'display_name' => ucfirst($roleName),
                'description' => ucfirst($roleName),
            ]);
        }
    }

    protected function createUserWithRole(string $role): array
    {
        $user = User::factory()->create([
            'email' => "{$role}_" . uniqid() . '@tigatgym.com',
            'phone' => '+251911' . rand(100000, 999999),
            'status' => 'active',
        ]);
        $roleModel = Role::where('name', $role)->firstOrFail();
        $user->roles()->attach($roleModel->id);
        $token = $user->createToken('test_token')->plainTextToken;

        return [$user, $token];
    }

    public function test_trainer_can_delete_an_exercise(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');

        $exercise = Exercise::create([
            'name' => 'Tempo Incline Dumbbell Press',
            'slug' => 'tempo-incline-dumbbell-press',
            'category' => 'Dumbbell',
            'muscle_group' => 'Chest',
            'equipment_needed' => 'Adjustable Bench',
            'difficulty' => 'intermediate',
            'instructions' => '3 second eccentric descent',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/exercises/{$exercise->id}");

        $response->assertOk()
            ->assertJson([
                'status' => 'success',
                'message' => "Exercise 'Tempo Incline Dumbbell Press' deleted successfully.",
            ]);

        $this->assertSoftDeleted('exercises', ['id' => $exercise->id]);
    }

    public function test_member_cannot_delete_an_exercise(): void
    {
        [$member, $token] = $this->createUserWithRole('member');

        $exercise = Exercise::create([
            'name' => 'Standard Deadlift',
            'slug' => 'standard-deadlift',
            'category' => 'Barbell',
            'muscle_group' => 'Back',
            'equipment_needed' => 'Olympic Barbell',
            'difficulty' => 'advanced',
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/exercises/{$exercise->id}");

        $response->assertForbidden();
        $this->assertDatabaseHas('exercises', ['id' => $exercise->id, 'deleted_at' => null]);
    }

    public function test_workout_log_rejects_negative_weight_and_invalid_numbers(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        $exercise = Exercise::create([
            'name' => 'Barbell Bench Press',
            'slug' => 'barbell-bench-press',
            'category' => 'Barbell',
            'muscle_group' => 'Chest',
            'equipment_needed' => 'Flat Bench',
            'difficulty' => 'intermediate',
            'is_active' => true,
        ]);

        // Attempt logging negative weight
        $resNegativeWeight = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/logs', [
                'member_id' => $member->id,
                'exercise_id' => $exercise->id,
                'weight_used' => -15.5,
                'reps_completed' => 10,
                'set_number' => 1,
            ]);

        $resNegativeWeight->assertStatus(422)
            ->assertJsonValidationErrors(['weight_used']);

        // Attempt logging zero or negative reps and set
        $resInvalidReps = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/logs', [
                'member_id' => $member->id,
                'exercise_id' => $exercise->id,
                'weight_used' => 50,
                'reps_completed' => 0,
                'set_number' => -2,
            ]);

        $resInvalidReps->assertStatus(422)
            ->assertJsonValidationErrors(['reps_completed', 'set_number']);
    }

    public function test_trainer_can_assign_workout_plan_to_athlete(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        $plan = \App\Models\WorkoutPlan::create([
            'title' => 'Hypertrophy Power Split',
            'slug' => 'hypertrophy-power-split',
            'goal' => 'Muscle Gain',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 8,
            'days_per_week' => 4,
            'created_by' => $trainer->id,
            'is_template' => true,
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/assignments', [
                'workout_plan_id' => $plan->id,
                'member_id' => $member->id,
                'start_date' => now()->toDateString(),
                'custom_notes' => 'Focus on progressive overload on heavy compound days.',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
            ]);

        $this->assertDatabaseHas('workout_assignments', [
            'workout_plan_id' => $plan->id,
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
            'status' => 'active',
        ]);
    }

    public function test_trainer_can_create_draft_plan_with_day_organized_exercises(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');

        $ex1 = Exercise::create([
            'name' => 'Barbell Bench Press Test',
            'slug' => 'barbell-bench-press-test',
            'category' => 'Barbell',
            'muscle_group' => 'Chest',
            'equipment_needed' => 'Flat Bench',
            'difficulty' => 'intermediate',
            'is_active' => true,
        ]);

        $ex2 = Exercise::create([
            'name' => 'Barbell Back Squat Test',
            'slug' => 'barbell-back-squat-test',
            'category' => 'Barbell',
            'muscle_group' => 'Legs',
            'equipment_needed' => 'Squat Rack',
            'difficulty' => 'advanced',
            'is_active' => true,
        ]);

        $payload = [
            'title' => 'Push Pull Legs Phase 1',
            'goal' => 'Hypertrophy & Muscle Gain',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 6,
            'days_per_week' => 3,
            'description' => 'Periodized split with progressive overload.',
            'status' => 'draft',
            'exercises' => [
                [
                    'exercise_id' => $ex1->id,
                    'day_number' => 1,
                    'order_in_day' => 1,
                    'sets' => 4,
                    'reps_min' => 8,
                    'reps_max' => 10,
                    'rest_seconds' => 90,
                    'target_weight' => 70,
                    'notes' => 'Keep elbows at 45 degrees, pause 1s at chest.',
                ],
                [
                    'exercise_id' => $ex2->id,
                    'day_number' => 2,
                    'order_in_day' => 1,
                    'sets' => 5,
                    'reps_min' => 5,
                    'reps_max' => 5,
                    'rest_seconds' => 120,
                    'target_weight' => 100,
                    'notes' => 'Hit parallel depth, brace core firmly.',
                ],
            ],
        ];

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/plans', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'title' => 'Push Pull Legs Phase 1',
                    'status' => 'draft',
                    'duration_weeks' => 6,
                    'days_per_week' => 3,
                ],
            ]);

        $planId = $response->json('data.id');

        $this->assertDatabaseHas('workout_plans', [
            'id' => $planId,
            'status' => 'draft',
            'title' => 'Push Pull Legs Phase 1',
        ]);

        $this->assertDatabaseHas('workout_plan_exercises', [
            'workout_plan_id' => $planId,
            'exercise_id' => $ex1->id,
            'day_number' => 1,
            'sets' => 4,
            'rest_seconds' => 90,
        ]);

        $this->assertDatabaseHas('workout_plan_exercises', [
            'workout_plan_id' => $planId,
            'exercise_id' => $ex2->id,
            'day_number' => 2,
            'sets' => 5,
            'rest_seconds' => 120,
        ]);
    }

    public function test_trainer_can_publish_workout_plan_and_auto_assign_to_member(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        $ex = Exercise::create([
            'name' => 'Seated Cable Row Test',
            'slug' => 'seated-cable-row-test',
            'category' => 'Cable',
            'muscle_group' => 'Back',
            'equipment_needed' => 'Cable Station',
            'difficulty' => 'beginner',
            'is_active' => true,
        ]);

        $payload = [
            'title' => 'Personalized Upper Body Routine',
            'goal' => 'Athletic Performance',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 4,
            'days_per_week' => 4,
            'status' => 'published',
            'target_member_id' => $member->id,
            'exercises' => [
                [
                    'exercise_id' => $ex->id,
                    'day_number' => 1,
                    'order_in_day' => 1,
                    'sets' => 3,
                    'reps_min' => 12,
                    'reps_max' => 15,
                    'rest_seconds' => 60,
                    'notes' => 'Squeeze lats at contraction.',
                ],
            ],
        ];

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/plans', $payload);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'status' => 'published',
                    'target_member_id' => $member->id,
                ],
            ]);

        $planId = $response->json('data.id');

        // Verify assignment was created for the target member
        $this->assertDatabaseHas('workout_assignments', [
            'workout_plan_id' => $planId,
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
            'status' => 'active',
        ]);
    }

    public function test_trainer_can_update_plan_and_exercises(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');

        $plan = \App\Models\WorkoutPlan::create([
            'title' => 'Initial Strength Draft',
            'slug' => 'initial-strength-draft',
            'goal' => 'Raw Strength & Power',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 4,
            'days_per_week' => 3,
            'status' => 'draft',
            'created_by' => $trainer->id,
            'is_template' => true,
            'is_active' => true,
        ]);

        $ex = Exercise::create([
            'name' => 'Overhead Press Test',
            'slug' => 'overhead-press-test',
            'category' => 'Barbell',
            'muscle_group' => 'Shoulders',
            'equipment_needed' => 'Barbell',
            'difficulty' => 'intermediate',
            'is_active' => true,
        ]);

        $updatePayload = [
            'title' => 'Published 4-Day Strength Block',
            'status' => 'published',
            'days_per_week' => 4,
            'exercises' => [
                [
                    'exercise_id' => $ex->id,
                    'day_number' => 1,
                    'order_in_day' => 1,
                    'sets' => 4,
                    'reps_min' => 6,
                    'reps_max' => 8,
                    'rest_seconds' => 90,
                ],
            ],
        ];

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->putJson("/api/workouts/plans/{$plan->id}", $updatePayload);

        $response->assertOk()
            ->assertJson([
                'status' => 'success',
                'data' => [
                    'title' => 'Published 4-Day Strength Block',
                    'status' => 'published',
                    'days_per_week' => 4,
                ],
            ]);

        $this->assertDatabaseHas('workout_plans', [
            'id' => $plan->id,
            'title' => 'Published 4-Day Strength Block',
            'status' => 'published',
        ]);

        $this->assertDatabaseHas('workout_plan_exercises', [
            'workout_plan_id' => $plan->id,
            'exercise_id' => $ex->id,
            'day_number' => 1,
            'sets' => 4,
        ]);
    }

    public function test_member_can_view_assigned_published_workout_plan(): void
    {
        [$trainer] = $this->createUserWithRole('trainer');
        [$member, $token] = $this->createUserWithRole('member');

        $plan = \App\Models\WorkoutPlan::create([
            'title' => 'Member Specific Split',
            'slug' => 'member-specific-split',
            'goal' => 'Muscle Gain',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 6,
            'days_per_week' => 4,
            'status' => 'published',
            'target_member_id' => $member->id,
            'created_by' => $trainer->id,
            'is_template' => false,
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/workouts/plans');

        $response->assertOk()
            ->assertJsonFragment([
                'id' => $plan->id,
                'title' => 'Member Specific Split',
            ]);
    }

    public function test_trainer_can_delete_workout_plan(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');

        $plan = \App\Models\WorkoutPlan::create([
            'title' => 'Plan to be deleted',
            'slug' => 'plan-to-be-deleted',
            'goal' => 'Fat Loss',
            'difficulty_level' => 'beginner',
            'duration_weeks' => 4,
            'days_per_week' => 3,
            'status' => 'draft',
            'created_by' => $trainer->id,
            'is_template' => true,
            'is_active' => true,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/workouts/plans/{$plan->id}");

        $response->assertOk()
            ->assertJson([
                'status' => 'success',
            ]);

        $this->assertSoftDeleted('workout_plans', [
            'id' => $plan->id,
        ]);
    }

    public function test_member_without_assigned_trainer_can_log_and_view_own_workout(): void
    {
        [$member, $token] = $this->createUserWithRole('member');

        $exercise = Exercise::create([
            'name' => 'Goblet Squat',
            'slug' => 'goblet-squat',
            'category' => 'Dumbbell',
            'muscle_group' => 'Legs',
            'equipment_needed' => 'Dumbbell',
            'difficulty' => 'beginner',
            'is_active' => true,
        ]);

        // Self-service log submission should succeed
        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/logs', [
                'exercise_id' => $exercise->id,
                'logged_date' => now()->toDateString(),
                'set_number' => 1,
                'reps_completed' => 12,
                'weight_used' => 20,
                'weight_unit' => 'kg',
                'rpe' => 7,
                'notes' => 'Self-guided leg day session',
            ]);

        $response->assertStatus(201)
            ->assertJson([
                'status' => 'success',
                'message' => 'Workout set recorded.',
            ]);

        $this->assertDatabaseHas('workout_logs', [
            'member_id' => $member->id,
            'exercise_id' => $exercise->id,
            'trainer_id' => null,
            'recorded_by' => $member->id,
            'weight_used' => 20,
        ]);

        // View logs should return their self-recorded set
        $logsResponse = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/workouts/logs');

        $logsResponse->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.exercise.name', 'Goblet Squat');
    }

    public function test_member_with_assigned_trainer_cannot_self_service_log_workout(): void
    {
        [$trainer] = $this->createUserWithRole('trainer');
        [$member, $token] = $this->createUserWithRole('member');

        \App\Models\TrainerAssignment::create([
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
            'status' => 'active',
            'start_date' => now()->toDateString(),
        ]);

        $exercise = Exercise::create([
            'name' => 'Barbell Deadlift',
            'slug' => 'barbell-deadlift',
            'category' => 'Barbell',
            'muscle_group' => 'Back',
            'equipment_needed' => 'Barbell',
            'difficulty' => 'intermediate',
            'is_active' => true,
        ]);

        // Self-service log should be forbidden
        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/logs', [
                'exercise_id' => $exercise->id,
                'logged_date' => now()->toDateString(),
                'set_number' => 1,
                'reps_completed' => 5,
                'weight_used' => 100,
                'weight_unit' => 'kg',
            ]);

        $response->assertStatus(403)
            ->assertJson([
                'status' => 'error',
                'message' => 'Your training progress is managed by your assigned personal trainer. Self-service logging is disabled.',
            ]);
    }

    public function test_member_with_assigned_trainer_views_only_trainer_submitted_logs(): void
    {
        [$trainer, $trainerToken] = $this->createUserWithRole('trainer');
        [$member, $memberToken] = $this->createUserWithRole('member');

        \App\Models\TrainerAssignment::create([
            'member_id' => $member->id,
            'trainer_id' => $trainer->id,
            'status' => 'active',
            'start_date' => now()->toDateString(),
        ]);

        $exercise = Exercise::create([
            'name' => 'Overhead Press',
            'slug' => 'overhead-press',
            'category' => 'Barbell',
            'muscle_group' => 'Shoulders',
            'equipment_needed' => 'Barbell',
            'difficulty' => 'intermediate',
            'is_active' => true,
        ]);

        // 1. Trainer logs a set for the athlete
        $trainerLogRes = $this->withHeader('Authorization', "Bearer {$trainerToken}")
            ->postJson('/api/workouts/logs', [
                'member_id' => $member->id,
                'exercise_id' => $exercise->id,
                'logged_date' => now()->toDateString(),
                'set_number' => 1,
                'reps_completed' => 8,
                'weight_used' => 50,
                'weight_unit' => 'kg',
                'rpe' => 8.5,
                'notes' => 'Trainer supervised milestone set',
            ]);

        $trainerLogRes->assertStatus(201);

        // 2. Insert an old manual log without trainer_id
        \App\Models\WorkoutLog::create([
            'member_id' => $member->id,
            'exercise_id' => $exercise->id,
            'trainer_id' => null,
            'recorded_by' => $member->id,
            'logged_date' => now()->subMonths(2)->toDateString(),
            'set_number' => 1,
            'reps_completed' => 10,
            'weight_used' => 30,
            'weight_unit' => 'kg',
            'notes' => 'Old manual self-logged workout before hiring trainer',
        ]);

        // 3. Member retrieves logs -> MUST return ONLY the trainer-submitted record
        $this->app['auth']->forgetGuards();
        $memberLogsRes = $this->withHeader('Authorization', "Bearer {$memberToken}")
            ->getJson('/api/workouts/logs');

        $memberLogsRes->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.notes', 'Trainer supervised milestone set')
            ->assertJsonPath('data.0.trainer_id', $trainer->id);
    }

    public function test_member_with_active_workout_program_cannot_be_assigned_another_program(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        $planOne = \App\Models\WorkoutPlan::create([
            'title' => 'Strength Foundation 5x5',
            'slug' => 'strength-foundation-5x5',
            'goal' => 'Strength & Power',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 8,
            'days_per_week' => 3,
            'created_by' => $trainer->id,
            'is_template' => true,
            'is_active' => true,
        ]);

        $planTwo = \App\Models\WorkoutPlan::create([
            'title' => 'Hypertrophy Push-Pull-Legs',
            'slug' => 'hypertrophy-ppl',
            'goal' => 'Muscle Hypertrophy',
            'difficulty_level' => 'intermediate',
            'duration_weeks' => 12,
            'days_per_week' => 4,
            'created_by' => $trainer->id,
            'is_template' => true,
            'is_active' => true,
        ]);

        // 1. First assignment succeeds
        $firstRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/assignments', [
                'workout_plan_id' => $planOne->id,
                'member_id' => $member->id,
                'start_date' => now()->toDateString(),
            ]);
        $firstRes->assertStatus(201);
        $assignmentId = $firstRes->json('data.id');

        // 2. Second assignment while first is active MUST fail with 422
        $secondRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/assignments', [
                'workout_plan_id' => $planTwo->id,
                'member_id' => $member->id,
                'start_date' => now()->toDateString(),
            ]);
        $secondRes->assertStatus(422)
            ->assertJsonPath('status', 'error');

        $this->assertEquals(1, \App\Models\WorkoutAssignment::where('member_id', $member->id)->where('status', 'active')->count());

        // 3. Completing existing assignment allows assigning the new program
        $completeRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->patchJson("/api/workouts/assignments/{$assignmentId}/complete");
        $completeRes->assertOk();

        $thirdRes = $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/workouts/assignments', [
                'workout_plan_id' => $planTwo->id,
                'member_id' => $member->id,
                'start_date' => now()->toDateString(),
            ]);
        $thirdRes->assertStatus(201);
    }
}
