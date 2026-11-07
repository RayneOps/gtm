/**
 * GTM service catalogue. Implementation-led (owner decision A1). Every item describes work that
 * can be scoped into an engagement; none is presented as a delivered client project or a product.
 */

export type ServiceGroupId = "plan" | "build" | "operate";

export interface Service {
  id: string;
  group: ServiceGroupId;
  name: string;
  summary: string;
  includes: string[];
  outputs: string[];
}

export const SERVICE_GROUPS: { id: ServiceGroupId; label: string; title: string; description: string }[] = [
  {
    id: "plan",
    label: "01 · Plan",
    title: "Decide who to pursue and why",
    description: "Before any tool is configured, agree the market, the buyer and the offer. Most GTM problems start here.",
  },
  {
    id: "build",
    label: "02 · Build",
    title: "Set up the workflows that do the work",
    description: "Research, qualification, outreach and CRM processes that your team can follow every week, not just once.",
  },
  {
    id: "operate",
    label: "03 · Measure & operate",
    title: "See what is happening and improve it",
    description: "Pipeline visibility, reporting against agreed measures, and optional ongoing operation by RayneOps.",
  },
];

export const SERVICES: Service[] = [
  {
    id: "gtm-strategy",
    group: "plan",
    name: "GTM strategy and planning",
    summary: "A written go-to-market plan that connects your offer to a defined market, channel mix and set of measures.",
    includes: [
      "Review of your current offer, pricing approach and sales motion",
      "Agreement on priority markets and the order to pursue them",
      "Channel choices: what to use, what to stop, what to test",
      "Measures and review points, agreed before work starts",
    ],
    outputs: ["GTM plan document", "Measurement framework", "Prioritized next-step backlog"],
  },
  {
    id: "research-segmentation",
    group: "plan",
    name: "Market research and segmentation",
    summary: "A clear ideal-customer definition and segments you can act on, based on evidence rather than assumption.",
    includes: [
      "Ideal-customer profile and buying-group definition",
      "Segment sizing and prioritization from approved sources",
      "Account criteria your team can apply consistently",
      "Messaging angles per segment, for your review",
    ],
    outputs: ["Ideal-customer profile", "Segment and account criteria", "Messaging notes per segment"],
  },
  {
    id: "prospecting",
    group: "build",
    name: "Prospecting and account research workflows",
    summary: "A repeatable way to find and research good-fit accounts and contacts, using sources you approve.",
    includes: [
      "Source selection and data-handling rules you sign off",
      "Research templates so every record is built the same way",
      "Enrichment steps and checks for accuracy and duplication",
      "Hand-off from research into the CRM",
    ],
    outputs: ["Documented research workflow", "Approved source list", "CRM-ready record structure"],
  },
  {
    id: "qualification",
    group: "build",
    name: "Lead qualification and follow-up",
    summary: "Consistent rules for deciding which leads matter, who owns them and what happens next, so nothing waits on memory.",
    includes: [
      "Qualification criteria and scoring based on your ideal customer",
      "Routing rules for inbound and outbound leads",
      "Follow-up tasks, timings and ownership",
      "Handling for leads that are not ready yet",
    ],
    outputs: ["Qualification model", "Routing and follow-up rules", "Configured tasks in your tools"],
  },
  {
    id: "outreach",
    group: "build",
    name: "Outreach workflow design",
    summary: "Outreach sequences and approval rules built around your offer, with your team in control of what is sent.",
    includes: [
      "Sequence structure, timing and channel mix",
      "Message drafts per segment for your approval",
      "Approval points and opt-out handling",
      "Response handling and hand-off to a person",
    ],
    outputs: ["Approved sequences", "Approval and opt-out rules", "Response-handling playbook"],
  },
  {
    id: "crm-integration",
    group: "build",
    name: "CRM setup and integration",
    summary: "A CRM structured around how you actually sell, connected to the tools that feed it.",
    includes: [
      "Pipeline stages, required fields and definitions",
      "Clean-up or migration of existing records where needed",
      "Connections to forms, email, calendar and outreach tools",
      "Automation for repetitive updates and reminders",
    ],
    outputs: ["Configured CRM", "Integration map", "Team guide to using it"],
  },
  {
    id: "pipeline-reporting",
    group: "operate",
    name: "Pipeline operations and reporting",
    summary: "A reliable picture of pipeline health and activity, reviewed on a fixed rhythm against agreed measures.",
    includes: [
      "Pipeline hygiene checks and stage definitions in practice",
      "Reports built on agreed measures, not vanity metrics",
      "A weekly or fortnightly review format",
      "Recommendations you decide on",
    ],
    outputs: ["Pipeline reports", "Review agenda and cadence", "Change log of decisions"],
  },
  {
    id: "managed-operations",
    group: "operate",
    name: "Managed GTM operations",
    summary: "An additional engagement model: once the system is in place, RayneOps can run research, qualification and pipeline upkeep with you.",
    includes: [
      "Ongoing research and qualification within agreed rules",
      "Outreach operation inside the approval points you set",
      "Pipeline upkeep and follow-up tracking",
      "Regular reporting and review",
    ],
    outputs: ["Agreed weekly operating rhythm", "Regular reports", "Documented changes"],
  },
];

export const ENGAGEMENT_MODELS = [
  {
    name: "Advisory",
    description: "Strategy, research and a written plan. You implement with your own team.",
    fit: "You have people and tools, but need a clear direction.",
  },
  {
    name: "Implementation",
    description: "We design and set up the workflows, CRM and reporting, test them and hand them over.",
    fit: "You need the system built and your team able to run it.",
    primary: true,
  },
  {
    name: "Managed operations",
    description: "After implementation, RayneOps runs agreed parts of the system with you on an ongoing basis.",
    fit: "You need capacity as well as structure.",
  },
] as const;

export function servicesByGroup(group: ServiceGroupId) {
  return SERVICES.filter((service) => service.group === group);
}
