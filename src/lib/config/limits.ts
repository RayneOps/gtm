/**
 * Abuse-protection limits. Pure constants shared by the rate limiter, the enquiry schema and the
 * Privacy Policy, so the policy always states the values the code actually enforces.
 */

/** Enquiries allowed per client in one window. */
export const RATE_LIMIT_MAX_REQUESTS = 5;
/** Rate-limit window length. */
export const RATE_LIMIT_WINDOW_MINUTES = 10;
/**
 * With Upstash, the sliding-window algorithm keeps each window's counter for two windows plus one
 * second (see @upstash/ratelimit slidingWindow), so a rate-limit record lasts about 21 minutes.
 */
export const RATE_LIMIT_RECORD_MAX_MINUTES = RATE_LIMIT_WINDOW_MINUTES * 2 + 1;
/** Identical submissions are recognised for this long. */
export const DUPLICATE_WINDOW_MINUTES = 2;
/** Maximum accepted request body. */
export const MAX_BODY_KILOBYTES = 16;
