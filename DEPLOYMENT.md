# Deployment

**Not deployed.** Nothing has been committed, pushed or deployed. Each of those steps needs the owner's authorization.

## 0. Repository readiness checklist

- [ ] `git status` lists no `.env.local`, `.env` or other secret file. `.env.example` is expected; it holds variable names only.
- [ ] `git check-ignore -v .env.local` reports the `.env*` rule, and `git check-ignore .env.example` reports nothing (so it is tracked).
- [ ] `npm run verify` passes locally (§2).
- [ ] Upstash and Brevo credentials are ready to enter in Vercel. They never go in the repository.

## 1. First commit (owner)

The repository is initialized on `main` with no commits yet.

```bash
git status
git add .
git commit -m "Initial commit: RayneOps GTM website"
git remote add origin git@github.com:<org>/rayneops-gtm.git
git push -u origin main
```

`.gitignore` excludes `node_modules`, `.next`, `test-results`, `playwright-report`, `.vercel`, `*.pem`, `*.tsbuildinfo` and every `.env*` file except `.env.example`.

## 2. Verify locally

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium   # first time only
npm run test:e2e                  # port 3310, Brevo and Upstash blank, memory limits explicitly allowed
```

`npm run verify` runs all of these in order (except the browser install). No step sends email or contacts Upstash.

## 3. Create the Vercel project

1. Vercel → Add New → Project → import the GitHub repository.
2. Framework preset: **Next.js**. Build command `next build` (default). Output: default. Node.js **24.x** (or 22.x LTS).
3. Add the Production environment variables from `ENVIRONMENT.md` → "Vercel checklist": the site URL, Brevo and **Upstash**. Mark the Brevo key and Upstash token **Sensitive**. Do **not** add `RATE_LIMIT_ALLOW_MEMORY_FALLBACK`.
4. Deploy. The first deployment gets a `*.vercel.app` URL. robots.txt disallows crawling there.

Without Upstash, a deployment still builds and serves pages, but the enquiry form answers 503 with the direct email address. That is intended.

## 4. Connect the domain

1. Vercel → Project → Settings → Domains → add `gtm.rayneops.dev`.
2. Vercel then shows the exact DNS record to create for `gtm`. Add **that record, as shown**, at the DNS provider for `rayneops.dev`. Do not copy a record from documentation or from another project; values differ between projects and accounts.
3. Wait until Vercel shows the domain as valid and the certificate as issued.
4. Confirm `NEXT_PUBLIC_SITE_URL=https://gtm.rayneops.dev` is set for Production, then **redeploy** (metadata is generated at build time).

## 5. Controlled production smoke test

Use an email address the operator owns (for example, a personal address of the owner), never a third party's. Total: about three enquiries and five emails.

**Before submitting**

- [ ] Brevo → transactional settings: decide on open and click tracking for transactional mail. The approved Privacy and Cookie Policies say Brevo "may" record opens and clicks, so they are accurate either way. Turning tracking off is the recommended, more privacy-protective setting, if your Brevo plan exposes it.
- [ ] Brevo: automatic contact creation from transactional email is off (account setting).

**Enquiry 1: normal path**

- [ ] Submit one enquiry from `https://gtm.rayneops.dev/contact` using the operator's address.
- [ ] The page shows "Enquiry sent".
- [ ] The notification arrives at `rayneops.hq@gmail.com`:
  - [ ] subject `[RayneOps GTM] New project enquiry — <business>`;
  - [ ] Reply-To is the submitter;
  - [ ] it includes "Privacy notice: Acknowledged (Privacy Policy version 2026-11)".
- [ ] One acknowledgement arrives at the operator's address:
  - [ ] subject `We received your RayneOps GTM enquiry`;
  - [ ] Reply-To is `rayneops.hq@gmail.com`;
  - [ ] its Privacy Policy link opens `https://gtm.rayneops.dev/privacy`.
- [ ] Brevo → Transactional → Logs: both messages carry the tag `RAYNEOPS_GTM`.
- [ ] Brevo → Contacts: **no new contact** for the operator's address.
- [ ] Upstash → Data Browser:
  - [ ] keys exist under `rayneops:gtm:rl:gtm-enquiry:` and `rayneops:gtm:dedupe:`;
  - [ ] each key contains only a 64-character hex hash and numbers, no email, name, IP or enquiry text;
  - [ ] each has a TTL (about 21 minutes for the rate-limit keys, 2 minutes for the duplicate key).

**Enquiry 2: duplicate**

- [ ] Within 2 minutes, submit the identical enquiry again. The page says "We already received this enquiry", and **no** further email arrives.

**Enquiry 3: rate limit (optional)**

- [ ] This step sends up to four more pairs of emails to the operator's own inbox. Submit distinct enquiries until the sixth within 10 minutes. It returns "Too many enquiries…", and no email is sent for that one.

**Fail-closed check (optional)**

- [ ] Only do this on a **preview** deployment, with its own Brevo and Upstash values. Set a deliberately wrong `UPSTASH_REDIS_REST_TOKEN` and redeploy. A submission must show the "temporarily unavailable… email rayneops.hq@gmail.com" message, and no email may arrive. Restore the value afterwards.

## 6. Post-deploy checks

- [ ] `https://gtm.rayneops.dev/robots.txt` shows `Allow: /`, `Disallow: /api/` and the sitemap URL.
- [ ] `https://gtm.rayneops.dev/sitemap.xml` lists nine `https://gtm.rayneops.dev/...` URLs.
- [ ] View source on any page: the canonical and `og:url` start with `https://gtm.rayneops.dev`, and searching for `localhost` and `vercel.app` finds nothing.
- [ ] `/does-not-exist` returns 404 with `noindex`.
- [ ] Footer legal links open `/privacy`, `/terms` and `/cookies` on gtm.rayneops.dev. Company links (About RayneOps, Insights) resolve on rayneops.dev.
- [ ] Browser DevTools → Application → Cookies shows no cookies for gtm.rayneops.dev.
- [ ] Add `gtm.rayneops.dev` as a property in Google Search Console and submit the sitemap. Optional: set `GOOGLE_SITE_VERIFICATION`.
- [ ] Share a page link in a messaging app and confirm the Open Graph image renders.

## 7. After launch (separate, authorized work in RayneOps-Web)

- Reduce the corporate `/gtm` page to a concise overview that links to `https://gtm.rayneops.dev` (owner decision A2), so the two sites do not compete for the same queries.
- Optionally note in the corporate policies that subdomains such as gtm.rayneops.dev have their own policies.

## Rollback

- **Code:** Vercel → Deployments → choose the previous good deployment → **Promote to Production**. The site has no database, so no data migration is involved.
- **Environment variables:** an env change applies only after a redeploy. To undo a bad value, restore it and redeploy, or promote the previous deployment (which keeps the values it was built with).
- **Abuse emergency:** set `GTM_ACKNOWLEDGEMENT_ENABLED=false` and redeploy to stop acknowledgements while keeping notifications.
- **Upstash data:** the keys are short-lived. Deleting every `rayneops:gtm:*` key is safe at any time; it only resets the limits. Never delete `rayneops:solutions:*` keys from this project.
