/**
 * Illustrative scenarios only. None of these is a client, a delivered project or a result.
 * The page and every card say so. Do not add names, logos, numbers or outcomes here.
 */
export interface UseCase {
  id: string;
  audience: string;
  title: string;
  situation: string;
  approach: string[];
  measures: string[];
  services: string[];
}

export const USE_CASES: UseCase[] = [
  {
    id: "referral-dependent-firm",
    audience: "Professional services firm",
    title: "Moving beyond referrals alone",
    situation:
      "A consultancy wins most of its work through referrals. Partners know the right clients when they see them, but there is no defined target list, and new business slows whenever referrals do.",
    approach: [
      "Turn the partners' instinct into a written ideal-customer profile",
      "Build a researched list of target accounts against those criteria",
      "Design a low-volume, partner-approved outreach sequence",
      "Track every conversation in the CRM from first contact",
    ],
    measures: ["Accounts researched against criteria", "Conversations started", "Time from first contact to proposal"],
    services: ["research-segmentation", "prospecting", "outreach"],
  },
  {
    id: "inbound-going-cold",
    audience: "B2B service business",
    title: "Enquiries that go cold before anyone replies",
    situation:
      "An agency gets steady website enquiries, but they land in a shared inbox. Some get a reply in an hour, others in a week, and nobody can say how many became work.",
    approach: [
      "Route every enquiry into the CRM with a named owner",
      "Agree qualification questions and response-time targets",
      "Automate reminders and follow-up tasks",
      "Report weekly on response times and stage movement",
    ],
    measures: ["Time to first response", "Share of enquiries qualified", "Enquiries with a next step booked"],
    services: ["qualification", "crm-integration", "pipeline-reporting"],
  },
  {
    id: "crm-nobody-trusts",
    audience: "Professional services firm",
    title: "A CRM nobody trusts",
    situation:
      "A firm pays for a CRM that holds years of partial records. Stages mean different things to different people, so the pipeline report is rebuilt by hand in a spreadsheet each month.",
    approach: [
      "Define stages, entry rules and required fields with the team",
      "Clean, merge or archive existing records",
      "Connect forms, email and calendar so updates happen automatically",
      "Replace the manual spreadsheet with a standing report",
    ],
    measures: ["Records with complete required fields", "Deals with a next step", "Hours spent on manual reporting"],
    services: ["crm-integration", "pipeline-reporting"],
  },
  {
    id: "new-segment",
    audience: "Technology company or startup",
    title: "Testing a new market segment",
    situation:
      "A software company with paying customers in one sector wants to know whether a second sector is worth pursuing, without hiring a sales team first.",
    approach: [
      "Research the segment and define who to approach",
      "Write segment-specific messaging for approval",
      "Run a time-boxed outreach test with fixed review points",
      "Report what was learned, including if the answer is no",
    ],
    measures: ["Response rate as measured", "Qualified conversations", "Reasons for interest or rejection"],
    services: ["gtm-strategy", "research-segmentation", "outreach"],
  },
  {
    id: "no-capacity",
    audience: "B2B service business",
    title: "A working system, but no one to run it",
    situation:
      "A small firm has a defined offer and a CRM, but the founder is also delivering the work. Research and follow-up stop whenever client work gets busy.",
    approach: [
      "Review and tighten the existing workflow",
      "Agree approval rules for what RayneOps may do on the firm's behalf",
      "Run research, qualification and pipeline upkeep each week",
      "Hold a regular review with the founder to decide changes",
    ],
    measures: ["Weekly research and follow-up completed", "Pipeline records up to date", "Founder hours spent on GTM admin"],
    services: ["managed-operations", "qualification", "pipeline-reporting"],
  },
];
