const STAGES = [
  { n: "01", name: "Target", detail: "Ideal customer · segments", approval: true },
  { n: "02", name: "Research", detail: "Accounts · contacts · sources", approval: false },
  { n: "03", name: "Qualify", detail: "Criteria · scoring · routing", approval: false },
  { n: "04", name: "Engage", detail: "Sequences · messages", approval: true },
  { n: "05", name: "Follow up", detail: "Owners · tasks · timings", approval: false },
  { n: "06", name: "Measure", detail: "Pipeline · agreed metrics", approval: false },
];

/**
 * A static diagram of how a GTM system's stages connect. It shows structure, not data:
 * no numbers, counters or simulated activity. The travelling dot is decorative only.
 */
export function SystemMap() {
  return (
    <figure className="app-window relative overflow-hidden rounded-2xl bg-surface">
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-border-strong" />
        </div>
        <span className="font-display text-xs font-medium tracking-wide text-fg-muted">GTM system map</span>
      </div>

      <div className="relative px-5 py-6 sm:px-7">
        {/* Vertical signal path behind the stage nodes. */}
        <div aria-hidden="true" className="signal-line absolute bottom-16 left-[2.35rem] top-9 w-px sm:left-[2.85rem]">
          <span className="signal-pulse absolute -left-[3px] top-0 block h-[7px] w-[7px] rounded-full bg-[var(--color-teal)] shadow-[0_0_12px_var(--color-teal)]" />
        </div>

        <ol className="relative space-y-3">
          {STAGES.map((stage) => (
            <li key={stage.n} className="flex items-center gap-4">
              <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface-raised font-display text-xs font-semibold text-accent">
                {stage.n}
              </span>
              <div className="flex min-w-0 flex-1 items-center justify-between gap-3 rounded-lg border border-border bg-bg/40 px-3.5 py-2.5">
                <div className="min-w-0">
                  <p className="font-display text-sm font-semibold text-fg">{stage.name}</p>
                  <p className="truncate text-xs text-fg-muted">{stage.detail}</p>
                </div>
                {stage.approval ? (
                  <span className="shrink-0 rounded-full border border-accent-soft-border bg-accent-soft px-2 py-0.5 text-[11px] font-medium text-accent-strong">
                    You approve
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center gap-3 rounded-lg border border-dashed border-border-strong px-3.5 py-2.5 text-xs text-fg-muted">
          <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-teal" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M15.5 6.5A6 6 0 1 0 16 12" strokeLinecap="round" />
            <path d="M16 3v4h-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span>
            <span className="font-medium text-fg">Review and adjust:</span> results feed back into targeting.
          </span>
        </div>
      </div>

      <figcaption className="border-t border-border px-5 py-3 text-xs text-fg-subtle sm:px-7">
        Diagram of a typical GTM system. Not live data.
      </figcaption>
    </figure>
  );
}
