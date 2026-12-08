<?php

namespace Tests\Feature;

use App\Mail\MemberCardMail;
use App\Models\MemberProfile;
use App\Models\MembershipPlan;
use App\Models\Role;
use App\Models\Subscription;
use App\Models\User;
use App\Services\GymMailService;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class DigitalMemberCardEmailTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);
    }

    protected function actingAsStaff(string $role = 'receptionist', string $email = 'frontdesk.kombolcha@tigatgym.com'): User
    {
        $user = User::create([
            'name' => 'Kombolcha Reception',
            'email' => $email,
            'phone' => '+251911223344',
            'status' => 'active',
            'password' => Hash::make('Password123!'),
        ]);

        $roleModel = Role::where('name', $role)->firstOrFail();
        $user->roles()->attach($roleModel->id);
        $this->actingAs($user, 'sanctum');

        return $user;
    }

    public function test_pure_php_qr_png_generator_produces_valid_png_without_gd(): void
    {
        $png = GymMailService::generateQrPngBinary('TG-QR-CHECK-01');

        $this->assertNotNull($png);
        $this->assertStringStartsWith("\x89PNG\r\n\x1a\n", $png);

        $imageInfo = getimagesizefromstring($png);
        $this->assertIsArray($imageInfo);
        $this->assertSame('image/png', $imageInfo['mime']);
        $this->assertGreaterThan(100, $imageInfo[0]);
        $this->assertSame($imageInfo[0], $imageInfo[1]);
    }

    public function test_registration_sends_clean_white_digital_card_email_with_pdf_and_reception_contact(): void
    {
        Mail::fake();

        $this->actingAsStaff('receptionist', 'frontdesk.kombolcha@tigatgym.com');

        $response = $this->postJson('/api/members', [
            'name' => 'Dawit Tadesse',
            'phone' => '+251922334455',
            'email' => 'dawit.tadesse@example.com',
            'gender' => 'male',
        ]);

        $response->assertStatus(201);
        $memberCode = $response->json('member.member_code');

        Mail::assertSent(MemberCardMail::class, function (MemberCardMail $mail) use ($memberCode) {
            $html = $mail->render();
            $attachments = $mail->attachments();

            $this->assertTrue($mail->hasTo('dawit.tadesse@example.com'));
            $this->assertStringStartsWith('data:image/png;base64,', $mail->qrCodeDataUri);
            $this->assertNotEmpty($mail->qrPngBinary);
            $this->assertStringStartsWith("%PDF-", (string) $mail->cardPdfBinary);
            $this->assertCount(1, $attachments);

            // Clean white background digital card styling & live member details
            $this->assertStringContainsString('background-color: #ffffff', $html);
            $this->assertStringContainsString('DIGITAL QR PASS', $html);
            $this->assertStringContainsString('Dawit Tadesse', $html);
            $this->assertStringContainsString($memberCode, $html);
            $this->assertStringContainsString('data:image/png;base64,', $html);
            $this->assertStringContainsString('Kombolcha, Ethiopia', $html);
            $this->assertStringContainsString('frontdesk.kombolcha@tigatgym.com', $html);
            $this->assertStringNotContainsString('Addis Ababa', $html);
            $this->assertStringNotContainsString('support@tigatgym.com', $html);

            return true;
        });
    }

    public function test_resend_card_email_includes_active_membership_plan_label(): void
    {
        Mail::fake();

        $this->actingAsStaff('admin', 'admin@tigatgym.com');

        $memberRole = Role::where('name', 'member')->firstOrFail();
        $memberUser = User::create([
            'name' => 'Hanna Bekele',
            'email' => 'hanna.bekele@example.com',
            'phone' => '+251933445566',
            'status' => 'active',
            'password' => Hash::make('Password123!'),
        ]);
        $memberUser->roles()->attach($memberRole->id);

        $profile = MemberProfile::create([
            'user_id' => $memberUser->id,
            'member_code' => 'TG-0420',
            'qr_code_token' => 'QR-HANNA-0420',
            'gender' => 'female',
            'joined_at' => now(),
        ]);

        $plan = MembershipPlan::create([
            'name' => 'VIP Unlimited',
            'slug' => 'vip-unlimited',
            'description' => 'Full gym & class access',
            'duration_type' => 'months',
            'duration_value' => 1,
            'price' => 2500,
            'currency' => 'ETB',
            'is_active' => true,
        ]);

        Subscription::create([
            'member_id' => $memberUser->id,
            'membership_plan_id' => $plan->id,
            'subscription_number' => 'SUB-0420',
            'start_date' => now()->toDateString(),
            'end_date' => now()->addMonth()->toDateString(),
            'status' => 'active',
            'price' => 2500,
            'discount' => 0,
            'total_amount' => 2500,
            'currency' => 'ETB',
        ]);

        $response = $this->postJson("/api/members/{$profile->id}/send-card-email");
        $response->assertOk();

        Mail::assertSent(MemberCardMail::class, function (MemberCardMail $mail) {
            $html = $mail->render();
            $this->assertSame('VIP Unlimited', $mail->planName);
            $this->assertStringContainsString('VIP Unlimited', $html);

            return true;
        });
    }
}
