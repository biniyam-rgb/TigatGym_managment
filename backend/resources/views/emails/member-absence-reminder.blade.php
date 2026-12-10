<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>We Miss You at Tigat Gym</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased;">
@php
    $gymAddress = $contact['address'] ?? config('gym.contact.address', 'Beside Wollo University, Kombolcha, Ethiopia');
    $gymPhone = $contact['phone'] ?? config('gym.contact.phone', '+251 911 234567');
    $gymEmail = $contact['email'] ?? config('gym.contact.email', 'receptionist@tigatgym.com');
    $absenceCopy = $daysAbsent !== null
        ? "We noticed you have been absent from your workouts for {$daysAbsent} days."
        : "We noticed you haven't checked in for your first workout session yet.";
@endphp

<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #ffffff; padding: 32px 14px;">
    <tr>
        <td align="center" style="background-color: #ffffff;">
            <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%; max-width: 600px; background-color: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                <tr>
                    <td style="height: 5px; background-color: #ff7a00; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>

                <tr>
                    <td style="padding: 24px 28px 18px 28px;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                            <tr>
                                <td valign="middle">
                                    <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                                        <tr>
                                            <td style="width: 34px; height: 34px; background-color: #ff7a00; border-radius: 9px; text-align: center; vertical-align: middle; font-size: 13px; font-weight: 900; color: #ffffff;">
                                                TG
                                            </td>
                                            <td style="padding-left: 10px;">
                                                <div style="font-size: 16px; font-weight: 800; color: #0f172a; line-height: 1.1;">TIGAT GYM</div>
                                                <div style="font-size: 9.5px; font-weight: 700; color: #ea580c; letter-spacing: 1.6px; text-transform: uppercase; margin-top: 2px;">MEMBER CHECK-IN REMINDER</div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                                <td align="right" valign="middle">
                                    <span style="display: inline-block; background-color: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; font-size: 10.5px; font-weight: 800; padding: 4px 10px; border-radius: 999px;">
                                        {{ $profile->member_code }}
                                    </span>
                                </td>
                            </tr>
                        </table>

                        <h1 style="margin: 22px 0 10px 0; font-size: 21px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                            Hello {{ $user->name }}, please visit us soon!
                        </h1>

                        <p style="margin: 0 0 14px 0; font-size: 14.5px; color: #334155; line-height: 1.65;">
                            {{ $absenceCopy }} Consistency is the secret to reaching your fitness goals, and our team at <strong>Tigat Gym</strong> would love to see you back on the floor this week.
                        </p>

                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin: 16px 0;">
                            <tr>
                                <td style="padding: 14px 18px;">
                                    <div style="font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px;">
                                        Your Membership Details
                                    </div>
                                    <div style="font-size: 14px; font-weight: 700; color: #0f172a;">
                                        Plan: {{ $planName ?: 'Active Membership' }}
                                        @if (!empty($validUntilFormatted))
                                            <span style="font-weight: 500; color: #64748b;"> · Valid until {{ $validUntilFormatted }}</span>
                                        @endif
                                    </div>
                                    <div style="font-size: 12.5px; color: #475569; margin-top: 6px; line-height: 1.5;">
                                        Need a temporary freeze because you are traveling or taking a break? Just call or stop by reception so we can pause your days without losing time.
                                    </div>
                                </td>
                            </tr>
                        </table>

                        <p style="margin: 0; font-size: 13.5px; color: #475569; line-height: 1.6;">
                            Bring your QR Member Card anytime during opening hours — we are ready when you are!
                        </p>
                    </td>
                </tr>

                <tr>
                    <td style="padding: 14px 28px; background-color: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b; line-height: 1.5;">
                        <strong>Tigat Gym Reception</strong> · {{ $gymAddress }}<br>
                        Phone: {{ $gymPhone }} · Email: {{ $gymEmail }}
                    </td>
                </tr>
            </table>
        </td>
    </tr>
</table>
</body>
</html>
