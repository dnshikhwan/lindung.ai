import { ArrowLeft, LogIn } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Agent } from "@/components/landing/agent";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "404 — Page not found — Lindung.ai",
  description: "The requested page could not be found in Lindung.ai.",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 py-2 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <BrandMark className="size-6" />
            <span className="text-base leading-none">
              Lindung<span className="text-brand">.ai</span>
            </span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 sm:py-20"
      >
        <section className="flex w-full flex-col items-center gap-6 text-center">
          <div className="flex items-center justify-center gap-2 sm:gap-5">
            <span
              aria-hidden="true"
              className="font-mono text-[4.5rem] leading-none font-bold tracking-[-0.05em] tabular-nums text-brand select-none sm:text-[8rem]"
            >
              4
            </span>
            <div className="w-28 shrink-0 sm:w-44">
              <Agent pose="ask" />
            </div>
            <span
              aria-hidden="true"
              className="font-mono text-[4.5rem] leading-none font-bold tracking-[-0.05em] tabular-nums text-brand select-none sm:text-[8rem]"
            >
              4
            </span>
          </div>

          <div className="flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Badge
                variant="outline"
                className="border-brand-border bg-brand-soft font-mono text-xs font-semibold tabular-nums text-brand-soft-foreground"
              >
                [ROUTE_404]
              </Badge>
              <span className="font-mono text-xs font-semibold tabular-nums text-muted-foreground">
                404
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                Not found
              </span>
            </div>

            <h1 className="font-heading text-3xl leading-[1.1] font-bold tracking-[-0.03em] text-balance text-foreground sm:text-5xl">
              Page not found
            </h1>

            <p className="max-w-[50ch] text-base leading-[1.6] text-pretty text-muted-foreground sm:text-lg">
              Perisai checked behind the shield, but nothing lives at this
              address. Return home or sign in to continue in the workspace.
            </p>
          </div>

          <div className="flex w-full flex-col justify-center gap-3 pt-1 sm:w-auto sm:flex-row">
            <Link
              href="/"
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-auto gap-2 rounded-full bg-brand px-7 py-3 text-base font-semibold text-brand-foreground hover:bg-brand/90",
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to home
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-auto gap-2 rounded-full px-7 py-3 text-base font-semibold hover:border-brand",
              )}
            >
              <LogIn className="size-4" aria-hidden="true" />
              Log in
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
