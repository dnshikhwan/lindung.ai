import { KeyRound, MessageSquareText, ScanLine } from "lucide-react";
import { MaskingGateFigure } from "@/components/figures/gate/figure";
import { steps } from "@/lib/content";

const STEP_ICONS = {
  Mask: ScanLine,
  Ask: MessageSquareText,
  Restore: KeyRound,
};

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-24 sm:px-6 lg:px-8"
    >
      <div className="flex flex-col items-center gap-4 text-center">
        <h2 className="text-[2rem] font-bold leading-[1.2] tracking-[-0.02em]">
          How it works
        </h2>
        <p className="max-w-[60ch] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Three clear stages keep personal values inside your trusted zone while
          letting an AI model work on the rest of the document.
        </p>
      </div>

      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {steps.map((s) => {
          const Icon = STEP_ICONS[s.title];
          return (
            <li key={s.title} className="flex flex-col items-center gap-3 text-center">
              <span className="inline-flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <h3 className="text-xl font-bold">{s.title}</h3>
              <p className="max-w-[36ch] leading-[1.6] text-muted-foreground">{s.body}</p>
            </li>
          );
        })}
      </ol>

      <MaskingGateFigure />

    </section>
  );
}
