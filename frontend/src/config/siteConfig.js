/**
 * TIGAT GYM Public Landing Page Configuration
 *
 * Verified project contact defaults match existing receipt/card templates
 * (backend/resources/views/pdf/membership-card.blade.php & emails).
 * Unavailable details (openingHours, socialLinks) are left unconfigured
 * (`null` / `[]`) so you can populate exact verified details anytime via
 * environment variables or this file — or via backend/config/gym.php.
 */
export const siteConfig = {
  brandName: import.meta.env.VITE_GYM_NAME || 'TIGAT GYM',
  tagline: 'FITNESS FOR LIFE',
  heroHeadline: 'BUILD YOUR STRENGTH. TRANSFORM YOUR LIFE.',
  contact: {
    // Location updated per branch details; phone & email match receipt/card config
    address: import.meta.env.VITE_GYM_CONTACT_ADDRESS || 'Beside Wollo University, Kombolcha, Ethiopia',
    phone: import.meta.env.VITE_GYM_CONTACT_PHONE || '+251 911 234567',
    email: import.meta.env.VITE_GYM_CONTACT_EMAIL || 'receptionist@tigatgym.com',

    // Leave null unless configured in .env or updated directly here
    openingHours: import.meta.env.VITE_GYM_OPENING_HOURS || null,

    // Add real social profile objects { platform, label, url } once verified
    socialLinks: [
      import.meta.env.VITE_GYM_SOCIAL_INSTAGRAM
        ? { platform: 'instagram', label: 'Instagram', url: import.meta.env.VITE_GYM_SOCIAL_INSTAGRAM }
        : null,
      import.meta.env.VITE_GYM_SOCIAL_FACEBOOK
        ? { platform: 'facebook', label: 'Facebook', url: import.meta.env.VITE_GYM_SOCIAL_FACEBOOK }
        : null,
      import.meta.env.VITE_GYM_SOCIAL_TIKTOK
        ? { platform: 'tiktok', label: 'TikTok', url: import.meta.env.VITE_GYM_SOCIAL_TIKTOK }
        : null,
      import.meta.env.VITE_GYM_SOCIAL_TELEGRAM
        ? { platform: 'telegram', label: 'Telegram', url: import.meta.env.VITE_GYM_SOCIAL_TELEGRAM }
        : null,
    ].filter(Boolean),
  },
};

/**
 * Merges optional contact overrides returned by GET /api/public/landing
 * with frontend environment configuration.
 */
export function resolveLandingContact(apiContact = null) {
  const base = siteConfig.contact;
  if (!apiContact) return base;

  const apiSocials = Array.isArray(apiContact.social_links) ? apiContact.social_links : [];
  return {
    address: apiContact.address || base.address,
    phone: apiContact.phone || base.phone,
    email: apiContact.email || base.email,
    openingHours: apiContact.opening_hours || base.openingHours || null,
    socialLinks: apiSocials.length > 0 ? apiSocials : base.socialLinks,
  };
}
