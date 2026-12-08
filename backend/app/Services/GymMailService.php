<?php

namespace App\Services;

use App\Mail\MemberCardMail;
use App\Mail\PaymentReceiptMail;
use App\Models\MemberProfile;
use App\Models\Payment;
use App\Models\User;
use Carbon\Carbon;
use chillerlan\QRCode\QRCode;
use chillerlan\QRCode\QROptions;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class GymMailService
{
    /**
     * Resolve public/support gym contact details with the active receptionist email as default.
     */
    public static function resolveGymContact(): array
    {
        $contact = config('gym.contact', []);
        $emailOverride = $contact['email_override'] ?? null;
        unset($contact['email_override']);

        if (! $emailOverride) {
            try {
                $receptionEmail = User::query()
                    ->role('receptionist')
                    ->where('status', 'active')
                    ->orderBy('id')
                    ->value('email');

                if ($receptionEmail) {
                    $contact['email'] = $receptionEmail;
                }
            } catch (Throwable) {
                // Keep config fallback if roles table or DB query is unavailable
            }
        }

        return array_merge([
            'address' => 'Beside Wollo University, Kombolcha, Ethiopia',
            'phone' => '+251 911 234567',
            'email' => 'receptionist@tigatgym.com',
        ], array_filter($contact, fn ($v) => $v !== null));
    }

    /**
     * Pack a standard PNG chunk with 4-byte length, chunk type, data, and CRC32.
     */
    private static function packPngChunk(string $type, string $data): string
    {
        return pack('N', strlen($data)) . $type . $data . pack('N', crc32($type . $data));
    }

    /**
     * Render a crisp monochrome PNG QR code in pure PHP using zlib (no ext-gd required).
     */
    public static function generateQrPngBinary(string $token, int $modulePx = 7, int $quietZone = 3): ?string
    {
        if (! function_exists('gzcompress') || $token === '') {
            return null;
        }

        try {
            $options = new QROptions();
            $options->quietzoneSize = 0;

            $matrix = (new QRCode($options))->getQRMatrix($token);
            $matrixSize = $matrix->getSize();
            $totalModules = $matrixSize + ($quietZone * 2);
            $imgSize = $totalModules * $modulePx;

            $whiteStrip = str_repeat("\xff", $modulePx);
            $darkStrip = str_repeat("\x11", $modulePx);
            $quietRow = "\x00" . str_repeat("\xff", $imgSize);

            $rawScanlines = str_repeat($quietRow, $quietZone * $modulePx);
            $marginBytes = str_repeat("\xff", $quietZone * $modulePx);

            for ($y = 0; $y < $matrixSize; $y++) {
                $rowPixels = $marginBytes;
                for ($x = 0; $x < $matrixSize; $x++) {
                    $rowPixels .= $matrix->check($x, $y) ? $darkStrip : $whiteStrip;
                }
                $rowPixels .= $marginBytes;
                $rawScanlines .= str_repeat("\x00" . $rowPixels, $modulePx);
            }

            $rawScanlines .= str_repeat($quietRow, $quietZone * $modulePx);

            $ihdr = pack('NNCCCCC', $imgSize, $imgSize, 8, 0, 0, 0, 0);
            $idat = gzcompress($rawScanlines, 9);

            return "\x89PNG\r\n\x1a\n"
                . self::packPngChunk('IHDR', $ihdr)
                . self::packPngChunk('IDAT', $idat)
                . self::packPngChunk('IEND', '');
        } catch (Throwable $e) {
            Log::warning("Failed to generate PNG QR binary: {$e->getMessage()}");

            return null;
        }
    }

    /**
     * Generate pure SVG QR Code data URI (crisp vector output; ideal for DomPDF without ext-gd).
     */
    public static function generateQrSvgDataUri(string $token): string
    {
        try {
            $options = new QROptions();
            $options->outputBase64 = true;
            $options->quietzoneSize = 4;

            return (new QRCode($options))->render($token);
        } catch (Throwable $e) {
            Log::error("Failed to generate SVG QR Code data URI: {$e->getMessage()}");

            return '';
        }
    }

    /**
     * Generate QR Code data URI (PNG preferred for universal email support, SVG fallback).
     */
    public static function generateQrDataUri(string $token): string
    {
        $pngBinary = self::generateQrPngBinary($token);
        if ($pngBinary !== null) {
            return 'data:image/png;base64,' . base64_encode($pngBinary);
        }

        return self::generateQrSvgDataUri($token);
    }

    /**
     * Format a date into '15 MAY 2024'
     */
    public static function formatDate(?Carbon $date): string
    {
        return $date ? strtoupper($date->format('d M Y')) : 'N/A';
    }

    /**
     * Send Official Digital Member Card via Email
     */
    public static function sendMemberCard(User $user, MemberProfile $profile): bool
    {
        if (empty($user->email)) {
            Log::info("Skipped sending member card email: user #{$user->id} has no email.");
            return false;
        }

        // Skip internal placeholder emails
        if (str_ends_with($user->email, '@members.tigatgym.com')) {
            Log::info("Skipped sending member card email to system placeholder: {$user->email}");
            return false;
        }

        try {
            $startDate = $profile->joined_at ? Carbon::parse($profile->joined_at) : now();
            $expiryDate = $startDate->copy()->addYear();

            $joiningDateFormatted = self::formatDate($startDate);
            $validThruFormatted = self::formatDate($expiryDate);

            $token = $profile->qr_code_token ?: $profile->member_code;
            $qrPngBinary = self::generateQrPngBinary($token);
            $qrDataUri = $qrPngBinary !== null
                ? 'data:image/png;base64,' . base64_encode($qrPngBinary)
                : self::generateQrDataUri($token);

            $latestSubscription = null;
            try {
                $latestSubscription = $profile->subscriptions()
                    ->with('plan')
                    ->latest('id')
                    ->first();
            } catch (Throwable) {
                $latestSubscription = null;
            }

            $planName = $latestSubscription?->plan?->name ?? 'Official Member Pass';
            $gymContact = self::resolveGymContact();

            $cardPdfBinary = null;
            try {
                $cardPdfBinary = GymPdfService::generateMembershipCardPdf($user, $profile, $latestSubscription);
            } catch (Throwable $pdfException) {
                Log::warning("Could not attach PDF card to member email ({$profile->member_code}): {$pdfException->getMessage()}");
            }

            Mail::to($user->email)->send(
                new MemberCardMail(
                    user: $user,
                    profile: $profile,
                    qrCodeDataUri: $qrDataUri,
                    joiningDateFormatted: $joiningDateFormatted,
                    validThruFormatted: $validThruFormatted,
                    qrPngBinary: $qrPngBinary,
                    cardPdfBinary: $cardPdfBinary,
                    gymContact: $gymContact,
                    planName: $planName,
                )
            );

            Log::info("Successfully sent digital member card email to {$user->email} ({$profile->member_code})");
            return true;
        } catch (Throwable $e) {
            Log::warning("Could not dispatch member card email to {$user->email}: {$e->getMessage()}");
            return false;
        }
    }

    /**
     * Send Official Payment Receipt via Email
     */
    public static function sendPaymentReceipt(Payment $payment): bool
    {
        $user = $payment->user;
        if (! $user || empty($user->email)) {
            Log::info("Skipped sending receipt email: payment #{$payment->id} has no recipient email.");
            return false;
        }

        if (str_ends_with($user->email, '@members.tigatgym.com')) {
            Log::info("Skipped sending payment receipt email to system placeholder: {$user->email}");
            return false;
        }

        try {
            $profile = $user->memberProfile;
            $token = $profile?->qr_code_token ?: ($profile?->member_code ?: "TG-{$user->id}");
            $qrDataUri = self::generateQrDataUri($token);

            // Determine plan or item description
            $planName = 'General Gym Fee / Service';
            $validityPeriod = null;

            if ($payment->payable && method_exists($payment->payable, 'plan')) {
                $sub = $payment->payable;
                $planName = $sub->plan?->name ?? 'Gym Membership';
                if ($sub->start_date && $sub->end_date) {
                    $validityPeriod = self::formatDate(Carbon::parse($sub->start_date)) . ' — ' . self::formatDate(Carbon::parse($sub->end_date));
                }
            } elseif ($payment->payment_type === 'subscription') {
                $planName = 'Gym Membership Subscription';
            } elseif ($payment->payment_type === 'registration') {
                $planName = 'New Member Registration Fee';
            }

            Mail::to($user->email)->send(
                new PaymentReceiptMail(
                    payment: $payment,
                    user: $user,
                    qrCodeDataUri: $qrDataUri,
                    planName: $planName,
                    validityPeriod: $validityPeriod
                )
            );

            Log::info("Successfully sent payment receipt #{$payment->receipt_number} email to {$user->email}");
            return true;
        } catch (Throwable $e) {
            Log::warning("Could not dispatch payment receipt email to {$user->email}: {$e->getMessage()}");
            return false;
        }
    }
}
