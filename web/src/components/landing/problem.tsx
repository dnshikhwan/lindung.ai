import { ArrowRight, CreditCard, IdCard, Mail, Phone } from "lucide-react";
import { problem } from "@/lib/content";

const DETECTED_TYPES = [
  { label: "IDs", icon: IdCard },
  { label: "Phone numbers", icon: Phone },
  { label: "Emails", icon: Mail },
  { label: "Card numbers", icon: CreditCard },
];

const EXPOSURE_SINKS = ["Prompts", "Logs", "Third-party servers"];

export function Problem() {
  return (
    <section className="border-y border-border bg-surface py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
        <div className="flex flex-col gap-5 lg:col-span-7">
          <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] text-balance text-foreground sm:text-4xl">
            {problem.title}
          </h2>
          <p className="max-w-[62ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {problem.body}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-background p-5 sm:p-6 lg:col-span-5">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between font-mono text-xs uppercase tracking-wider text-muted-foreground">
              <span>Unmasked document</span>
              <span className="rounded-full border border-exposed-border bg-exposed-soft px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-exposed-foreground">
                Exposed
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {DETECTED_TYPES.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="flex items-center gap-2 rounded-lg border border-exposed-border/70 bg-exposed-soft/60 px-3 py-2 text-xs font-medium text-exposed-foreground sm:text-sm"
                >
                  <Icon className="size-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
              <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Sent directly to</span>
              <span className="h-px flex-1 bg-border" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap gap-2">
              {EXPOSURE_SINKS.map((sink) => (
                <span
                  key={sink}
                  className="rounded-full border border-border bg-surface px-3 py-1 font-mono text-xs text-muted-foreground"
                >
                  {sink}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
