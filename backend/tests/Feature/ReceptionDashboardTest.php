<?php

namespace Tests\Feature;

use App\Models\AttendanceRecord;
use App\Models\AuditLog;
use App\Models\FitnessClass;
use App\Models\MemberProfile;
use App\Models\MembershipPlan;
use App\Models\Payment;
use App\Models\Role;
use App\Models\Subscription;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ReceptionDashboardTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Carbon::setTestNow(Carbon::today()->setHour(14)->setMinute(0));
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        parent::tearDown();
    }

    private function createRole(string $name): Role
    {
        return Role::firstOrCreate(['name' => $name], ['display_name' => ucfirst($name), 'description' => ucfirst($name)]);
    }

    private function createUserWithRole(string $roleName): array
    {
        $role = $this->createRole($roleName);
        $user = User::factory()->create(['status' => 'active']);
        $user->roles()->attach($role->id);
        $token = $user->createToken('test-token')->plainTextToken;

        return [$user, $token];
    }

    public function test_receptionist_can_fetch_reception_dashboard(): void
    {
        [$receptionist, $token] = $this->createUserWithRole('receptionist');

        // Create some sample data
        [$member, ] = $this->createUserWithRole('member');
        MemberProfile::create([
            'user_id' => $member->id,
            'member_code' => 'TG-2001',
            'qr_code_token' => 'TIGAT-TEST-TOKEN',
        ]);

        $plan = MembershipPlan::create([
            'name' => 'Monthly Standard',
            'duration_type' => 'month',
            'duration_value' => 1,
            'price' => 1500,
            'currency' => 'ETB',
            'is_active' => true,
        ]);

        Subscription::create([
            'member_id' => $member->id,
            'membership_plan_id' => $plan->id,
            'subscription_number' => 'SUB-2001',
            'start_date' => Carbon::today()->subDays(10),
            'end_date' => Carbon::today()->addDays(3), // Expiring in 3 days
            'status' => 'active',
            'price' => 1500,
            'total_amount' => 1500,
            'currency' => 'ETB',
        ]);

        AttendanceRecord::create([
            'member_id' => $member->id,
            'check_in_time' => Carbon::now()->subMinutes(20),
            'method' => 'qr_code',
            'status' => 'admitted',
            'verified_by' => $receptionist->id,
        ]);

        [$trainer, ] = $this->createUserWithRole('trainer');
        FitnessClass::create([
            'name' => 'Morning HIIT',
            'slug' => 'morning-hiit',
            'trainer_id' => $trainer->id,
            'capacity' => 20,
            'start_time' => Carbon::today()->setHour(9)->setMinute(0),
            'end_time' => Carbon::today()->setHour(10)->setMinute(0),
            'price' => 200,
            'currency' => 'ETB',
            'status' => 'scheduled',
        ]);

        Payment::create([
            'payment_number' => 'PAY-2001',
            'user_id' => $member->id,
            'amount' => 1500,
            'currency' => 'ETB',
            'payment_method' => 'cash',
            'payment_type' => 'membership_subscription',
            'status' => 'completed',
            'paid_at' => Carbon::now(),
            'recorded_by' => $receptionist->id,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/reception/dashboard');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'status',
                'data' => [
                    'stats' => [
                        'active_members',
                        'today_check_ins',
                        'expected_members',
                        'expiring_memberships',
                        'currently_inside',
                        'capacity_limit',
                    ],
                    'recent_check_ins',
                    'membership_alerts',
                    'today_activities',
                    'today_classes',
                    'notifications',
                    'receptionist' => [
                        'name',
                        'role',
                        'current_date',
                    ],
                ],
            ]);

        $data = $response->json('data');
        $this->assertEquals(1, $data['stats']['active_members']);
        $this->assertEquals(1, $data['stats']['today_check_ins']);
        $this->assertEquals(1, $data['stats']['expiring_memberships']);
        $this->assertNotEmpty($data['recent_check_ins']);
        $this->assertNotEmpty($data['membership_alerts']);
        $this->assertNotEmpty($data['today_classes']);
    }

    public function test_admin_can_also_access_reception_dashboard(): void
    {
        [, $adminToken] = $this->createUserWithRole('admin');

        $response = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->getJson('/api/reception/dashboard');

        $response->assertStatus(200);
    }

    public function test_member_is_forbidden_from_reception_dashboard(): void
    {
        [, $memberToken] = $this->createUserWithRole('member');

        $response = $this->withHeader('Authorization', "Bearer {$memberToken}")
            ->getJson('/api/reception/dashboard');

        $response->assertStatus(403);
    }

    public function test_unauthenticated_user_cannot_access_reception_dashboard(): void
    {
        $response = $this->getJson('/api/reception/dashboard');

        $response->assertStatus(401);
    }

    public function test_receptionist_activities_are_notified_to_admin(): void
    {
        [$receptionist, ] = $this->createUserWithRole('receptionist');
        [, $adminToken] = $this->createUserWithRole('admin');

        // Receptionist performs an action recorded in audit_logs
        AuditLog::create([
            'user_id' => $receptionist->id,
            'action' => 'attendance.check_in',
            'notes' => 'Admitted Dawit Haile (TG-0005) via QR scanner',
            'ip_address' => '127.0.0.1',
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->getJson('/api/reception/dashboard?refresh=1');

        $response->assertStatus(200);
        $activities = $response->json('data.activity_notifications');
        $this->assertNotEmpty($activities);
        $this->assertEquals('reception_activity', $activities[0]['type']);
        $this->assertEquals($receptionist->name, $activities[0]['actor_name']);
        $this->assertStringContainsString('Admitted Dawit Haile', $activities[0]['message']);
    }

    public function test_admin_activities_are_notified_to_owner(): void
    {
        [$admin, ] = $this->createUserWithRole('admin');
        [, $ownerToken] = $this->createUserWithRole('owner');

        // Admin performs an action recorded in audit_logs
        AuditLog::create([
            'user_id' => $admin->id,
            'action' => 'member.suspended',
            'notes' => 'Suspended member Abel (TG-0013): Safety policy breach',
            'ip_address' => '127.0.0.1',
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$ownerToken}")
            ->getJson('/api/reception/dashboard?refresh=1');

        $response->assertStatus(200);
        $activities = $response->json('data.activity_notifications');
        $this->assertNotEmpty($activities);
        $this->assertEquals('admin_activity', $activities[0]['type']);
        $this->assertEquals($admin->name, $activities[0]['actor_name']);
        $this->assertStringContainsString('Suspended member Abel', $activities[0]['message']);
    }

    public function test_owner_dashboard_tracks_expiring_memberships_and_attendance_drops(): void
    {
        [$receptionist, ] = $this->createUserWithRole('receptionist');
        [, $ownerToken] = $this->createUserWithRole('owner');

        $plan = MembershipPlan::create([
            'name' => 'Gold Retention Plan',
            'duration_type' => 'month',
            'duration_value' => 1,
            'price' => 2200,
            'currency' => 'ETB',
            'is_active' => true,
        ]);

        // 1. Active member who checked in regularly 15-22 days ago, then dropped to 0 visits
        [$dropMember, ] = $this->createUserWithRole('member');
        MemberProfile::create([
            'user_id' => $dropMember->id,
            'member_code' => 'TG-9001',
            'qr_code_token' => 'QR-DROP-9001',
            'joined_at' => Carbon::today()->subDays(30),
        ]);
        Subscription::create([
            'member_id' => $dropMember->id,
            'membership_plan_id' => $plan->id,
            'subscription_number' => 'SUB-9001',
            'start_date' => Carbon::today()->subDays(25),
            'end_date' => Carbon::today()->addDays(20),
            'status' => 'active',
            'price' => 2200,
            'total_amount' => 2200,
            'currency' => 'ETB',
        ]);
        foreach ([16, 18, 21] as $daysAgo) {
            AttendanceRecord::create([
                'member_id' => $dropMember->id,
                'check_in_time' => Carbon::today()->subDays($daysAgo)->setHour(9),
                'method' => 'qr_code',
                'status' => 'admitted',
                'verified_by' => $receptionist->id,
            ]);
        }

        // 2. Active member expiring in 4 days who visited regularly recently
        [$expiringMember, ] = $this->createUserWithRole('member');
        MemberProfile::create([
            'user_id' => $expiringMember->id,
            'member_code' => 'TG-9002',
            'qr_code_token' => 'QR-EXP-9002',
            'joined_at' => Carbon::today()->subDays(28),
        ]);
        Subscription::create([
            'member_id' => $expiringMember->id,
            'membership_plan_id' => $plan->id,
            'subscription_number' => 'SUB-9002',
            'start_date' => Carbon::today()->subDays(26),
            'end_date' => Carbon::today()->addDays(4),
            'status' => 'active',
            'price' => 2200,
            'total_amount' => 2200,
            'currency' => 'ETB',
        ]);
        AttendanceRecord::create([
            'member_id' => $expiringMember->id,
            'check_in_time' => Carbon::today()->subDays(1)->setHour(10),
            'method' => 'qr_code',
            'status' => 'admitted',
            'verified_by' => $receptionist->id,
        ]);

        $response = $this->withHeader('Authorization', "Bearer {$ownerToken}")
            ->getJson('/api/reception/dashboard?refresh=1');

        $response->assertStatus(200);
        $retention = $response->json('data.retention');

        $this->assertSame(1, $retention['expiring_count']);
        $this->assertSame(1, $retention['attendance_drop_count']);
        $this->assertSame(2, $retention['at_risk_total']);
        $this->assertSame('TG-9001', $retention['attendance_drops'][0]['member_code']);
        $this->assertSame('attendance_drop', $retention['attendance_drops'][0]['risk_type']);
        $this->assertSame(3, $retention['attendance_drops'][0]['prior_visits']);
        $this->assertSame(0, $retention['attendance_drops'][0]['recent_visits']);
        $this->assertSame('0 visits in last 14 days (had 3 before)', $retention['attendance_drops'][0]['risk_label']);
        $this->assertSame('TG-9002', $retention['expiring_members'][0]['member_code']);
        $this->assertSame('4 days left', $retention['expiring_members'][0]['status_label']);
    }
}
