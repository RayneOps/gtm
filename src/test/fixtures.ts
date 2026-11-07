import { GTM_CHALLENGES } from "@/lib/validations/enquiry";

export const validEnquiry = {
  name: "Ada Lovelace",
  organization: "Analytical Advisory Ltd",
  email: "Ada@Example.com",
  phone: "",
  website: "",
  challenge: GTM_CHALLENGES[0],
  description: "We rely on referrals and want a structured way to find new clients.",
  budget: "",
  consent: true as const,
  company_fax: "",
  elapsedMs: 30_000,
};
