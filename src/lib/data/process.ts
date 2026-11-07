export interface ProcessStage {
  id: string;
  name: string;
  summary: string;
  activities: string[];
  outcome: string;
  decision: string;
}

/** The six-stage delivery process. Each stage ends with a decision the client makes. */
export const PROCESS: ProcessStage[] = [
  {
    id: "discovery",
    name: "Discovery",
    summary: "A conversation about your offer, your market and how you win work today.",
    activities: ["Your goals and constraints", "Who buys from you now and why", "What has and has not worked"],
    outcome: "A shared understanding of the problem, or an honest view that we are not the right fit.",
    decision: "Whether an assessment is worth doing.",
  },
  {
    id: "assessment",
    name: "Workflow and GTM assessment",
    summary: "A structured look at the current process, tools and data, from first contact to closed work.",
    activities: ["Map the current pipeline and hand-offs", "Review CRM, data quality and tools", "Identify the gaps that cost the most"],
    outcome: "A written assessment with prioritized findings.",
    decision: "Which findings to act on first.",
  },
  {
    id: "scope",
    name: "Proposed implementation scope",
    summary: "A defined scope, timeline and price for the work you choose, with clear exclusions.",
    activities: ["Deliverables and acceptance criteria", "Measures agreed in advance", "Responsibilities on both sides"],
    outcome: "A scope document you can approve, change or decline.",
    decision: "Approve the scope before any build work begins.",
  },
  {
    id: "setup",
    name: "System setup and integration",
    summary: "Configuration of workflows, CRM, integrations and reporting in your accounts.",
    activities: ["Build in your tools, under your ownership", "Connect sources and destinations", "Document as we go"],
    outcome: "A working system in a test state.",
    decision: "Sign off each component as it is completed.",
  },
  {
    id: "handover",
    name: "Testing and handover",
    summary: "Test against the agreed acceptance criteria, then train the people who will run it.",
    activities: ["Test with real scenarios", "Fix what fails", "Training and written guides"],
    outcome: "A system your team can run without us.",
    decision: "Accept the handover, or list what is outstanding.",
  },
  {
    id: "support",
    name: "Optional ongoing support",
    summary: "Managed operations, periodic reviews or ad hoc help. Only if it is useful.",
    activities: ["Managed GTM operations", "Monthly or quarterly reviews", "Changes as your market moves"],
    outcome: "A system that keeps up with the business.",
    decision: "Whether, and how, to continue.",
  },
];

export const CLIENT_RESPONSIBILITIES = [
  "A named person who can make decisions and approve outreach",
  "Access to the CRM and other tools in scope, in accounts you own",
  "A clear offer, and honest information about what has been tried",
  "Responsibility for compliance with the laws that apply to your outreach and data",
];

export const WE_WILL_NOT = [
  "Promise a number of leads, meetings or revenue",
  "Send anything in your name without your approval rules",
  "Use data sources you have not approved",
  "Lock your systems into accounts we own",
];
