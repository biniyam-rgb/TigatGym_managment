<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Role;
use App\Models\TrainerAssignment;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthorizationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    protected function createUserWithRole(string $role, array $attributes = []): array
    {
        $user = User::create(array_merge([
            'name' => ucfirst($role) . ' User',
            'email' => $role . '_' . uniqid() . '@example.com',
            'phone' => '+251911' . rand(100000, 999999),
            'status' => 'active',
            'password' => Hash::make('Password123!'),
        ], $attributes));

        $roleModel = Role::where('name', $role)->firstOrFail();
        $user->roles()->attach($roleModel->id);

        $token = $user->createToken('auth_token')->plainTextToken;

        return [$user, $token];
    }

    public function test_owner_can_access_audit_logs(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');

        AuditLog::create([
            'user_id' => $owner->id,
            'action' => 'test.action',
            'ip_address' => '127.0.0.1',
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs');

        $response->assertStatus(200)
            ->assertJsonStructure(['data', 'total']);
    }

    public function test_owner_audit_logs_default_to_ten_per_page(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');

        for ($i = 1; $i <= 15; $i++) {
            AuditLog::create([
                'user_id' => $owner->id,
                'action' => "test.action.{$i}",
                'ip_address' => '127.0.0.1',
            ]);
        }

        $page1 = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs');

        $page1->assertStatus(200)
            ->assertJsonPath('per_page', 10)
            ->assertJsonPath('total', 15)
            ->assertJsonPath('last_page', 2)
            ->assertJsonCount(10, 'data');

        $page2 = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs?page=2');

        $page2->assertStatus(200)
            ->assertJsonPath('current_page', 2)
            ->assertJsonCount(5, 'data');
    }

    public function test_owner_audit_logs_return_summary_metrics_and_date_filter(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');

        AuditLog::create(['user_id' => $owner->id, 'action' => 'auth.login_success', 'ip_address' => '127.0.0.1']);
        AuditLog::create(['user_id' => $owner->id, 'action' => 'auth.login_failed', 'ip_address' => '127.0.0.1']);
        AuditLog::create(['user_id' => $owner->id, 'action' => 'member.created', 'ip_address' => '127.0.0.1']);
        AuditLog::create(['user_id' => $owner->id, 'action' => 'payment.recorded', 'ip_address' => '127.0.0.1']);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs?date_range=7d');

        $response->assertStatus(200)
            ->assertJsonPath('summary.total_activities', 4)
            ->assertJsonPath('summary.login_events', 2)
            ->assertJsonPath('summary.system_actions', 2)
            ->assertJsonPath('summary.failed_events', 1)
            ->assertJsonPath('summary.success_rate', 75);
    }

    public function test_owner_audit_logs_support_unified_search_and_category_filter(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');
        [$member] = $this->createUserWithRole('member');
        $member->update(['name' => 'Yonas Kebede', 'email' => 'yonas.kebede@example.com']);

        AuditLog::create(['user_id' => $owner->id, 'action' => 'auth.login_success', 'ip_address' => '10.0.0.5']);
        AuditLog::create(['user_id' => $member->id, 'action' => 'auth.login_failed', 'ip_address' => '192.168.1.44']);
        AuditLog::create(['user_id' => $member->id, 'action' => 'member.created', 'ip_address' => '192.168.1.44']);

        $byActor = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs?search=Yonas');

        $byActor->assertStatus(200)
            ->assertJsonPath('total', 2);

        $byIpAndCategory = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs?search=192.168.1.44&category=failed');

        $byIpAndCategory->assertStatus(200)
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.action', 'auth.login_failed')
            ->assertJsonPath('summary.total_activities', 2);
    }

    public function test_admin_cannot_access_owner_exclusive_audit_logs(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson('/api/audit-logs');

        $response->assertStatus(403);
    }

    public function test_admin_cannot_promote_user_to_owner(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');
        [$targetUser] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/users/{$targetUser->id}/roles", [
                'role' => 'owner',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_cannot_create_admin_account(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/users', [
                'name' => 'Subordinate Admin',
                'email' => 'subadmin@tigatgym.com',
                'password' => 'Password123!',
                'role' => 'admin',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_cannot_promote_user_to_admin(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');
        [$targetUser] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/users/{$targetUser->id}/roles", [
                'role' => 'admin',
            ]);

        $response->assertStatus(403);
    }

    public function test_owner_can_create_admin_account(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/users', [
                'name' => 'New Facility Admin',
                'email' => 'newadmin_' . uniqid() . '@tigatgym.com',
                'password' => 'Password123!',
                'role' => 'admin',
                'desk_station' => 'Operations Management',
                'employee_id_number' => 'TG-ADM-002',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('user.name', 'New Facility Admin')
            ->assertJsonPath('user.desk_station', 'Operations Management')
            ->assertJsonPath('user.employee_id_number', 'TG-ADM-002');
    }

    public function test_admin_can_create_receptionist_with_duty_credentials(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/users', [
                'name' => 'Sara Receptionist',
                'email' => 'sara_' . uniqid() . '@tigatgym.com',
                'password' => 'Password123!',
                'role' => 'receptionist',
                'work_shift' => 'Morning Shift (6:00 AM – 2:00 PM)',
                'desk_station' => 'Main Front Desk & Admissions',
                'emergency_contact' => 'Dawit Kebede (+251911000111)',
                'employee_id_number' => 'TG-REC-005',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('user.name', 'Sara Receptionist')
            ->assertJsonPath('user.work_shift', 'Morning Shift (6:00 AM – 2:00 PM)')
            ->assertJsonPath('user.desk_station', 'Main Front Desk & Admissions')
            ->assertJsonPath('user.employee_id_number', 'TG-REC-005');
    }

    public function test_admin_can_create_trainer_with_coaching_credentials(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson('/api/users', [
                'name' => 'Coach Yohannes',
                'email' => 'coach_' . uniqid() . '@tigatgym.com',
                'password' => 'Password123!',
                'role' => 'trainer',
                'specialization' => 'Strength & Conditioning',
                'certifications' => 'ACE Certified, CPR/AED',
                'hourly_rate' => 450.00,
                'bio' => 'Experienced Olympic weightlifting and functional strength trainer.',
            ]);

        $response->assertStatus(201)
            ->assertJsonPath('user.name', 'Coach Yohannes')
            ->assertJsonPath('user.trainer_profile.specialization', 'Strength & Conditioning')
            ->assertJsonPath('user.trainer_profile.certifications', 'ACE Certified, CPR/AED');
    }

    public function test_admin_cannot_modify_owner_account(): void
    {
        [$admin, $token] = $this->createUserWithRole('admin');
        [$owner] = $this->createUserWithRole('owner');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->putJson("/api/users/{$owner->id}", [
                'name' => 'Hacked Owner Name',
            ]);

        $response->assertStatus(403);
    }

    public function test_receptionist_cannot_manage_system_roles(): void
    {
        [$receptionist, $token] = $this->createUserWithRole('receptionist');
        [$member] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/users/{$member->id}/roles", [
                'role' => 'trainer',
            ]);

        $response->assertStatus(403);
    }

    public function test_member_cannot_view_another_members_profile(): void
    {
        [$memberA, $tokenA] = $this->createUserWithRole('member');
        [$memberB] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $tokenA)
            ->getJson("/api/users/{$memberB->id}");

        $response->assertStatus(403);
    }

    public function test_member_can_view_their_own_profile(): void
    {
        [$member, $token] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson("/api/users/{$member->id}");

        $response->assertStatus(200)
            ->assertJsonPath('user.id', $member->id);
    }

    public function test_member_cannot_modify_their_own_status(): void
    {
        [$member, $token] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->putJson("/api/users/{$member->id}", [
                'status' => 'inactive',
            ]);

        $response->assertStatus(403);
    }

    public function test_trainer_cannot_view_unassigned_member_details(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson("/api/users/{$member->id}");

        $response->assertStatus(403);
    }

    public function test_trainer_can_view_assigned_member_details(): void
    {
        [$trainer, $token] = $this->createUserWithRole('trainer');
        [$member] = $this->createUserWithRole('member');

        // Assign member to trainer
        TrainerAssignment::create([
            'trainer_id' => $trainer->id,
            'member_id' => $member->id,
            'status' => 'active',
            'start_date' => now()->toDateString(),
        ]);

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->getJson("/api/users/{$member->id}");

        $response->assertStatus(200)
            ->assertJsonPath('user.id', $member->id);
    }

    public function test_cannot_assign_unknown_role(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');
        [$member] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/users/{$member->id}/roles", [
                'role' => 'super_hacker',
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['role']);
    }

    public function test_cannot_assign_duplicate_role(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');
        [$member] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->postJson("/api/users/{$member->id}/roles", [
                'role' => 'member',
            ]);

        $response->assertStatus(422)
            ->assertJson(['message' => 'User already has this role assigned.']);
    }

    public function test_last_active_owner_cannot_be_deleted(): void
    {
        [$owner, $token] = $this->createUserWithRole('owner');

        // Ensure there is only 1 active owner
        $this->assertEquals(1, User::role('owner')->where('status', 'active')->count());

        // Attempt to delete this owner
        $response = $this->withHeader('Authorization', 'Bearer ' . $token)
            ->deleteJson("/api/users/{$owner->id}");

        $response->assertStatus(403);
        $this->assertDatabaseHas('users', ['id' => $owner->id, 'deleted_at' => null]);
    }

    public function test_last_active_owner_cannot_be_deactivated(): void
    {
        [$ownerA, $tokenA] = $this->createUserWithRole('owner');
        [$ownerB, $tokenB] = $this->createUserWithRole('owner');

        // Initially 2 owners
        $this->assertEquals(2, User::role('owner')->where('status', 'active')->count());

        // Deactivate ownerB
        $deactivateBResponse = $this->withHeader('Authorization', 'Bearer ' . $tokenA)
            ->putJson("/api/users/{$ownerB->id}", [
                'status' => 'inactive',
            ]);
        $deactivateBResponse->assertStatus(200);

        // Now ownerA is the only active owner
        $this->assertEquals(1, User::role('owner')->where('status', 'active')->count());

        // Another request trying to deactivate ownerA should be rejected
        $deactivateLastResponse = $this->withHeader('Authorization', 'Bearer ' . $tokenA)
            ->putJson("/api/users/{$ownerA->id}", [
                'status' => 'inactive',
            ]);

        $responseStatus = $deactivateLastResponse->status();
        $this->assertEquals(403, $responseStatus);
    }
}
