<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Reset Your Tigat Gym Password</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased;">
@php
    $gymAddress = $contact['address'] ?? config('gym.contact.address', 'Beside Wollo University, Kombolcha, Ethiopia');
    $gymPhone = $contact['phone'] ?? config('gym.contact.phone', '+251 911 234567');
    $gymEmail = $contact['email'] ?? config('gym.contact.email', 'receptionist@tigatgym.com');
@endphp

<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #ffffff; padding: 32px 14px;">
    <tr>
        <td align="center" style="background-color: #ffffff;">
            <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%; max-width: 600px; background-color: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
                <tr>
                    <td style="height: 5px; background-color: #ff7a00; font-size: 0; line-height: 0;">&nbsp;</td>
                </tr>

                <tr>
                    <td style="padding: 26px 28px 20px 28px;">
                        <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                            <tr>
                                <td style="width: 34px; height: 34px; background-color: #ff7a00; border-radius: 9px; text-align: center; vertical-align: middle; font-size: 13px; font-weight: 900; color: #ffffff;">
                                    TG
                                </td>
                                <td style="padding-left: 10px;">
                                    <div style="font-size: 16px; font-weight: 800; color: #0f172a; line-height: 1.1;">TIGAT GYM</div>
                                    <div style="font-size: 9.5px; font-weight: 700; color: #ea580c; letter-spacing: 1.6px; text-transform: uppercase; margin-top: 2px;">PASSWORD RECOVERY</div>
                                </td>
                            </tr>
                        </table>

                        <h1 style="margin: 22px 0 10px 0; font-size: 21px; font-weight: 800; color: #0f172a; line-height: 1.3;">
                            Hello {{ $user->name }}, reset your password
                        </h1>

                        <p style="margin: 0 0 16px 0; font-size: 14.5px; color: #334155; line-height: 1.65;">
                            We received a request to reset the password for your <strong>Tigat Gym (GymCore)</strong> account. Enter the 6-digit verification code below on the login screen, or click the button to open the reset form directly.
                        </p>

                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #fff7ed; border: 1.5px solid #fed7aa; border-radius: 12px; margin: 16px 0;">
                            <tr>
                                <td align="center" style="padding: 18px 20px;">
                                    <div style="font-size: 11px; font-weight: 700; color: #c2410c; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
                                        Your 6-Digit Reset Code
                                    </div>
                                    <div style="font-size: 32px; font-weight: 900; color: #0f172a; letter-spacing: 6px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
                                        {{ $resetCode }}
                                    </div>
                                    <div style="font-size: 12px; color: #64748b; margin-top: 6px;">
                                        Expires in 60 minutes
                                    </div>
                                </td>
                            </tr>
                        </table>

                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin: 20px 0 18px 0;">
                            <tr>
                                <td align="center">
                                    <a href="{{ $resetUrl }}" style="display: inline-block; background-color: #ff7a00; color: #000000; font-size: 14px; font-weight: 800; text-decoration: none; padding: 12px 26px; border-radius: 9px;">
                                        Reset Password Now
                                    </a>
                                </td>
                            </tr>
                        </table>

                        <p style="margin: 0; font-size: 13px; color: #64748b; line-height: 1.6;">
                            If you did not request a password reset, you can safely ignore this message — your current password will remain unchanged.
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
