import { Code2, Cpu, Home, ScrollText } from "lucide-react";
import { principles } from "@/lib/content";

const PRINCIPLE_ICONS = [Home, Cpu, ScrollText, Code2];

export function Principles() {
  return (
    <section className="bg-surface-contrast py-16 text-surface-contrast-foreground sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4">
          <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] sm:text-4xl">
            Principles
          </h2>
          <p className="max-w-[60ch] text-base leading-relaxed text-surface-contrast-muted sm:text-lg">
            Built around clear boundaries so you can verify where raw data lives
            and how every reveal is recorded.
          </p>
        </div>

        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-surface-contrast-border bg-surface-contrast-border sm:grid-cols-2">
          {principles.map((p, i) => {
            const Icon = PRINCIPLE_ICONS[i] ?? Code2;
            return (
              <li
                key={p.title}
                className="flex flex-col gap-4 bg-surface-contrast-card p-6 sm:p-9"
              >
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-soft-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-2">
                  <h3 className="text-xl font-bold tracking-[-0.02em] text-surface-contrast-foreground">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-surface-contrast-muted sm:text-base">
                    {p.body}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
