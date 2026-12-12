"use client";

import {
  ArrowRight,
  Building2,
  Eye,
  FileText,
  RotateCcw,
  ScrollText,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ComponentType } from "react";
import { SampleBadge } from "@/components/app/sample-badge";
import { homeFor } from "@/components/app/shell";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { reducer } from "@/lib/app/reducer";
import { seedState } from "@/lib/app/samples";
import { STORAGE_KEY, useStore } from "@/lib/app/store";
import type { Account, Role } from "@/lib/app/types";

const ROLE_META: Record<
  Role,
  {
    summary: string;
    scope: string;
    icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  }
> = {
  ANALYST: {
    summary: "View and upload documents, ask questions",
    scope: "Documents · Chat",
    icon: FileText,
  },
  OFFICER: {
    summary: "Reveal raw values with a recorded reason",
    scope: "Documents · Chat · Reveal",
    icon: Eye,
  },
  AUDITOR: {
    summary: "Review the audit log",
    scope: "Audit log only",
    icon: ScrollText,
  },
  ADMIN: {
    summary: "Manage documents, audit log, and users",
    scope: "Documents · Chat · Audit · Users",
    icon: Users,
  },
};

const ROLE_ORDER: Role[] = ["ANALYST", "OFFICER", "AUDITOR", "ADMIN"];

export function LoginPicker() {
  const { state, dispatch } = useStore();
  const router = useRouter();
  const [resetToSample, setResetToSample] = useState(false);

  const workspace = resetToSample ? seedState.workspace : state.workspace;
  const accounts = resetToSample ? seedState.accounts : state.accounts;

  function handleSelect(account: Account) {
    if (resetToSample) {
      const next = reducer(
        seedState,
        { type: "login", accountId: account.id },
        new Date().toISOString(),
      );
      try {
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota or privacy-mode errors.
      }
      router.push(homeFor(account.role));
      return;
    }

    dispatch({ type: "login", accountId: account.id });
    router.push(homeFor(account.role));
  }

  function handleReset() {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setResetToSample(true);
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <noscript>
        <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-5 text-card-foreground">
            <p className="text-base font-semibold">
              This screen needs JavaScript.
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Enable JavaScript in your browser to choose a sample account.
            </p>
          </div>
        </div>
      </noscript>

      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandMark className="size-6 sm:size-7" />
              <span className="text-base sm:text-lg">
                Lindung<span className="text-brand">.ai</span>
              </span>
            </Link>
            <SampleBadge />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/signup"
              className="rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Sign up
            </Link>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-16"
      >
        <div className="grid w-full grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
          <aside
            aria-label="Role access overview"
            className="order-2 flex flex-col gap-6 rounded-2xl border border-surface-contrast-border bg-surface-contrast p-6 text-surface-contrast-foreground sm:p-8 lg:order-1 lg:col-span-5"
          >
            <div className="flex flex-col gap-3">
              <h2 className="text-2xl font-bold leading-[1.15] tracking-[-0.03em] text-balance sm:text-3xl">
                Four roles, clear boundaries
              </h2>
              <p className="text-sm leading-relaxed text-pretty text-surface-contrast-muted sm:text-base">
                Pick any account to see what that role can open. You can switch
                accounts at any time from the workspace header.
              </p>
            </div>

            <ul className="overflow-hidden rounded-xl border border-surface-contrast-border bg-surface-contrast-card divide-y divide-surface-contrast-border">
              {ROLE_ORDER.map((role) => {
                const meta = ROLE_META[role];
                const Icon = meta.icon;
                return (
                  <li
                    key={role}
                    className="flex items-center justify-between gap-3 px-4 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand-soft-foreground">
                        <Icon className="size-4" aria-hidden={true} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold tracking-wide text-surface-contrast-foreground">
                          {role}
                        </p>
                        <p className="truncate text-xs text-surface-contrast-muted">
                          {meta.scope}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          <section className="order-1 lg:order-2 lg:col-span-7">
            <Card className="rounded-2xl [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(8)]">
              <CardHeader className="gap-2">
                <CardTitle className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] sm:text-3xl">
                  <h1>Log in</h1>
                </CardTitle>
                <CardDescription className="text-sm leading-relaxed sm:text-base">
                  Choose an account to enter the workspace. No password is
                  required.
                </CardDescription>
              </CardHeader>

              <CardContent className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-4 py-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Building2
                      className="size-4 shrink-0 text-brand"
                      aria-hidden="true"
                    />
                    <span className="truncate text-sm font-semibold text-foreground">
                      {workspace}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                    {accounts.length}{" "}
                    {accounts.length === 1 ? "account" : "accounts"}
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {accounts.map((account) => {
                    const meta = ROLE_META[account.role];
                    const Icon = meta.icon;
                    return (
                      <button
                        key={account.id}
                        type="button"
                        onClick={() => handleSelect(account)}
                        className="group flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-border bg-background px-4 py-3.5 text-left transition-colors hover:border-brand/60 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        <span className="flex min-w-0 items-center gap-3.5">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground transition-colors group-hover:border-brand-border group-hover:bg-brand-soft group-hover:text-brand-soft-foreground">
                            <Icon className="size-4" aria-hidden={true} />
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-foreground sm:text-base">
                              {account.name}
                            </span>
                            <span className="mt-0.5 block text-xs leading-snug text-muted-foreground sm:text-sm">
                              {meta.summary}
                            </span>
                          </span>
                        </span>

                        <span className="flex shrink-0 items-center gap-2">
                          <Badge variant="outline">{account.role}</Badge>
                          <ArrowRight
                            className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Separator />

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-11 w-full rounded-full"
                  onClick={handleReset}
                >
                  <RotateCcw data-icon="inline-start" aria-hidden="true" />
                  Start over with the sample workspace
                </Button>
              </CardContent>

              <CardFooter className="justify-between gap-3 text-sm text-muted-foreground">
                <span>Want to start with an empty workspace?</span>
                <Link
                  href="/signup"
                  className="shrink-0 font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Sign up
                </Link>
              </CardFooter>
            </Card>
          </section>
        </div>
      </main>
    </div>
  );
}
