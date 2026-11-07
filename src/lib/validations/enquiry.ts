import { z } from "zod";

// Pure module: imported by the client form and the server route. No secrets, no server-only code.

export const GTM_CHALLENGES = [
  "We are not clear who to target",
  "Not enough qualified opportunities",
  "Outreach is manual or inconsistent",
  "Leads and follow-up are slipping",
  "Our CRM is missing, messy or unused",
  "No clear view of pipeline or results",
  "We need ongoing GTM operations support",
  "Not sure yet",
] as const;

// Indicative bands for early-stage scoping only. They are not service prices (owner decision A4).
export const BUDGET_RANGES = [
  "Under $2,500",
  "$2,500 – $7,500",
  "$7,500 – $20,000",
  "Over $20,000",
  "Not sure yet",
  "Prefer not to say",
] as const;

export const DESCRIPTION_MIN = 20;
export const DESCRIPTION_MAX = 3000;
/** Submissions completed faster than this are treated as automated. */
export const MIN_FILL_MS = 2500;

const URL_LIKE = /(https?:\/\/|www\.)/i;
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

const singleLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !/[\r\n]/.test(value) && !CONTROL_CHARS.test(value), "Remove line breaks and special characters.");

const optionalWebsite = z
  .string()
  .trim()
  .max(300)
  .transform((value) => (value && !/^https?:\/\//i.test(value) ? `https://${value}` : value))
  .refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
    } catch {
      return false;
    }
  }, "Enter a valid website address, for example example.com.");

export const enquirySchema = z.object({
  name: singleLine(120)
    .pipe(z.string().min(2, "Enter your name."))
    .refine((value) => !URL_LIKE.test(value), "Enter your name without links."),
  organization: singleLine(200)
    .pipe(z.string().min(2, "Enter your business or organization."))
    .refine((value) => !URL_LIKE.test(value), "Enter the organization name without links."),
  email: z.string().trim().toLowerCase().max(254).email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .max(32)
    .refine((value) => value === "" || /^\+?[0-9 ()\-.]{7,31}$/.test(value), "Enter a valid phone number, or leave it blank.")
    .default(""),
  website: optionalWebsite.default(""),
  challenge: z.enum(GTM_CHALLENGES, { message: "Select the main GTM challenge." }),
  description: z
    .string()
    .trim()
    .min(DESCRIPTION_MIN, `Describe the project in at least ${DESCRIPTION_MIN} characters.`)
    .max(DESCRIPTION_MAX, `Keep the description under ${DESCRIPTION_MAX} characters.`)
    .refine((value) => !CONTROL_CHARS.test(value), "Remove special characters from the description."),
  budget: z.union([z.enum(BUDGET_RANGES), z.literal("")]).default(""),
  consent: z.literal(true, { message: "Please confirm so we can reply to your enquiry." }),
  // Anti-abuse fields. `company_fax` is a honeypot hidden from people; `elapsedMs` is time on form.
  company_fax: z.string().max(200).optional().default(""),
  elapsedMs: z.number().int().nonnegative().max(86_400_000).optional(),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

/** Fields a person fills in; used by the client to map server errors back to inputs. */
export const ENQUIRY_FIELDS = ["name", "organization", "email", "phone", "website", "challenge", "description", "budget", "consent"] as const;
export type EnquiryField = (typeof ENQUIRY_FIELDS)[number];
