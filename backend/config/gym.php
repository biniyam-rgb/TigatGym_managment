<?php

return [
    /*
    |--------------------------------------------------------------------------
    | TIGAT GYM Public Brand & Configurable Contact Settings
    |--------------------------------------------------------------------------
    |
    | Contact details below default only to values verified in existing
    | document/email templates or null when unavailable. Configure missing
    | fields (opening_hours, social_links, or updated phone/address) in .env.
    |
    */

    'brand_name' => env('GYM_BRAND_NAME', 'TIGAT GYM'),
    'tagline' => env('GYM_TAGLINE', 'FITNESS FOR LIFE'),

    'contact' => [
        'address' => env('GYM_CONTACT_ADDRESS', 'Beside Wollo University, Kombolcha, Ethiopia'),
        'phone' => env('GYM_CONTACT_PHONE', '+251 911 234567'),
        'email' => env('GYM_CONTACT_EMAIL', 'receptionist@tigatgym.com'),
        'email_override' => env('GYM_CONTACT_EMAIL') ?: null,

        // Not defined in existing codebase — set GYM_OPENING_HOURS in .env when ready
        'opening_hours' => env('GYM_OPENING_HOURS') ?: null,

        // Not defined in existing codebase — add social URLs in .env when ready
        'social_links' => array_values(array_filter([
            env('GYM_SOCIAL_INSTAGRAM') ? [
                'platform' => 'instagram',
                'label' => 'Instagram',
                'url' => env('GYM_SOCIAL_INSTAGRAM'),
            ] : null,
            env('GYM_SOCIAL_FACEBOOK') ? [
                'platform' => 'facebook',
                'label' => 'Facebook',
                'url' => env('GYM_SOCIAL_FACEBOOK'),
            ] : null,
            env('GYM_SOCIAL_TIKTOK') ? [
                'platform' => 'tiktok',
                'label' => 'TikTok',
                'url' => env('GYM_SOCIAL_TIKTOK'),
            ] : null,
            env('GYM_SOCIAL_TELEGRAM') ? [
                'platform' => 'telegram',
                'label' => 'Telegram',
                'url' => env('GYM_SOCIAL_TELEGRAM'),
            ] : null,
        ])),
    ],
];
