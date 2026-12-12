<?php

namespace App\Mail;

use App\Models\User;
use App\Services\GymMailService;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PasswordResetMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $user,
        public string $resetCode,
        public string $resetUrl,
        public ?array $gymContact = null,
    ) {}

    public function envelope(): Envelope
    {
        $contact = $this->gymContact ?? GymMailService::resolveGymContact();
        $senderAddress = config('mail.from.address') ?: ($contact['email'] ?? 'receptionist@tigatgym.com');
        $senderName = config('mail.from.name', 'Tigat Gym');

        return new Envelope(
            from: new Address($senderAddress, $senderName),
            subject: 'Reset Your Tigat Gym (GymCore) Password',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.password-reset',
            with: [
                'contact' => $this->gymContact ?? GymMailService::resolveGymContact(),
            ],
        );
    }
}
