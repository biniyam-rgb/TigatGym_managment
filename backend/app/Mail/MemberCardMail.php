<?php

namespace App\Mail;

use App\Models\MemberProfile;
use App\Models\User;
use App\Services\GymMailService;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MemberCardMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public MemberProfile $profile,
        public string $qrCodeDataUri,
        public string $joiningDateFormatted,
        public string $validThruFormatted,
        public ?string $qrPngBinary = null,
        public ?string $cardPdfBinary = null,
        public ?array $gymContact = null,
        public ?string $planName = null,
    ) {}

    public function envelope(): Envelope
    {
        $contact = $this->gymContact ?? GymMailService::resolveGymContact();
        $senderAddress = config('mail.from.address') ?: ($contact['email'] ?? 'receptionist@tigatgym.com');
        $senderName = config('mail.from.name', 'Tigat Gym');

        return new Envelope(
            from: new Address($senderAddress, $senderName),
            subject: "Welcome to Tigat Gym! Your Official Digital Member Card ({$this->profile->member_code})"
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.member-card',
            with: [
                'contact' => $this->gymContact ?? GymMailService::resolveGymContact(),
            ],
        );
    }

    public function attachments(): array
    {
        if (empty($this->cardPdfBinary)) {
            return [];
        }

        $safeCode = preg_replace('/[^A-Za-z0-9\-]/', '', $this->profile->member_code ?? 'MEMBER');

        return [
            Attachment::fromData(
                fn () => $this->cardPdfBinary,
                "TigatGym-Digital-Membership-Card-{$safeCode}.pdf"
            )->withMime('application/pdf'),
        ];
    }
}
