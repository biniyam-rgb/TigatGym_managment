<?php

namespace Tests\Feature;

use App\Mail\MemberAbsenceReminderMail;
use App\Models\AttendanceRecord;
use App\Models\MemberProfile;
use App\Models\MembershipPlan;
use App\Models\Role;
use App\Models\Subscription;
use App\Models\User;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class MemberAbsenceReminderEmailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    private function createActiveMemberWithPlan(string $name, string $email, string $code, int $joinedDaysAgo, ?MembershipPlan $plan = null): array
    {
        $user = User::create([
            'name' => $name,
            'email' => $email,
            'phone' => '+251911' . str_pad((string) random_int(100000, 999999), 6, '0', STR_PAD_LEFT),
            'status' => 'active',
            'password' => Hash::make('Password123!'),
        ]);

        $memberRole = Role::where('name', 'member')->firstOrFail();
        $user->roles()->attach($memberRole->id);

        $profile = MemberProfile::create([
            'user_id' => $user->id,
            'member_code' => $code,
            'qr_code_token' => "QR-{$code}",
            'joined_at' => now()->subDays($joinedDaysAgo),
        ]);

        $plan ??= MembershipPlan::create([
            'name' => 'Monthly Standard',
            'slug' => 'monthly-standard-' . uniqid(),
            'price' => 1500,
            'currency' => 'ETB',
            'duration_type' => 'month',
            'duration_value' => 1,
            'is_active' => true,
        ]);

        Subscription::create([
            'member_id' => $user->id,
            'membership_plan_id' => $plan->id,
            'subscription_number' => 'SUB-' . str_pad((string) random_int(100, 9999), 4, '0', STR_PAD_LEFT),
            'start_date' => now()->subDays($joinedDaysAgo)->toDateString(),
            'end_date' => now()->addDays(20)->toDateString(),
            'status' => 'active',
            'price' => $plan->price,
            'discount' => 0,
            'total_amount' => $plan->price,
            'currency' => 'ETB',
        ]);

        return [$user, $profile, $plan];
    }

    public function test_console_command_emails_members_absent_at_least_seven_days_and_respects_cooldown(): void
    {
        Mail::fake();

        $plan = MembershipPlan::create([
            'name' => 'Monthly Standard',
            'slug' => 'monthly-standard',
            'price' => 1500,
            'currency' => 'ETB',
            'duration_type' => 'month',
            'duration_value' => 1,
            'is_active' => true,
        ]);

        // 1. Eligible: last visited 10 days ago
        [$absentUser, $absentProfile] = $this->createActiveMemberWithPlan('Absent Member', 'absent@example.com', 'TG-8001', 20, $plan);
        AttendanceRecord::create([
            'member_id' => $absentUser->id,
            'check_in_time' => now()->subDays(10),
            'method' => 'qr_scan',
            'status' => 'admitted',
        ]);

        // 2. Eligible: joined 9 days ago with 0 check-ins
        [$neverUser, $neverProfile] = $this->createActiveMemberWithPlan('Never Visited', 'never@example.com', 'TG-8002', 9, $plan);

        // 3. NOT eligible: visited 2 days ago
        [$recentUser] = $this->createActiveMemberWithPlan('Regular Member', 'regular@example.com', 'TG-8003', 20, $plan);
        AttendanceRecord::create([
            'member_id' => $recentUser->id,
            'check_in_time' => now()->subDays(2),
            'method' => 'qr_scan',
            'status' => 'admitted',
        ]);

        // 4. NOT eligible: placeholder system email
        [$placeholderUser] = $this->createActiveMemberWithPlan('No Email Member', 'tg8004@members.tigatgym.com', 'TG-8004', 15, $plan);
        AttendanceRecord::create([
            'member_id' => $placeholderUser->id,
            'check_in_time' => now()->subDays(12),
            'method' => 'qr_scan',
            'status' => 'admitted',
        ]);

        Artisan::call('attendance:send-absence-reminders');

        Mail::assertSent(MemberAbsenceReminderMail::class, 2);
        Mail::assertSent(MemberAbsenceReminderMail::class, fn ($mail) => $mail->hasTo('absent@example.com') && $mail->daysAbsent >= 10);
        Mail::assertSent(MemberAbsenceReminderMail::class, fn ($mail) => $mail->hasTo('never@example.com') && $mail->daysAbsent === null);
        Mail::assertNotSent(MemberAbsenceReminderMail::class, fn ($mail) => $mail->hasTo('regular@example.com'));

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'member.absence_reminder_sent',
            'auditable_id' => $absentProfile->id,
        ]);
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'member.absence_reminder_sent',
            'auditable_id' => $neverProfile->id,
        ]);

        // Second run within cooldown must send 0 duplicate emails
        Artisan::call('attendance:send-absence-reminders');
        Mail::assertSent(MemberAbsenceReminderMail::class, 2);
    }

    public function test_staff_can_manually_send_visit_reminder_email_to_specific_member(): void
    {
        Mail::fake();

        $owner = User::create([
            'name' => 'Gym Owner',
            'email' => 'owner.absence@tigatgym.com',
            'phone' => '+251911000010',
            'status' => 'active',
            'password' => Hash::make('Password123!'),
        ]);
        $ownerRole = Role::where('name', 'owner')->firstOrFail();
        $owner->roles()->attach($ownerRole->id);
        $this->actingAs($owner, 'sanctum');

        [$memberUser, $profile] = $this->createActiveMemberWithPlan('Targeted Member', 'target.absent@example.com', 'TG-8099', 15);
        AttendanceRecord::create([
            'member_id' => $memberUser->id,
            'check_in_time' => now()->subDays(11),
            'method' => 'qr_scan',
            'status' => 'admitted',
        ]);

        $response = $this->postJson("/api/members/{$profile->id}/send-absence-reminder");

        $response->assertStatus(200)
            ->assertJsonPath('status', 'success');

        Mail::assertSent(MemberAbsenceReminderMail::class, function ($mail) {
            return $mail->hasTo('target.absent@example.com') && $mail->daysAbsent >= 11;
        });
    }
}
