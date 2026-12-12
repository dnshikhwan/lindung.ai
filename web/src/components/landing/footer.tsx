import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/landing/brand-mark";
import { FOOTER_NOTE, GITHUB_URL } from "@/lib/content";

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2.5 font-bold tracking-[-0.025em] text-foreground">
            <BrandMark className="size-6" />
            <span>
              Lindung<span className="text-brand">.ai</span>
            </span>
          </div>

          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-brand hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Lindung.ai on GitHub
            <ArrowUpRight className="size-4" aria-hidden="true" />
          </a>
        </div>

        <p className="border-t border-border pt-6 font-mono text-xs text-muted-foreground">
          {FOOTER_NOTE}
        </p>
      </div>
    </footer>
  );
}
