import { Plus } from "lucide-react";

export function Faq({ items }: { items: { question: string; answer: string }[] }) {
  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
      {items.map((item) => (
        <details key={item.question} className="group">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 px-5 py-5 text-left font-medium text-fg hover:bg-bg/60 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <Plus aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle transition-transform duration-200 group-open:rotate-45" />
          </summary>
          <p className="px-5 pb-6 text-sm leading-relaxed text-fg-muted sm:px-6">{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
