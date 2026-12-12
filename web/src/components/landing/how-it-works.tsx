import { KeyRound, MessageSquareText, ScanLine } from "lucide-react";
import { MaskingGateFigure } from "@/components/figures/gate/figure";
import { example, steps } from "@/lib/content";

const TOKEN = /(\[[A-Z]+_[0-9A-F]+\])/;

const STEP_ICONS = {
  Mask: ScanLine,
  Ask: MessageSquareText,
  Restore: KeyRound,
};

function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) =>
        TOKEN.test(part) ? (
          <mark
            key={i}
            className="rounded border border-brand-border bg-brand-soft px-1.5 py-0.5 font-semibold text-brand-soft-foreground"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function MaskExample() {
  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-5 py-3 font-mono text-xs text-muted-foreground">
        <span>Before &amp; After substitution</span>
        <span>Synthetic data only</span>
      </div>

      <div className="grid divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
        <div
          role="group"
          aria-label="Before"
          className="flex flex-col gap-3 p-5 sm:p-7"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Before
            </p>
            <span className="rounded-full border border-exposed-border bg-exposed-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-exposed-foreground">
              Raw input
            </span>
          </div>
          <code className="block whitespace-pre-wrap break-words font-mono text-sm leading-7 text-foreground sm:text-[15px]">
            {example.before}
          </code>
        </div>

        <div
          role="group"
          aria-label="After"
          className="flex flex-col gap-3 bg-surface/40 p-5 sm:p-7"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              After
            </p>
            <span className="rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 font-mono text-[11px] font-medium text-brand-soft-foreground">
              AI payload
            </span>
          </div>
          <code className="block whitespace-pre-wrap break-words font-mono text-sm leading-7 text-foreground sm:text-[15px]">
            <Highlighted text={example.after} />
          </code>
        </div>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="flex flex-col gap-4">
        <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] text-foreground sm:text-4xl">
          How it works
        </h2>
        <p className="max-w-[60ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Three clear stages keep personal values inside your trusted zone while
          letting an AI model work on the rest of the document.
        </p>
      </div>

      <ol className="mt-10 grid divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card md:grid-cols-3 md:divide-x md:divide-y-0">
        {steps.map((s, i) => {
          const Icon = STEP_ICONS[s.title];
          return (
            <li
              key={s.title}
              className="flex flex-col gap-4 p-6 sm:p-8"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-xl border border-brand-border bg-brand-soft text-brand-soft-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                  0{i + 1}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-bold tracking-[-0.02em] text-foreground">
                  {s.title}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {s.body}
                </p>
              </div>
            </li>
          );
        })}
      </ol>

      <MaskingGateFigure />

      <MaskExample />
    </section>
  );
}
