# Security and data-handling review

Scope: `POST /api/enquiry` and everything it touches. Reviewed 2026-11-06, updated 2026-11-07 for production Upstash. There is no database, authentication or admin area.

## Verified protections

| Protection | Implementation | Tested |
|---|---|---|
| Server-side validation | Zod schema re-run on the server (`enquirySchema`). Single-line fields reject CR/LF and control characters; links are rejected in the name and organization fields; challenge and budget accept only fixed values | `enquiry.test.ts`, `route.test.ts` |
| Body size limit | 16 KB, checked against `Content-Length` and the actual bytes → 413 | `route.test.ts` |
| Origin validation | A cross-origin `Origin` header → 403 | `route.test.ts`, E2E |
| Honeypot | Hidden `company_fax` field → generic 202, nothing sent | `route.test.ts` |
| Minimum fill time | `elapsedMs` < 2.5 s → generic 202, nothing sent | `route.test.ts` |
| Rate limiting | 5 per 10 min per hashed IP, Upstash sliding window under `rayneops:gtm:rl:gtm-enquiry:` → 429, no email sent | `route.test.ts`, `route.upstash.test.ts` |
| Duplicate prevention | SHA-256 of email+description, `SET NX PX 120000` under `rayneops:gtm:dedupe:`. Released on a failed send so retries work | `route.test.ts`, `route.upstash.test.ts` |
| Fail closed in production | No Upstash, an Upstash error, or no answer within 3 s → 503 with the direct email, nothing sent. Memory limits only in dev/tests or with an explicit local switch, never on Vercel production | `route.upstash.test.ts` |
| Redis data minimization | Keys and values hold only hashes, counters and timestamps. No raw IP, email, name or enquiry text | `route.upstash.test.ts` |
| Safe subject | Control characters stripped, length capped at 80 | `gtm-templates.test.ts` |
| HTML escaping | Every interpolated value escaped. The visitor's website is shown as text, not a link | `gtm-templates.test.ts` |
| Acknowledgement relay protection | The acknowledgement carries no visitor text except a pattern-checked first name | `gtm-templates.test.ts` |
| Secrets | `BREVO_API_KEY` server-only, sent only in the `api-key` header. No `NEXT_PUBLIC_` secret | `transactional.test.ts` |
| Logging | Only the HTTP status of a failed Brevo send. No bodies, contacts or keys | `route.test.ts` |
| Failure responses | 400/403/405/413/429/502/503 with plain messages and the fallback email. No stack traces or provider details | `route.test.ts`, E2E |
| Headers | CSP (`default-src 'self'`, `frame-ancestors 'none'`, `form-action 'self'`), HSTS, `nosniff`, `X-Frame-Options: DENY`, Referrer-Policy, Permissions-Policy. `X-Powered-By` removed | E2E |
| JSON-LD | Serialized with `<`, `>`, `&`, U+2028 and U+2029 escaped | `seo.test.ts` |

**Changes on 2026-11-06:** the rate-limit key was the raw IP address. It is now `sha256("rayneops-gtm:" + ip)`, so Upstash never stores raw IPs. Behaviour is unchanged.

**Changes on 2026-11-07:**

- **Fixed a fail-open.** Before, any Upstash error fell back to per-instance memory limits, and `@upstash/ratelimit` (v2.2.0) reports `success: true` with `reason: "timeout"` when Redis takes longer than its timeout (5 s by default). An outage or slow store therefore let every request through. Now a timeout or error counts as "unavailable", and production returns 503.
- **Explicit backend selection** (`abuseProtectionBackend` in `src/lib/rate-limit.ts`). Production without Upstash returns 503 instead of silently using memory.
- **Namespace** changed from `rayneops-gtm:` to `rayneops:gtm:`, to match the shared scheme (`rayneops:solutions:` for Solutions). No production data existed under the old prefix.
- Redis calls are bounded at 3 s, with one retry.
- Visible copy now calls RayneOps a "business", not a "company", because RayneOps is not incorporated.

## Limitations to address or accept before public launch

1. **Upstash must be configured in production.** Without it the form is closed (503), which is safe but means no enquiries. **Required before launch.**
2. **Acknowledgement-email abuse.** Anyone can enter a third party's address. The acknowledgement carries no attacker-controlled content, and each IP can trigger at most 5 per 10 minutes across all instances. A distributed bot with many IPs could still trigger many acknowledgements and harm the shared RayneOps sender reputation. Mitigations, in order of effort:
   - (a) Upstash on (item 1), now enforced;
   - (b) monitor Brevo transactional volume for the `gtm-enquiry-acknowledgement` tag;
   - (c) if abuse appears, set `GTM_ACKNOWLEDGEMENT_ENABLED=false` (no redeploy of code needed, only an env change and redeploy);
   - (d) add a CAPTCHA such as Cloudflare Turnstile. That would require updating the Cookie and Privacy Policies.
3. **Weak bot signals.** The honeypot and `elapsedMs` are client-side and easy to fake for a targeted bot. They stop generic form spam only.
4. **Requests without an `Origin` header** (curl, scripts) skip the origin check by design. They still face validation, rate limits and spam checks.
5. **Client IP source.** `x-forwarded-for` (first entry), then `x-real-ip`. On Vercel these are set by the platform. Behind a different proxy, a client-supplied header could spoof the IP and bypass rate limits.
6. **IP hashing is pseudonymization, not anonymization.** An unsalted SHA-256 of an IPv4 address can be reversed by brute force by anyone who can read the Upstash database. The Privacy Policy says the hash is still treated as personal information, and it is kept for at most about 21 minutes. The existing hash was kept as instructed. Optional hardening is an HMAC with a server-side secret (a new env var, `RATE_LIMIT_HASH_SECRET`). That needs no policy change, because the policy says "one-way hash".
10. **Upstash is a single point of availability for the form.** An Upstash outage closes the form, and visitors see the direct email address. That trade-off is deliberate.
7. **CSP uses `'unsafe-inline'` for scripts**, as Next.js inline bootstrap scripts need it without a nonce setup. There is no third-party script, so the practical risk is low. A nonce-based CSP is possible later at the cost of static rendering.
8. **The notification uses the visitor as Reply-To.** Staff replying to a malicious enquiry reply to the attacker. The email footer says "Treat the contents as unverified input."
9. **The inbox is a consumer-style Gmail address.** Account security (2FA, access list) is outside this repository. See `LEGAL_POLICY_CHECKLIST.md` item 10.

## Environment and secrets

- `.gitignore` excludes `.env*`, `.vercel`, `node_modules`, `.next` and test output. `git status` shows no env file in the working tree.
- `.env.example` contains names only, no values.
- No secret has a `NEXT_PUBLIC_` prefix. `NEXT_PUBLIC_SITE_URL` is the only public variable.
