import { ArrowUpRight } from "lucide-react";
import { HeroStage } from "@/components/landing/hero-stage";
import { GITHUB_URL, hero } from "@/lib/content";

export function Hero() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-16 lg:px-8 lg:pt-20">
      <div className="flex flex-col gap-8">
        <h1 className="max-w-4xl text-4xl font-bold leading-[1.03] tracking-[-0.035em] text-balance text-foreground sm:text-6xl lg:text-[4.5rem]">
          {hero.headline}
        </h1>

        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <p className="max-w-[60ch] text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">
            {hero.subline}
          </p>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-sm font-semibold text-brand-foreground shadow-sm transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:text-base"
          >
            {hero.cta}
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <HeroStage />
    </section>
  );
}
