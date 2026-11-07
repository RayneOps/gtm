# Legal documents: status and checklist

**Status: approved by the owner (November 2026) and published without a draft notice.** Two factual amendments were made on 2026-11-07, because production behaviour changed (§2). Please re-confirm them.

| Page | Source | Last updated |
|---|---|---|
| `/privacy`: Privacy Policy | `src/app/privacy/page.tsx` | November 2026 (version `2026-11`) |
| `/terms`: Terms of Use | `src/app/terms/page.tsx` | November 2026 |
| `/cookies`: Cookie Policy | `src/app/cookies/page.tsx` | November 2026 |

Dates and versions live in `src/lib/config/legal.ts`. Change a date only when a document changes materially. The Privacy Policy version is written into every enquiry notification ("Privacy notice: Acknowledged (Privacy Policy version 2026-11)").

**Operator identity.** RayneOps is an unregistered business brand operating in Nigeria. The documents name the operator only as "RayneOps". They do not claim registration, incorporation, a CAC number, a legal form or an address. `legal.test.ts` fails if any page calls RayneOps a company, registered, incorporated, Ltd, Limited or LLC, or includes a CAC/RC number.

## 1. Claims verified against the code

Each factual statement in the policies maps to code. Automated tests re-check the ones marked **T**.

| Claim | Where it is true | Test |
|---|---|---|
| Form fields: name, business/organization, email, optional phone, optional website, challenge (fixed list), description (≤3,000 chars), optional budget (fixed list), acknowledgement | `src/lib/validations/enquiry.ts` | **T** `legal.test.ts` (policy table ↔ schema keys) |
| Hidden spam-trap field and time-on-form check (<2.5 s treated as automated), not included in emails | `enquiry.ts` (`company_fax`, `elapsedMs`, `MIN_FILL_MS`), `route.ts`, `gtm-templates.ts` | **T** `route.test.ts` |
| Submission time, website source and policy version recorded in the notification | `gtm-templates.ts` `notificationEmail` | **T** `gtm-templates.test.ts`, `legal.test.ts` |
| Acknowledgement sent only after Brevo accepts the notification; contains no enquiry content | `route.ts`, `acknowledgementEmail` | **T** `route.test.ts`, `gtm-templates.test.ts` |
| No Brevo contact created or updated; no lists; no double opt-in | `transactional.ts` calls only `/v3/smtp/email` | **T** `route.test.ts`, `transactional.test.ts` |
| Enquiries go to the central Gmail inbox (`ENQUIRY_RECIPIENT`, default `rayneops.hq@gmail.com`) | `server-env.ts`, `route.ts` | **T** `route.test.ts` |
| Rate limit: 5 per 10 min per connection; key is a SHA-256 hash of the IP | `config/limits.ts`, `rate-limit.ts`, `route.ts` | **T** `route.test.ts`, `route.upstash.test.ts`, `legal.test.ts` |
| Upstash stores only a hashed IP with counters (about 21 min) and a hashed fingerprint (2 min); no enquiry content; analytics off | `rate-limit.ts` (`SET NX PX`, sliding window `PEXPIRE window*2+1000`, `analytics: false`) | **T** `route.upstash.test.ts` (keys, TTL arguments, no raw data) |
| **Amended:** Upstash is listed as a provider without "(if enabled)", because it is required in production | `rate-limit.ts` `abuseProtectionBackend` | **T** `legal.test.ts` |
| **Amended:** if this protection is unavailable, the form stops accepting enquiries and asks visitors to email | `route.ts` → 503 with the direct email | **T** `route.upstash.test.ts`, `legal.test.ts` |
| 16 KB request limit; cross-origin posts rejected; HTML escaping; API key server-only | `http/api.ts`, `route.ts`, `gtm-templates.ts`, `transactional.ts` | **T** `route.test.ts` |
| No enquiry contents or keys in application logs (only the HTTP status of a failed send) | `transactional.ts` | **T** `route.test.ts`, `route.upstash.test.ts` |
| No website database, accounts or payments | Repository has none | — |
| No cookies, no web storage, no analytics, no third-party scripts or fonts | No `Set-Cookie` on any route; no `document.cookie` or storage in source or bundles; fonts self-hosted by `next/font` | **T** `e2e/legal.spec.ts` |
| Brevo "may" record opens and clicks, depending on account settings | Account setting, not code | Owner check (§3, item 4) |
| HTTPS | Vercel TLS plus `Strict-Transport-Security` header (`next.config.ts`) | **T** `e2e/seo.spec.ts` |

## 2. Amendments made on 2026-11-07 (owner to re-confirm)

Production now refuses enquiries when distributed abuse protection is unavailable, instead of falling back to server memory. Two statements in the approved Privacy Policy would otherwise have been inaccurate.

| Section | Before (approved text) | After (published text) |
|---|---|---|
| Service providers table, provider name | "Upstash (if enabled)" | "Upstash" |
| Service providers table, Upstash role | "…duplicate-submission protection. It is not used for analytics." | "…duplicate-submission protection. It is not used for analytics, and it does not receive the content of your enquiry." |
| How long we keep information | "Where Upstash is not in use, equivalent records are held briefly in server memory and are lost when the server restarts." | "If this protection is unavailable, the form temporarily stops accepting enquiries and asks you to email us instead." |

No other policy text changed. The Terms and Cookie Policy are unchanged; the Cookie Policy's Upstash description was already accurate. The "Last updated" date stays at November 2026.

Outside the policies, visible marketing copy (About page and footer) now calls RayneOps an "AI technology business", not a "company", because "company" can imply incorporation.

## 3. Owner decisions still open

These do not block publication of the approved documents, but they are the owner's to decide.

1. **Identification of the person behind the brand.** Nigeria's data-protection law (the NDPA 2023) and laws elsewhere generally expect a privacy notice to identify the data controller and how to contact them. For an unregistered brand, the controller is in law the individual (or individuals) operating it. The policies currently identify "RayneOps" and a contact email only. Ask a Nigerian adviser whether the operator's name must be published. Nothing has been added or invented.
2. **Regulator and jurisdiction.** The policy says users may complain to "a data-protection or privacy regulator". If Nigerian law is chosen as the frame, consider naming the Nigeria Data Protection Commission (NDPC).
3. **Governing law in the Terms.** Still deliberately omitted. Add a clause once decided.
4. **Brevo open and click tracking.** Recommended: switch it off for transactional mail if your Brevo plan offers the setting. The policies say "may" and remain accurate either way. The Brevo transactional send API used here has no per-message tracking switch that I could verify, so this is an account setting, not code.
5. **Brevo contact auto-creation.** Confirm in the smoke test (`DEPLOYMENT.md` §5) that no contact is created.
6. **Inbox retention.** No fixed period is stated, by design. Decide one for the Gmail inbox if you want to publish it.
7. **Inbox access and provider terms.** Confirm who can access `rayneops.hq@gmail.com`, and that data-processing terms are accepted for Brevo, Vercel, Upstash and Google. A consumer Gmail account may not offer a data-processing agreement; a Google Workspace mailbox would.
8. **Corporate policies.** Optionally have rayneops.dev's policies say that subdomains such as gtm.rayneops.dev have their own policies.

## 4. Sign-off

- [x] Owner approves the three documents for publication (November 2026)
- [ ] Owner re-confirms the 2026-11-07 amendments (§2)
- [ ] Brevo tracking and contact settings checked (§3, items 4–5)
- [ ] Decision on identifying the operator (§3, item 1)
