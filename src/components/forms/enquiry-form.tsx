"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { LEGAL_DOCUMENTS } from "@/lib/config/legal";
import { FALLBACK_EMAIL, corporateLinks } from "@/lib/config/site";
import { postJson } from "@/lib/http/client";
import {
  BUDGET_RANGES,
  DESCRIPTION_MAX,
  ENQUIRY_FIELDS,
  GTM_CHALLENGES,
  enquirySchema,
  type EnquiryField,
} from "@/lib/validations/enquiry";
import { cn } from "@/lib/utils";

type Values = {
  name: string;
  organization: string;
  email: string;
  phone: string;
  website: string;
  challenge: string;
  description: string;
  budget: string;
  consent: boolean;
  company_fax: string;
};

const EMPTY: Values = {
  name: "",
  organization: "",
  email: "",
  phone: "",
  website: "",
  challenge: "",
  description: "",
  budget: "",
  consent: false,
  company_fax: "",
};

type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; message: string }
  | { kind: "error"; message: string };

type Errors = Partial<Record<EnquiryField, string>>;

const fieldClass =
  "w-full rounded-lg border bg-surface px-3.5 py-2.5 text-[15px] text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

function collectErrors(issues: { path: PropertyKey[]; message: string }[]): Errors {
  const errors: Errors = {};
  for (const issue of issues) {
    const key = issue.path[0] as EnquiryField;
    if (ENQUIRY_FIELDS.includes(key) && !errors[key]) errors[key] = issue.message;
  }
  return errors;
}

/**
 * GTM project enquiry. Validates in the browser for fast feedback, but the server repeats every
 * check. Success is shown only when the server confirms that Brevo accepted the notification.
 */
