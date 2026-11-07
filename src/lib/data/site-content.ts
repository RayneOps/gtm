export interface NavLink {
  label: string;
  href: string;
}

export const PRIMARY_NAV: NavLink[] = [
  { label: "Services", href: "/services" },
  { label: "How we work", href: "/how-we-work" },
  { label: "Use cases", href: "/use-cases" },
  { label: "About", href: "/about" },
];

export const CONTACT_HREF = "/contact";
export const PRIMARY_CTA = "Discuss Your GTM Needs";

export const PROBLEMS = [
  {
    title: "Targeting by instinct",
    body: "The team knows a good client when it sees one, but nobody has written down who to pursue, so effort spreads thin.",
  },
  {
    title: "Follow-up that depends on memory",
    body: "Enquiries and conversations stall because no one owns the next step, or the reminder lives in someone's head.",
  },
  {
    title: "Outreach that starts and stops",
    body: "Prospecting happens in bursts between client work, so the pipeline rises and falls with how busy the team is.",
  },
  {
    title: "A CRM that is not trusted",
    body: "Records are incomplete, stages mean different things to different people, and reports get rebuilt by hand.",
  },
  {
    title: "No clear picture of what works",
    body: "Activity is high but it is hard to say which channels, segments or messages actually lead to work.",
  },
];

export const AUDIENCES = {
  primary: [
    {
      name: "B2B service businesses",
      body: "Agencies, consultancies, specialist suppliers and other firms that sell expertise to other businesses and want a steadier pipeline.",
    },
    {
      name: "Professional services firms",
      body: "Advisory, legal, financial, engineering and similar practices where relationships matter and follow-up needs care.",
    },
  ],
  secondary: [
    {
      name: "Technology companies",
      body: "Software and technology businesses with a proven offer that need structure around how they reach new accounts.",
    },
    {
      name: "Startups with an existing offer",
      body: "Teams past the idea stage, with a product or service people pay for, that want a repeatable way to find more of them.",
    },
  ],
  notFit: [
    "You are looking for a guaranteed number of leads or meetings",
    "You want bulk, unsolicited messaging at volume",
    "You need a self-service GTM software subscription today",
  ],
};

/** Integration categories only (owner decision A7). Do not name vendors until an integration is verified. */
export const INTEGRATION_CATEGORIES = [
  { name: "CRM platforms", body: "Pipeline stages, fields, ownership and automation inside the CRM you use or choose." },
  { name: "Email and calendar", body: "Logging conversations and meetings so the CRM reflects what actually happened." },
  { name: "Outreach and sequencing", body: "Sequences, approvals and opt-out handling in a dedicated outreach tool or your CRM." },
  { name: "Data and research sources", body: "Account and contact research from sources you approve, with rules for accuracy." },
  { name: "Website forms and enquiries", body: "Routing inbound enquiries into the pipeline with an owner and a next step." },
  { name: "Automation and integration platforms", body: "Connecting tools that do not talk to each other natively." },
  { name: "Spreadsheets and reporting", body: "Reports and dashboards built on agreed measures, in the tools your team already reads." },
];

export const HOME_FAQ = [
  {
    question: "Do you guarantee leads, meetings or revenue?",
    answer:
      "No. We commit to a defined scope and to measuring progress against metrics agreed before work starts. Results depend on your offer, your market and your follow-through, and we do not promise outcomes we cannot control.",
  },
  {
    question: "Is RayneOps GTM a software product?",
    answer:
      "Not today. RayneOps GTM is a systems and implementation service. We set up and connect the tools you use, or recommend suitable ones. A self-service RayneOps GTM platform is a possible future direction, and it is not available for signup or purchase.",
  },
  {
    question: "Can you work with the tools we already use?",
    answer:
      "Usually, yes. We prefer to build on tools you already own where they are suitable. Specific tool fit is confirmed during the assessment, before anything is scoped.",
  },
  {
    question: "Who owns the systems and data?",
    answer:
      "You do. Configuration is done in accounts your business owns, and documentation is handed over at the end of each engagement.",
  },
  {
    question: "How is pricing decided?",
    answer:
      "Each engagement is scoped after discovery and an assessment, so the price reflects the work you choose. We do not sell fixed packages.",
  },
  {
    question: "What is the difference between implementation and managed operations?",
    answer:
      "Implementation means we design, build, test and hand over a system your team runs. Managed operations is an additional option, where RayneOps runs agreed parts of that system with you on an ongoing basis.",
  },
  {
    question: "Who is responsible for outreach compliance?",
    answer:
      "Your business is the sender and remains responsible for complying with the laws that apply to your outreach and data. We design workflows with consent, opt-out and approval steps, but we do not provide legal advice.",
  },
];
