<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <meta name="supported-color-schemes" content="light">
    <title>Your Official TIGAT GYM Digital Membership Card</title>
</head>
<body style="margin: 0; padding: 0; background-color: #ffffff; font-family: 'Segoe UI', -apple-system, BlinkMacSystemFont, Roboto, Helvetica, Arial, sans-serif; color: #0f172a; -webkit-font-smoothing: antialiased;">
@php
    $gymAddress = $contact['address'] ?? config('gym.contact.address', 'Beside Wollo University, Kombolcha, Ethiopia');
    $gymPhone = $contact['phone'] ?? config('gym.contact.phone', '+251 911 234567');
    $gymEmail = $contact['email'] ?? config('gym.contact.email', 'receptionist@tigatgym.com');
    $memberPhone = !empty($user->phone) ? $user->phone : ($profile->emergency_contact_phone ?? 'Registered Member');
    $cardPlanLabel = !empty($planName) ? $planName : 'Official Member Pass';
    $qrImageSrc = (isset($message) && !empty($qrPngBinary))
        ? $message->embedData($qrPngBinary, 'tigat-member-qr.png', 'image/png')
        : $qrCodeDataUri;
@endphp

<!-- Clean Pure White Email Canvas -->
<table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #ffffff; padding: 32px 14px;">
    <tr>
        <td align="center" style="background-color: #ffffff;">
            <table width="600" cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%; max-width: 600px; background-color: #ffffff;">

                <!-- Top Brand & Welcome Copy -->
                <tr>
                    <td style="padding: 4px 8px 20px 8px; background-color: #ffffff;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                            <tr>
                                <td valign="middle">
                                    <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                                        <tr>
                                            <td style="width: 34px; height: 34px; background-color: #ff7a00; border-radius: 9px; text-align: center; vertical-align: middle; font-size: 13px; font-weight: 900; color: #ffffff; letter-spacing: 0.5px;">
                                                TG
                                            </td>
                                            <td style="padding-left: 10px; vertical-align: middle;">
                                                <div style="font-size: 16px; font-weight: 800; color: #0f172a; letter-spacing: 0.4px; line-height: 1.1;">TIGAT GYM</div>
                                                <div style="font-size: 9.5px; font-weight: 700; color: #ea580c; letter-spacing: 1.8px; text-transform: uppercase; margin-top: 2px;">FITNESS FOR LIFE</div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                                <td align="right" valign="middle">
                                    <span style="display: inline-block; background-color: #f8fafc; border: 1px solid #e2e8f0; color: #475569; font-size: 10px; font-weight: 700; letter-spacing: 0.9px; text-transform: uppercase; padding: 5px 11px; border-radius: 999px;">
                                        DIGITAL CREDENTIAL
                                    </span>
                                </td>
                            </tr>
                        </table>

                        <h1 style="margin: 22px 0 8px 0; font-size: 22px; font-weight: 800; color: #0f172a; letter-spacing: -0.3px; line-height: 1.25;">
                            Welcome to Tigat Gym, {{ $user->name }}
                        </h1>
                        <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.6;">
                            Your registration is complete. Present your clean digital membership card below at reception or scan your QR pass at the entrance turnstile. A print-ready CR80 PDF version is attached to this email.
                        </p>
                    </td>
                </tr>

                <!-- DIGITAL MEMBERSHIP CARD (Clean White CR80 Style) -->
                <tr>
                    <td style="padding: 4px 0 22px 0; background-color: #ffffff;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 18px; overflow: hidden; box-shadow: 0 12px 28px rgba(15, 23, 42, 0.08);">
                            <!-- Top Signature Accent Bar -->
                            <tr>
                                <td colspan="2" style="height: 5px; background-color: #ff7a00; font-size: 0; line-height: 0;">&nbsp;</td>
                            </tr>

                            <!-- Card Header Row -->
                            <tr>
                                <td colspan="2" style="padding: 16px 24px 12px 24px; background-color: #ffffff; border-bottom: 1px solid #f1f5f9;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                                        <tr>
                                            <td valign="middle">
                                                <span style="font-size: 15px; font-weight: 800; color: #0f172a; letter-spacing: 0.5px;">TIGAT</span>
                                                <span style="font-size: 15px; font-weight: 800; color: #ea580c; letter-spacing: 0.5px;">GYM</span>
                                                <span style="display: inline-block; margin-left: 8px; padding-left: 8px; border-left: 1px solid #e2e8f0; font-size: 9.5px; font-weight: 700; color: #64748b; letter-spacing: 1.2px; text-transform: uppercase;">
                                                    MEMBER PASS
                                                </span>
                                            </td>
                                            <td align="right" valign="middle">
                                                <span style="display: inline-block; background-color: #ecfdf5; border: 1px solid #a7f3d0; color: #047857; font-size: 9.5px; font-weight: 800; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px;">
                                                    ACTIVE ACCESS
                                                </span>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>

                            <!-- Card Core Layout: Left Identity & Dates | Right QR Pass -->
                            <tr>
                                <!-- Left Side: Member Details -->
                                <td width="61%" valign="top" style="padding: 20px 20px 20px 24px; background-color: #ffffff; border-right: 2px solid #fed7aa;">
                                    <div style="font-size: 9.5px; font-weight: 700; color: #94a3b8; letter-spacing: 1.4px; text-transform: uppercase; margin-bottom: 4px;">
                                        CARDHOLDER NAME
                                    </div>
                                    <div style="font-size: 21px; font-weight: 800; color: #0f172a; line-height: 1.2; margin-bottom: 10px;">
                                        {{ $user->name }}
                                    </div>

                                    <div style="margin-bottom: 16px;">
                                        <span style="display: inline-block; background-color: #fff7ed; border: 1px solid #fed7aa; color: #c2410c; font-size: 10px; font-weight: 700; letter-spacing: 0.7px; text-transform: uppercase; padding: 4px 10px; border-radius: 999px;">
                                            {{ $cardPlanLabel }}
                                        </span>
                                    </div>

                                    <!-- Member ID & Contact Grid -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin-bottom: 14px;">
                                        <tr>
                                            <td width="52%" valign="top" style="padding-right: 8px;">
                                                <div style="font-size: 9px; font-weight: 700; color: #64748b; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px;">
                                                    MEMBERSHIP ID
                                                </div>
                                                <span style="display: inline-block; background-color: #f8fafc; border: 1px solid #cbd5e1; color: #0f172a; font-family: 'Courier New', Courier, monospace; font-size: 13px; font-weight: 800; letter-spacing: 0.8px; padding: 4px 10px; border-radius: 7px;">
                                                    {{ $profile->member_code }}
                                                </span>
                                            </td>
                                            <td width="48%" valign="top">
                                                <div style="font-size: 9px; font-weight: 700; color: #64748b; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 5px;">
                                                    PHONE NUMBER
                                                </div>
                                                <div style="font-size: 12px; font-weight: 700; color: #0f172a; line-height: 1.3;">
                                                    {{ $memberPhone }}
                                                </div>
                                            </td>
                                        </tr>
                                    </table>

                                    <!-- Validity Dates -->
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="padding-top: 12px; border-top: 1px solid #f1f5f9;">
                                        <tr>
                                            <td width="52%" valign="top" style="padding-right: 8px;">
                                                <div style="font-size: 9px; font-weight: 700; color: #64748b; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 3px;">
                                                    MEMBER SINCE
                                                </div>
                                                <div style="font-size: 12px; font-weight: 700; color: #0f172a;">
                                                    {{ $joiningDateFormatted }}
                                                </div>
                                            </td>
                                            <td width="48%" valign="top">
                                                <div style="font-size: 9px; font-weight: 700; color: #64748b; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 3px;">
                                                    CARD VALID THRU
                                                </div>
                                                <div style="font-size: 12px; font-weight: 800; color: #ea580c;">
                                                    {{ $validThruFormatted }}
                                                </div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>

                                <!-- Right Side: High-Contrast QR Zone on Crisp White -->
                                <td width="39%" valign="middle" align="center" style="padding: 20px 18px; background-color: #ffffff;">
                                    <div style="font-size: 9.5px; font-weight: 800; color: #ea580c; letter-spacing: 1.3px; text-transform: uppercase; margin-bottom: 10px;">
                                        DIGITAL QR PASS
                                    </div>

                                    <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="margin: 0 auto; background-color: #ffffff; border: 2px solid #ff7a00; border-radius: 14px;">
                                        <tr>
                                            <td style="padding: 9px; background-color: #ffffff; border-radius: 12px;" align="center">
                                                @if(!empty($qrImageSrc))
                                                    <img src="{{ $qrImageSrc }}" alt="QR Pass {{ $profile->member_code }}" width="122" height="122" style="display: block; width: 122px; height: 122px; border: 0; background-color: #ffffff;" />
                                                @else
                                                    <div style="width: 122px; height: 122px; line-height: 122px; font-family: 'Courier New', Courier, monospace; font-size: 13px; font-weight: 800; color: #0f172a; text-align: center; background-color: #ffffff;">
                                                        {{ $profile->member_code }}
                                                    </div>
                                                @endif
                                            </td>
                                        </tr>
                                    </table>

                                    <div style="margin-top: 9px; font-size: 9.5px; font-weight: 800; color: #334155; letter-spacing: 1.2px; text-transform: uppercase;">
                                        SCAN FOR ENTRY
                                    </div>
                                    <div style="margin-top: 2px; font-family: 'Courier New', Courier, monospace; font-size: 10.5px; font-weight: 700; color: #64748b;">
                                        {{ $profile->member_code }}
                                    </div>
                                </td>
                            </tr>

                            <!-- Card Bottom Micro-Bar -->
                            <tr>
                                <td colspan="2" style="padding: 10px 24px; background-color: #f8fafc; border-top: 1px solid #f1f5f9;">
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                                        <tr>
                                            <td style="font-size: 9px; font-weight: 700; color: #64748b; letter-spacing: 0.9px; text-transform: uppercase;">
                                                OFFICIAL DIGITAL MEMBERSHIP CARD
                                            </td>
                                            <td align="right" style="font-size: 9px; font-weight: 700; color: #94a3b8; letter-spacing: 0.9px; text-transform: uppercase;">
                                                PERSONAL &amp; NON-TRANSFERABLE
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Clean Quick-Start Info Card (White Canvas) -->
                <tr>
                    <td style="padding: 0 0 24px 0; background-color: #ffffff;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation" style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px;">
                            <tr>
                                <td style="padding: 16px 22px;">
                                    <div style="font-size: 11px; font-weight: 800; color: #0f172a; letter-spacing: 0.8px; text-transform: uppercase; margin-bottom: 10px;">
                                        HOW TO USE YOUR DIGITAL CARD
                                    </div>
                                    <table width="100%" cellpadding="0" cellspacing="0" border="0" role="presentation">
                                        <tr>
                                            <td width="33%" valign="top" style="padding-right: 10px;">
                                                <div style="font-size: 11px; font-weight: 800; color: #ea580c; margin-bottom: 2px;">01. CHECK-IN</div>
                                                <div style="font-size: 12px; color: #475569; line-height: 1.45;">Open this QR pass or the attached PDF at the reception scanner.</div>
                                            </td>
                                            <td width="34%" valign="top" style="padding: 0 8px;">
                                                <div style="font-size: 11px; font-weight: 800; color: #ea580c; margin-bottom: 2px;">02. KEEP HANDY</div>
                                                <div style="font-size: 12px; color: #475569; line-height: 1.45;">Save the attached CR80 PDF on your phone for offline gym visits.</div>
                                            </td>
                                            <td width="33%" valign="top" style="padding-left: 10px;">
                                                <div style="font-size: 11px; font-weight: 800; color: #ea580c; margin-bottom: 2px;">03. SUPPORT</div>
                                                <div style="font-size: 12px; color: #475569; line-height: 1.45;">Need help? Reach our reception desk anytime using the contact below.</div>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </td>
                </tr>

                <!-- Minimal White Footer -->
                <tr>
                    <td style="padding: 18px 8px 8px 8px; border-top: 1px solid #e2e8f0; text-align: center; background-color: #ffffff;">
                        <div style="font-size: 11px; font-weight: 800; color: #0f172a; letter-spacing: 1px; text-transform: uppercase; margin-bottom: 4px;">
                            TIGAT GYM &bull; FITNESS FOR LIFE
                        </div>
                        <div style="font-size: 12px; color: #64748b; line-height: 1.5;">
                            {{ $gymAddress }}
                        </div>
                        <div style="font-size: 12px; color: #64748b; margin-top: 3px;">
                            Tel: {{ $gymPhone }} &nbsp;|&nbsp;
                            <a href="mailto:{{ $gymEmail }}" style="color: #ea580c; text-decoration: none; font-weight: 600;">{{ $gymEmail }}</a>
                        </div>
                    </td>
                </tr>

            </table>
        </td>
    </tr>
</table>

</body>
</html>
