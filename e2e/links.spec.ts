import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

// Crawls every link on every page. Internal links must resolve (status < 400) and every
// #fragment must exist on its target page. External links must be https and point only to the
// approved corporate domain or mailto; their reachability is checked separately before launch.

const ALLOWED_EXTERNAL = new Set(["rayneops.dev"]);

test("all internal links and anchors resolve; external links are approved", async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const internal = new Set<string>();
  const external = new Set<string>();

  for (const route of PAGES) {
    await page.goto(route.path);
    const hrefs = await page.$$eval("a[href]", (anchors) => anchors.map((a) => (a as HTMLAnchorElement).href));
    for (const href of hrefs) {
      if (href.startsWith("mailto:")) {
        expect(href).toBe("mailto:rayneops.hq@gmail.com");
        continue;
      }
      const url = new URL(href);
      if (url.origin === origin) internal.add(url.pathname + url.hash);
      else external.add(href);
    }
  }

  // Group fragments by page so each target page is loaded once, however many anchors point to it.
  const fragmentsByPath = new Map<string, Set<string>>();
  for (const link of internal) {
    const [pathname, fragment] = link.split("#");
    if (!fragmentsByPath.has(pathname)) fragmentsByPath.set(pathname, new Set());
    if (fragment) fragmentsByPath.get(pathname)!.add(fragment);
  }
  for (const [pathname, fragments] of fragmentsByPath) {
    expect((await request.get(pathname)).status(), pathname).toBeLessThan(400);
    if (!fragments.size) continue;
    await page.goto(pathname);
    const ids = await page.$$eval("[id]", (els) => els.map((el) => el.id));
    // Exactly one element per target id: present and unambiguous.
    for (const fragment of fragments) expect(ids.filter((id) => id === fragment).length, `${pathname}#${fragment}`).toBe(1);
  }

  for (const href of external) {
    const url = new URL(href);
    expect(url.protocol, href).toBe("https:");
    expect(ALLOWED_EXTERNAL.has(url.hostname), href).toBe(true);
  }

  test.info().annotations.push({ type: "links", description: `${internal.size} internal, ${external.size} external` });
  console.log(`[links] internal: ${[...internal].sort().join(", ")}`);
  console.log(`[links] external: ${[...external].sort().join(", ")}`);
});
