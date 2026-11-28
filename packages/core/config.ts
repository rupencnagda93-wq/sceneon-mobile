/**
 * Centralized App Brand & Config Constants
 * Change APP_NAME here anytime to rebrand both the Expo mobile app and Next.js website in one place.
 */

export const APP_CONFIG = {
  APP_NAME: 'SceneOn',
  TAGLINE: 'Make it out of the group chat.',
  CURRENCY: 'INR' as const,
  CURRENCY_SYMBOL: '₹',
  DEFAULT_COUNTRY_CODE: '91',
  MAX_SINGLE_UPI_INR: 100000,
} as const;
