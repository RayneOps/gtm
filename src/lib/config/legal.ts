/**
 * Legal document metadata. Change a date only when that document's content materially changes.
 * The owner approved these documents in November 2026. No draft notice is shown on the site.
 *
 * Operator identity: RayneOps is an unregistered business brand operating in Nigeria. The pages
 * name the brand only. Do not describe it as registered, incorporated or a limited company, and do
 * not add a registration number or address unless the owner supplies real ones.
 */
export const OPERATOR_NAME = "RayneOps";
export const PRIVACY_CONTACT_EMAIL = "rayneops.hq@gmail.com";

export const LEGAL_DOCUMENTS = {
  privacy: { title: "Privacy Policy", path: "/privacy", updated: "November 2026", version: "2026-11" },
  terms: { title: "Terms of Use", path: "/terms", updated: "November 2026", version: "2026-11" },
  cookies: { title: "Cookie Policy", path: "/cookies", updated: "November 2026", version: "2026-11" },
} as const;

/** Recorded in each enquiry notification so the inbox shows which policy the sender acknowledged. */
export const PRIVACY_POLICY_VERSION = LEGAL_DOCUMENTS.privacy.version;
