<?php

namespace Tests\Feature;

use App\Models\ClassBooking;
use App\Models\Equipment;
use App\Models\FitnessClass;
use App\Models\MemberProfile;
use App\Models\MembershipPlan;
use App\Models\Role;
use App\Models\TrainerProfile;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicLandingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::parse('2026-12-02 10:00:00'));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function createUserWithRole(string $roleName, array $overrides = []): User
    {
        $role = Role::firstOrCreate(
            ['name' => $roleName],
            ['display_name' => ucfirst($roleName), 'description' => ucfirst($roleName)]
        );

        $user = User::factory()->create(array_merge([
            'status' => 'active',
        ], $overrides));

        $user->roles()->attach($role->id);

        return $user;
    }

    public function test_public_landing_endpoint_returns_active_plans_classes_and_sanitized_public_data(): void
    {
        $trainer = $this->createUserWithRole('trainer', [
            'name' => 'Coach Dawit',
            'email' => 'secret-coach@tigatgym.com',
            'phone' => '+251911888888',
            'avatar' => '/storage/avatars/coach-dawit.jpg',
        ]);

        TrainerProfile::create([
            'user_id' => $trainer->id,
            'trainer_code' => 'TR-PRIV-99',
            'specialization' => 'Strength & Conditioning',
            'bio' => 'Certified coach specializing in athletic power.',
            'monthly_fee' => 2500,
            'hourly_rate' => 500,
            'commission_rate' => 20,
            'is_available' => true,
        ]);

        $member = $this->createUserWithRole('member', [
            'name' => 'Private Member Name',
            'email' => 'private-member@example.com',
            'phone' => '+251911777777',
        ]);

        MemberProfile::create([
            'user_id' => $member->id,
            'member_code' => 'TG-PRIV-001',
            'qr_code_token' => 'SECRET-QR-TOKEN-123',
        ]);

        // Active & inactive membership plans
        MembershipPlan::create([
            'name' => 'Monthly Standard',
            'slug' => 'monthly-standard',
            'description' => 'Full all-day access.',
            'price' => 2500,
            'currency' => 'ETB',
            'duration_type' => 'month',
            'duration_value' => 1,
            'access_hours_type' => 'all_day',
            'has_trainer_access' => false,
            'has_class_access' => false,
            'is_active' => true,
        ]);

        MembershipPlan::create([
            'name' => 'Hidden Retired Plan',
            'slug' => 'hidden-retired-plan',
            'description' => 'Should not appear publicly.',
            'price' => 999,
            'currency' => 'ETB',
            'duration_type' => 'month',
            'duration_value' => 1,
            'is_active' => false,
        ]);

        // Upcoming class, cancelled class, and old non-recurring completed class
        $upcomingClass = FitnessClass::create([
            'name' => 'Tigat Evening HIIT',
            'slug' => 'tigat-evening-hiit',
            'description' => 'Athletic conditioning session.',
            'trainer_id' => $trainer->id,
            'room' => 'Studio A',
            'capacity' => 20,
            'start_time' => Carbon::now()->addHours(6),
            'end_time' => Carbon::now()->addHours(7),
            'recurrence' => 'none',
            'status' => 'scheduled',
            'price' => 0,
            'currency' => 'ETB',
        ]);

        FitnessClass::create([
            'name' => 'Cancelled Spin Class',
            'slug' => 'cancelled-spin-class',
            'trainer_id' => $trainer->id,
            'room' => 'Spin Room',
            'capacity' => 15,
            'start_time' => Carbon::now()->addHours(8),
            'end_time' => Carbon::now()->addHours(9),
            'recurrence' => 'none',
            'status' => 'cancelled',
            'price' => 100,
            'currency' => 'ETB',
        ]);

        FitnessClass::create([
            'name' => 'Past Finished Workshop',
            'slug' => 'past-finished-workshop',
            'trainer_id' => $trainer->id,
            'room' => 'Main Floor',
            'capacity' => 15,
            'start_time' => Carbon::now()->subHours(5),
            'end_time' => Carbon::now()->subHours(4),
            'recurrence' => 'none',
            'status' => 'completed',
            'price' => 100,
            'currency' => 'ETB',
        ]);

        ClassBooking::create([
            'fitness_class_id' => $upcomingClass->id,
            'member_id' => $member->id,
            'status' => 'reserved',
            'booking_time' => Carbon::now()->subHour(),
        ]);

        Equipment::create([
            'equipment_code' => 'EQ-SECRET-99',
            'name' => 'Power Rack Pro',
            'category' => 'free_weights',
            'status' => 'operational',
            'location_area' => 'Power Zone',
            'purchase_cost' => 185000,
            'maintenance_notes' => 'Internal service cost note',
        ]);

        $response = $this->getJson('/api/public/landing');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success')
            ->assertJsonCount(1, 'data.membership_plans')
            ->assertJsonPath('data.membership_plans.0.name', 'Monthly Standard')
            ->assertJsonCount(1, 'data.fitness_classes')
            ->assertJsonPath('data.fitness_classes.0.name', 'Tigat Evening HIIT')
            ->assertJsonPath('data.fitness_classes.0.spots_remaining', 19)
            ->assertJsonPath('data.fitness_classes.0.trainer_name', 'Coach Dawit')
            ->assertJsonCount(1, 'data.trainers')
            ->assertJsonPath('data.trainers.0.name', 'Coach Dawit')
            ->assertJsonPath('data.trainers.0.avatar', rtrim(config('app.url'), '/') . '/storage/avatars/coach-dawit.jpg')
            ->assertJsonPath('data.facilities.operational_equipment_count', 1)
            ->assertJsonPath('data.facilities.training_zones_count', 1)
            ->assertJsonPath('data.contact.address', 'Beside Wollo University, Kombolcha, Ethiopia');

        $rawContent = $response->getContent();

        // Ensure sensitive member, trainer, booking, and equipment fields are NEVER exposed
        $this->assertStringNotContainsString('Private Member Name', $rawContent);
        $this->assertStringNotContainsString('private-member@example.com', $rawContent);
        $this->assertStringNotContainsString('SECRET-QR-TOKEN-123', $rawContent);
        $this->assertStringNotContainsString('secret-coach@tigatgym.com', $rawContent);
        $this->assertStringNotContainsString('+251911888888', $rawContent);
        $this->assertStringNotContainsString('TR-PRIV-99', $rawContent);
        $this->assertStringNotContainsString('monthly_fee', $rawContent);
        $this->assertStringNotContainsString('hourly_rate', $rawContent);
        $this->assertStringNotContainsString('commission_rate', $rawContent);
        $this->assertStringNotContainsString('EQ-SECRET-99', $rawContent);
        $this->assertStringNotContainsString('Internal service cost note', $rawContent);
        $this->assertStringNotContainsString('purchase_cost', $rawContent);
    }

    public function test_public_landing_excludes_inactive_or_unavailable_trainers(): void
    {
        $inactiveTrainer = $this->createUserWithRole('trainer', [
            'name' => 'Inactive Coach',
            'status' => 'inactive',
        ]);

        TrainerProfile::create([
            'user_id' => $inactiveTrainer->id,
            'trainer_code' => 'TR-INACT-01',
            'specialization' => 'Cardio',
            'is_available' => true,
        ]);

        $unavailableTrainer = $this->createUserWithRole('trainer', [
            'name' => 'Unavailable Coach',
            'status' => 'active',
        ]);

        TrainerProfile::create([
            'user_id' => $unavailableTrainer->id,
            'trainer_code' => 'TR-UNAV-02',
            'specialization' => 'Yoga',
            'is_available' => false,
        ]);

        $response = $this->getJson('/api/public/landing');

        $response->assertStatus(200)
            ->assertJsonCount(0, 'data.trainers');
    }

    public function test_public_landing_uses_active_receptionist_email_for_contact(): void
    {
        $this->createUserWithRole('receptionist', [
            'name' => 'Inactive Reception',
            'email' => 'inactive-desk@tigatgym.com',
            'status' => 'inactive',
        ]);

        $this->createUserWithRole('receptionist', [
            'name' => 'Biniyam Receptionist',
            'email' => 'desk.biniyam@tigatgym.com',
            'status' => 'active',
        ]);

        $response = $this->getJson('/api/public/landing');

        $response->assertStatus(200)
            ->assertJsonPath('data.contact.email', 'desk.biniyam@tigatgym.com');
    }
}
