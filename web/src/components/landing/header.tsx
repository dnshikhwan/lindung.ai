import Link from "next/link";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const navLinkClass =
  "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <a
          href="#main"
          className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-2.5"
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
          <Link
            href="/login"
            className={cn(
              buttonVariants({ variant: "ghost", size: "sm" }),
              "h-8 rounded-full px-2.5 text-sm font-medium text-muted-foreground hover:text-foreground sm:h-9 sm:px-3.5",
            )}
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className={cn(
              buttonVariants({ variant: "default", size: "sm" }),
              "h-8 rounded-full bg-brand px-3.5 text-sm font-semibold text-brand-foreground hover:bg-brand/90 sm:h-9 sm:px-4",
            )}
          >
            Sign up
          </Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
