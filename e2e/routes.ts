export const PAGES = [
  { path: "/", h1: "Build the system behind your pipeline." },
  { path: "/services", h1: "Plan it, build it, then measure it." },
  { path: "/how-we-work", h1: "A process with a decision at every stage." },
  { path: "/use-cases", h1: "What an engagement could look like." },
  { path: "/about", h1: "The go-to-market practice of RayneOps." },
  { path: "/contact", h1: "Discuss your GTM needs" },
  { path: "/privacy", h1: "Privacy Policy" },
  { path: "/terms", h1: "Terms of Use" },
  { path: "/cookies", h1: "Cookie Policy" },
] as const;

export const VIEWPORTS = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
] as const;
