"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SampleBadge } from "@/components/app/sample-badge";
import { homeFor } from "@/components/app/shell";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { reducer } from "@/lib/app/reducer";
import { seedState } from "@/lib/app/samples";
import { STORAGE_KEY, useStore } from "@/lib/app/store";
import type { Account, Role } from "@/lib/app/types";

const ROLE_SUMMARY: Record<Role, string> = {
  ANALYST: "View and upload documents, ask questions",
  OFFICER: "Reveal raw values with a recorded reason",
  AUDITOR: "Review the audit log",
  ADMIN: "Manage documents, audit log, and users",
};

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
        <div className="mx-auto w-full max-w-md px-4 pt-6">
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

      <header className="border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandMark className="size-6" />
              <span className="text-base">
                Lindung<span className="text-brand">.ai</span>
              </span>
            </Link>
            <SampleBadge />
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main
        id="main"
        className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:px-6"
      >
        <Card className="p-2 sm:p-4">
          <CardHeader>
            <CardTitle className="text-xl font-bold tracking-[-0.02em]">
              <h1>Log in</h1>
            </CardTitle>
            <CardDescription>
              Choose an account in{" "}
              <span className="font-medium text-foreground">{workspace}</span>.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="space-y-2">
              {accounts.map((account) => (
                <button
                  key={account.id}
                  type="button"
                  onClick={() => handleSelect(account)}
                  className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-3 text-left transition-colors hover:border-brand/60 hover:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {account.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {ROLE_SUMMARY[account.role]}
                    </span>
                  </span>
                  <span className="shrink-0 rounded-full border border-border bg-surface px-2.5 py-0.5 text-xs font-semibold text-foreground">
                    {account.role}
                  </span>
                </button>
              ))}
            </div>

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full rounded-full"
              onClick={handleReset}
            >
              Start over with the sample workspace
            </Button>
          </CardContent>

          <CardFooter className="justify-between gap-2 text-sm text-muted-foreground">
            <span>Want an empty workspace?</span>
            <Link
              href="/signup"
              className="font-medium text-brand underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Sign up
            </Link>
          </CardFooter>
        </Card>
      </main>
    </div>
  );
}
