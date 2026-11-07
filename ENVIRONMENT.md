# Environment variables

The code is the authority: `src/lib/config/site.ts`, `src/lib/config/server-env.ts`, `src/lib/email/transactional.ts`, `src/lib/rate-limit.ts`, `src/app/layout.tsx`, `src/app/robots.ts`.

## Rules

- Set production values in **Vercel → Project → Settings → Environment Variables**. Never commit real values.
- `.gitignore` ignores every `.env*` file **except** `.env.example`, which holds names only.
- Only `NEXT_PUBLIC_*` variables reach the browser. `NEXT_PUBLIC_SITE_URL` is the only one, and it is not a secret.
- Brevo and Upstash values are server-only and are read at request time by `POST /api/enquiry`.
- Without Brevo configured, the form never reports success. It returns 503 with `rayneops.hq@gmail.com` as the fallback.
- Without Upstash in production, the form also returns that 503 and sends nothing. It does not fall back to per-instance memory limits (see "Abuse protection" below).

## Variables, as the code treats them

| Variable | Status in code | If unset | Production value |
|---|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | **Required for production** (has a default) | Falls back to `http://localhost:3000`. Canonicals, sitemap and Open Graph would point to localhost, and robots.txt would block crawling | `https://gtm.rayneops.dev` |
| `BREVO_API_KEY` | **Required** for the form to send | Form returns 503 (unavailable) | Same key as the corporate site |
| `BREVO_SENDER_EMAIL` | **Required** for the form to send | Form returns 503 (unavailable) | Same verified sender as the corporate site |
| `BREVO_SENDER_NAME` | Optional | `RayneOps GTM` | `RayneOps GTM` (or `RayneOps`) |
| `ENQUIRY_RECIPIENT` | Optional | `rayneops.hq@gmail.com` | `rayneops.hq@gmail.com` |
| `GTM_ACKNOWLEDGEMENT_ENABLED` | Optional | On. Only the exact value `false` switches it off | `true`, or leave unset |
| `UPSTASH_REDIS_REST_URL` | **Required for production** (server-only secret) | Production: form returns 503, nothing sent. Dev/tests: in-memory limits | The REST URL of the shared RayneOps Upstash database. GTM keys are prefixed `rayneops:gtm:` |
| `UPSTASH_REDIS_REST_TOKEN` | **Required for production**, with the URL (server-only secret) | As above. One value without the other counts as unset | The database's standard (read/write) REST token. Not the read-only token |
| `RATE_LIMIT_ALLOW_MEMORY_FALLBACK` | Local only | Production build without Upstash returns 503 | **Do not set in Vercel.** `true` lets a local `npm start` (E2E) use memory limits. Ignored when `VERCEL_ENV=production` |
| `GOOGLE_SITE_VERIFICATION` | Optional | No verification tag | Search Console token for `gtm.rayneops.dev` |

Set by Vercel automatically, read by the code: `VERCEL_ENV` (robots.txt blocks crawling on `preview`; in-memory limits are never allowed on `production`) and `NODE_ENV`.

## Abuse protection backends

| Where | Upstash set | Upstash not set | Upstash set but failing or slower than 3 s |
|---|---|---|---|
| Vercel Production | Distributed limits | **503, nothing sent** | **503, nothing sent** |
| Vercel Preview | Distributed limits | 503, nothing sent | 503, nothing sent |
| Local `npm start` with `RATE_LIMIT_ALLOW_MEMORY_FALLBACK=true` (E2E) | Distributed limits | Memory limits | Memory limits |
| `npm run dev`, unit tests | Distributed limits | Memory limits | Memory limits |

Preview deployments normally have no Brevo key, so they return 503 either way. To test the form on a preview, give Preview its own Upstash and Brevo values deliberately.

### Corporate variables intentionally not used

| Variable | Why not |
|---|---|
| `BREVO_NEWSLETTER_LIST_ID`, `BREVO_DOUBLE_OPTIN_TEMPLATE_ID`, `NEWSLETTER_DOUBLE_OPT_IN`, `BREVO_DOUBLE_OPTIN_REDIRECT_URL` | No newsletter signup on this site (owner decision A5). Do not set them here. |
| `BUSINESS_INQUIRY_EMAIL` | Superseded by `ENQUIRY_RECIPIENT`. |
| `SUPABASE_*`, `ADMIN_*` | No database or admin. |
| Any Brevo template ID | GTM email designs are defined in code (`src/lib/email/gtm-templates.ts`). |

## Vercel checklist (Production)

```
NEXT_PUBLIC_SITE_URL=https://gtm.rayneops.dev
BREVO_API_KEY=<same as corporate>
BREVO_SENDER_EMAIL=<same as corporate>
BREVO_SENDER_NAME=RayneOps GTM
ENQUIRY_RECIPIENT=rayneops.hq@gmail.com
GTM_ACKNOWLEDGEMENT_ENABLED=true
UPSTASH_REDIS_REST_URL=<required: shared RayneOps Upstash REST URL>
UPSTASH_REDIS_REST_TOKEN=<required: its read/write REST token>
```

Mark `BREVO_API_KEY` and `UPSTASH_REDIS_REST_TOKEN` as **Sensitive** in Vercel. Do not add `RATE_LIMIT_ALLOW_MEMORY_FALLBACK`. None of these has a `NEXT_PUBLIC_` prefix, and none may be given one.

### Setting up Upstash (the credentials are not in this repository)

1. In the Upstash console, use the shared RayneOps Redis database, or create one (Redis → Create database; pick the region closest to the Vercel function region, `iad1` by default).
2. On the database page, under **REST API**, copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
3. In Vercel → Project → Settings → Environment Variables, add both for **Production** (and Preview only if you want the preview form to work), marked Sensitive.
4. Redeploy. Environment changes apply only to new deployments.
5. Verify (`DEPLOYMENT.md` §7): a test enquiry succeeds, and the Upstash data browser shows keys starting `rayneops:gtm:rl:gtm-enquiry:` and `rayneops:gtm:dedupe:` holding hashes only, which expire on their own.

If the Solutions site shares the database, its keys start `rayneops:solutions:`. The two never read each other's keys.

**Preview:** leave `BREVO_API_KEY` unset so preview deployments cannot send real email. Previews then show the "temporarily unavailable" fallback, and robots.txt blocks crawling.

**Production metadata check:** canonicals, the sitemap and Open Graph URLs come from `NEXT_PUBLIC_SITE_URL` at **build time**. After setting it, redeploy, then confirm that view-source shows `https://gtm.rayneops.dev` and no `localhost` or `vercel.app` (see `DEPLOYMENT.md` §6). The acknowledgement email's privacy link is hard-coded to `https://gtm.rayneops.dev/privacy`, so it is correct in every environment.
