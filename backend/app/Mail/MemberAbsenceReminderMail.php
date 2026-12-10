<?php

namespace App\Mail;

use App\Models\MemberProfile;
use App\Models\User;
use App\Services\GymMailService;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class MemberAbsenceReminderMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public MemberProfile $profile,
        public ?int $daysAbsent = null,
        public ?string $planName = null,
        public ?string $validUntilFormatted = null,
        public ?array $gymContact = null,
    ) {}

    public function envelope(): Envelope
    {
        $contact = $this->gymContact ?? GymMailService::resolveGymContact();
        $senderAddress = config('mail.from.address') ?: ($contact['email'] ?? 'receptionist@tigatgym.com');
        $senderName = config('mail.from.name', 'Tigat Gym');

        return new Envelope(
            from: new Address($senderAddress, $senderName),
            subject: "We Miss You at Tigat Gym! Please Visit Soon ({$this->profile->member_code})"
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.member-absence-reminder',
            with: [
                'contact' => $this->gymContact ?? GymMailService::resolveGymContact(),
            ],
        );
    }
}
