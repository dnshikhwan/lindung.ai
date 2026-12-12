import { ArrowLeft, LogIn } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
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
        className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16"
      >
        <Card className="w-full max-w-lg [--card-spacing:--spacing(5)] sm:[--card-spacing:--spacing(6)]">
          <CardHeader className="gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-surface">
                <BrandMark className="size-7" />
              </div>
              <Badge
                variant="outline"
                className="border-brand-border bg-brand-soft font-mono text-xs font-semibold tabular-nums text-brand-soft-foreground"
              >
                [ROUTE_404]
              </Badge>
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-heading text-2xl leading-[1.15] font-bold tracking-[-0.03em] text-foreground sm:text-3xl">
                Page not found
              </h1>
              <CardDescription className="max-w-[50ch] text-sm leading-relaxed sm:text-base">
                This address does not match any page in Lindung.ai. Return to
                the home page or sign in to continue in the workspace.
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-surface/60 px-4 py-3 text-sm">
              <span className="text-muted-foreground">Status</span>
              <span className="inline-flex items-center gap-2 whitespace-pre-wrap break-words">
                <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                  404
                </span>
                <span className="text-muted-foreground">Not found</span>
              </span>
            </div>
          </CardContent>

          <CardFooter className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/"
              className={cn(buttonVariants(), "h-10 w-full px-5 sm:w-auto")}
            >
              <ArrowLeft data-icon="inline-start" aria-hidden="true" />
              Back to home
            </Link>
            <Link
              href="/login"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 w-full px-5 sm:w-auto",
              )}
            >
              <LogIn data-icon="inline-start" aria-hidden="true" />
              Log in
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
