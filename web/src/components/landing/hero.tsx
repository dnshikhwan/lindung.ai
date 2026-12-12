"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Agent, type Pose } from "@/components/landing/agent";
import { HeroStage } from "@/components/landing/hero-stage";
import { buttonVariants } from "@/components/ui/button";
import { actions, greeting, hero } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Hero() {
  const [pose, setPose] = useState<Pose>("idle");
  const [split, setSplit] = useState(50);
  const says = actions.find((a) => a.pose === pose)?.says ?? greeting;

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="flex flex-col items-center gap-6 text-center">
        <h1 className="max-w-[18ch] text-[2.25rem] font-bold leading-[1.1] tracking-[-0.03em] text-balance sm:text-5xl lg:text-[3.5rem]">
          {hero.headline}
        </h1>
        <p className="max-w-[60ch] text-lg leading-[1.6] text-pretty text-muted-foreground">{hero.subline}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-auto gap-2 rounded-full bg-brand px-8 py-3 text-base font-semibold text-brand-foreground hover:bg-brand/90",
            )}
          >
            {hero.cta}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <a
            href="#how-it-works"
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-auto rounded-full px-8 py-3 text-base font-semibold hover:border-brand",
            )}
          >
            How it works
          </a>
        </div>
      </div>

      <div className="mt-16 flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-12">
        <div className="w-56 shrink-0 sm:w-64">
          <Agent pose={pose} />
        </div>
        <div className="flex max-w-sm flex-col items-center gap-4 sm:items-start">
          <p aria-live="polite" className="flex min-h-20 items-center rounded-2xl bg-brand-soft px-6 py-4 text-lg leading-snug text-brand-soft-foreground">
            {says}
          </p>
          <div className="flex gap-2">
            {actions.map((a) => (
              <button
                key={a.pose}
                type="button"
                aria-pressed={pose === a.pose}
                onClick={() => {
                  setPose(a.pose);
                  setSplit(a.split);
                }}
                className="rounded-full border border-border px-5 py-2 text-sm font-semibold hover:border-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-brand-foreground"
              >
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <HeroStage split={split} onSplit={setSplit} />
    </section>
  );
}
