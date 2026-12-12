import { ArrowUpRight } from "lucide-react";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { GITHUB_URL } from "@/lib/content";

const navLinkClass =
  "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <a
          href="#main"
          className="flex items-center gap-2.5 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <BrandMark className="size-6 sm:size-7" />
          <span className="text-base sm:text-lg">
            Lindung<span className="text-brand">.ai</span>
          </span>
        </a>

        <nav aria-label="Main" className="flex items-center gap-1 sm:gap-2">
          <a className={`${navLinkClass} hidden md:inline`} href="#how-it-works">
            How it works
          </a>
          <a className={`${navLinkClass} hidden md:inline`} href="#data">
            Data handling
          </a>
          <a className={`${navLinkClass} hidden md:inline`} href="#roadmap">
            Roadmap
          </a>
          <a className={`${navLinkClass} hidden md:inline`} href="#faq">
            Questions
          </a>
          <a
            className="hidden items-center gap-1 rounded-full border border-border bg-surface px-3.5 py-1.5 text-sm font-medium whitespace-nowrap text-foreground transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