export function EnquiryForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const startedAt = useRef<number>(0);
  const formRef = useRef<HTMLFormElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  function update<K extends keyof Values>(key: K, value: Values[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    if (errors[key as EnquiryField]) setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function focusFirstError(next: Errors) {
    const first = ENQUIRY_FIELDS.find((field) => next[field]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;

    const elapsedMs = Math.min(86_400_000, Math.max(0, Date.now() - startedAt.current));
    const payload = { ...values, elapsedMs };
    const local = enquirySchema.safeParse(payload);
    if (!local.success) {
      const next = collectErrors(local.error.issues);
      setErrors(next);
      setStatus({ kind: "error", message: "Please correct the highlighted fields." });
      focusFirstError(next);
      return;
    }

    setErrors({});
    setStatus({ kind: "submitting" });
    const result = await postJson("/api/enquiry", payload);

    if (result.ok && result.data.sent) {
      setValues(EMPTY);
      setStatus({ kind: "success", message: result.data.message ?? "Thank you. Your enquiry has been sent." });
      requestAnimationFrame(() => statusRef.current?.focus());
      return;
    }

    if (result.status === 400 && result.data.fieldErrors) {
      const next: Errors = {};
      for (const [key, messages] of Object.entries(result.data.fieldErrors)) {
        if (ENQUIRY_FIELDS.includes(key as EnquiryField) && messages?.[0]) next[key as EnquiryField] = messages[0];
      }
      setErrors(next);
      focusFirstError(next);
    }
    setStatus({
      kind: "error",
      message: result.data.message ?? `We could not send your enquiry. Please email ${FALLBACK_EMAIL}.`,
    });
  }

  if (status.kind === "success") {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="rounded-xl border border-success/30 bg-success-soft p-6 focus:outline-none sm:p-8">
        <CheckCircle2 aria-hidden="true" className="h-6 w-6 text-success" />
        <h2 className="mt-4 font-display text-xl font-semibold text-fg">Enquiry sent</h2>
        <p className="mt-2 text-sm leading-relaxed text-fg-muted">{status.message}</p>
        <p className="mt-4 text-sm leading-relaxed text-fg-muted">
          While you wait, you can read{" "}
          <a href={corporateLinks.insights} className="text-accent underline underline-offset-2">
            RayneOps Insights
          </a>
          .
        </p>
        <Button variant="secondary" size="sm" className="mt-6" onClick={() => setStatus({ kind: "idle" })}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  const describedBy = (field: EnquiryField, hint?: boolean) =>
    cn(hint && `${field}-hint`, errors[field] && `${field}-error`) || undefined;

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate aria-labelledby="enquiry-form-title" className="space-y-6">
      {/* Honeypot: hidden from people and assistive technology. */}
      <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="company_fax">Company fax</label>
        <input
          id="company_fax"
          name="company_fax"
          tabIndex={-1}
          autoComplete="off"
          value={values.company_fax}
          onChange={(e) => update("company_fax", e.target.value)}
        />
      </div>

      <p className="text-sm text-fg-muted">
        Fields marked <span className="text-fg">optional</span> can be left blank. Everything else is required.
      </p>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="name" label="Your name" error={errors.name}>
          <input id="name" name="name" autoComplete="name" required value={values.name} onChange={(e) => update("name", e.target.value)} aria-invalid={!!errors.name} aria-describedby={describedBy("name")} className={cn(fieldClass, errors.name ? "border-error" : "border-border-strong")} />
        </Field>
        <Field id="organization" label="Business or organization" error={errors.organization}>
          <input id="organization" name="organization" autoComplete="organization" required value={values.organization} onChange={(e) => update("organization", e.target.value)} aria-invalid={!!errors.organization} aria-describedby={describedBy("organization")} className={cn(fieldClass, errors.organization ? "border-error" : "border-border-strong")} />
        </Field>
      </div>

      <Field id="email" label="Email" error={errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required value={values.email} onChange={(e) => update("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={describedBy("email")} className={cn(fieldClass, errors.email ? "border-error" : "border-border-strong")} />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field id="phone" label="Phone" optional error={errors.phone}>
          <input id="phone" name="phone" type="tel" autoComplete="tel" inputMode="tel" value={values.phone} onChange={(e) => update("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={describedBy("phone")} className={cn(fieldClass, errors.phone ? "border-error" : "border-border-strong")} />
        </Field>
        <Field id="website" label="Website" optional error={errors.website}>
          <input id="website" name="website" type="text" inputMode="url" autoComplete="url" placeholder="example.com" value={values.website} onChange={(e) => update("website", e.target.value)} aria-invalid={!!errors.website} aria-describedby={describedBy("website")} className={cn(fieldClass, errors.website ? "border-error" : "border-border-strong")} />
        </Field>
      </div>

      <Field id="challenge" label="Main GTM challenge" error={errors.challenge}>
        <select id="challenge" name="challenge" required value={values.challenge} onChange={(e) => update("challenge", e.target.value)} aria-invalid={!!errors.challenge} aria-describedby={describedBy("challenge")} className={cn(fieldClass, errors.challenge ? "border-error" : "border-border-strong")}>
          <option value="" disabled>
            Select the closest match
          </option>
          {GTM_CHALLENGES.map((challenge) => (
            <option key={challenge} value={challenge}>
              {challenge}
            </option>
          ))}
        </select>
      </Field>

      <Field id="description" label="Brief project description" error={errors.description} hint={`What you sell, who to, and what you want to change. ${values.description.length}/${DESCRIPTION_MAX}`}>
        <textarea id="description" name="description" rows={6} required maxLength={DESCRIPTION_MAX} value={values.description} onChange={(e) => update("description", e.target.value)} aria-invalid={!!errors.description} aria-describedby={describedBy("description", true)} className={cn(fieldClass, "resize-y", errors.description ? "border-error" : "border-border-strong")} />
      </Field>

      <Field id="budget" label="Approximate budget" optional error={errors.budget} hint="Helps us suggest a realistic scope. It is not a quote and does not commit you to anything.">
        <select id="budget" name="budget" value={values.budget} onChange={(e) => update("budget", e.target.value)} aria-describedby={describedBy("budget", true)} className={cn(fieldClass, "border-border-strong")}>
          <option value="">Choose a range (optional)</option>
          {BUDGET_RANGES.map((budget) => (
            <option key={budget} value={budget}>
              {budget}
            </option>
          ))}
        </select>
      </Field>

      <div>
        <div className="flex items-start gap-3">
          <input id="consent" name="consent" type="checkbox" checked={values.consent} onChange={(e) => update("consent", e.target.checked)} aria-invalid={!!errors.consent} aria-describedby={errors.consent ? "consent-error" : undefined} className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-accent)]" />
          <label htmlFor="consent" className="text-sm leading-relaxed text-fg-muted">
            I agree that RayneOps may use these details to respond to my enquiry and send me a one-time confirmation email, as described in the{" "}
            {/* New tab, so reading the policy never discards a half-completed enquiry. */}
            <a href={LEGAL_DOCUMENTS.privacy.path} target="_blank" rel="noopener" className="text-accent underline underline-offset-2">
              Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
            </a>
            . I will not be added to any mailing list.
          </label>
        </div>
        {errors.consent ? (
          <p id="consent-error" className="mt-2 text-sm text-error">
            {errors.consent}
          </p>
        ) : null}
      </div>

      <div aria-live="polite">
        {status.kind === "error" ? (
          <p role="alert" className="rounded-xl border border-error/30 bg-error-soft p-4 text-sm text-fg">
            {status.message}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" size="lg" disabled={status.kind === "submitting"}>
          {status.kind === "submitting" ? "Sending…" : "Send enquiry"}
        </Button>
        <p className="text-xs text-fg-subtle">
          Prefer email? Write to{" "}
          <a href={`mailto:${FALLBACK_EMAIL}`} className="underline underline-offset-2 hover:text-fg">
            {FALLBACK_EMAIL}
          </a>
        </p>
      </div>
    </form>
  );
}

function Field({
  id,
  label,
  optional,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label} {optional ? <span className="font-normal text-fg-subtle">(optional)</span> : null}
      </label>
      <div className="mt-2">{children}</div>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
