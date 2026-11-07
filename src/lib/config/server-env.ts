import "server-only";

import { FALLBACK_EMAIL } from "@/lib/config/site";

type Env = Record<string, string | undefined>;

/** Same central RayneOps inbox as the corporate site unless overridden. */
export function enquiryRecipient(env: Env = process.env): string {
  return env.ENQUIRY_RECIPIENT?.trim() || FALLBACK_EMAIL;
}

/** Visitor acknowledgement is on by default (owner decision A5). Set "false" to switch it off. */
export function acknowledgementEnabled(env: Env = process.env): boolean {
  return env.GTM_ACKNOWLEDGEMENT_ENABLED?.trim().toLowerCase() !== "false";
}
