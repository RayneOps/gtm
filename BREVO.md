# Brevo integration

Shared RayneOps Brevo account, same API key, same verified sender, same central inbox as the corporate site. No separate email infrastructure.

## What is sent

| Email | To | Reply-To | Subject | Tags |
|---|---|---|---|---|
| Notification | `ENQUIRY_RECIPIENT` (default `rayneops.hq@gmail.com`) | The visitor | `[RayneOps GTM] New project enquiry — {business name}` | `RAYNEOPS_GTM`, `gtm-enquiry-notification` |
| Acknowledgement (only after the notification succeeds) | The visitor | `ENQUIRY_RECIPIENT` | `We received your RayneOps GTM enquiry` | `RAYNEOPS_GTM`, `gtm-enquiry-acknowledgement` |

Both use one endpoint: `POST https://api.brevo.com/v3/smtp/email`. The designs are in `src/lib/email/gtm-templates.ts`: an obsidian header band with a cobalt rule, distinct from the corporate plain template. Both have an HTML and a plain-text part.

The notification contains:

- name, organization, email, phone, website, GTM challenge, budget range
- submitted time, in UTC and ISO format
- the privacy acknowledgement and policy version ("Acknowledged (Privacy Policy version 2026-11)")
- website source `gtm.rayneops.dev`
- the project description

The acknowledgement links to `https://gtm.rayneops.dev/privacy`, hard-coded to production so the link is right in every environment. It deliberately contains **no visitor-supplied content** except a first name that passes a strict name pattern. Anyone can type someone else's address into a form, so echoing their text would let the form be used to send arbitrary content to third parties.

## What is never done

- No Brevo contact is created or updated. The Contacts, Lists and double opt-in endpoints are never called. A unit test asserts this.
- No newsletter subscription. The enquiry form has no opt-in (owner decision A5). Existing contacts' consent and unsubscribe status are never touched.
- No personal data, request bodies, Brevo response bodies or API keys are logged. Only the HTTP status of a failed send is logged.
- No real email is sent in tests: unit tests mock `fetch`, and E2E runs with Brevo unconfigured.

## Source metadata

`RAYNEOPS_GTM` is applied as a **Brevo transactional tag**, so GTM mail can be filtered in Brevo → Transactional → Logs and statistics. Because no contacts are created, the corporate `SOURCE` contact attribute is not written. If a GTM newsletter or contact sync is added in future, use `SOURCE=RAYNEOPS_GTM` and the existing list and double opt-in flow.

## Failure behaviour

| Condition | HTTP | Visitor sees |
|---|---|---|
| Brevo not configured | 503 | "Temporarily unavailable. Please email rayneops.hq@gmail.com" |
| Production without Upstash, or Upstash erroring or slower than 3 s | 503 | Same message. Nothing is sent, so the form cannot be used to send unlimited mail while limits are down |
| Notification rejected or network/timeout (10 s) | 502 | "Could not send… email rayneops.hq@gmail.com". Retry is allowed immediately |
| Notification OK, acknowledgement fails | 201 | Success ("We will reply to the email address you gave") |
| Same email+description within 2 min | 200 | "We already received this enquiry". Nothing sent |
| Honeypot filled or submitted in under 2.5 s | 202 | Generic "Thank you", nothing sent (bots learn nothing) |
| Over 5 per 10 min per IP (shared across instances via Upstash) | 429 | "Too many enquiries…". Nothing sent |
| Cross-origin browser POST | 403 | — |
| Body over 16 KB | 413 | "This enquiry is too long" |
| Invalid fields | 400 | Field-level messages |

Brevo accepting a message is not proof of inbox delivery.

## One-time Brevo checks before launch

0. Check whether open and click tracking is enabled for transactional mail, and switch it off if your plan allows (recommended). The code cannot control this: the request body sent to `/v3/smtp/email` has no tracking field that I could verify, so it is an account setting. The policies say Brevo "may" track, so they stay accurate either way (`LEGAL_POLICY_CHECKLIST.md` §3, item 4).

1. The sender in `BREVO_SENDER_EMAIL` is verified, and its domain is authenticated (SPF, DKIM, DMARC). This should already be the case for the corporate site.
2. Brevo does not auto-create contacts from transactional sends (account setting). Verify with the controlled smoke test in `DEPLOYMENT.md` §5, using an address the operator owns.
3. The API key used has transactional-email permission. If you prefer least privilege, a separate key restricted to SMTP/transactional can be created in the same account and used here.
