"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { can, type Permission } from "@/lib/app/permissions";
import { useStore } from "@/lib/app/store";
import type { Role } from "@/lib/app/types";
import { cn } from "@/lib/utils";
import { SampleBadge } from "./sample-badge";

type NavItem = {
  href: string;
  label: string;
  permission: Permission;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/app/documents", label: "Documents", permission: "documents" },
  { href: "/app/chat", label: "Chat", permission: "chat" },
  { href: "/app/audit", label: "Audit log", permission: "audit" },
  { href: "/app/users", label: "Users", permission: "users" },
];

export function homeFor(role: Role): "/app/documents" | "/app/audit" {
  return role === "AUDITOR" ? "/app/audit" : "/app/documents";
}

function isNavActive(pathname: string, href: string): boolean {
  if (href === "/app/documents") {
    return (
      pathname === "/app/documents" ||
      pathname.startsWith("/app/documents/") ||
      pathname === "/app/document" ||
      pathname.startsWith("/app/document/")
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const { state, ready, dispatch, me } = useStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !me) {
      router.replace("/login");
    }
  }, [ready, me, router]);

  const noScriptBanner = (
    <noscript>
      <div className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-xl border border-border bg-card p-6 text-card-foreground">
          <p className="text-base font-semibold">This screen needs JavaScript.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Enable JavaScript in your browser to use the workspace prototype.
          </p>
        </div>
      </div>
    </noscript>
  );

  if (!ready || !me) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        {noScriptBanner}
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => can(me.role, item.permission));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {noScriptBanner}

      <header className="sticky top-0 z-20 border-b border-border/80 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <Link
                href={homeFor(me.role)}
                className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <BrandMark className="size-6" />
                <span className="text-base">
                  Lindung<span className="text-brand">.ai</span>
                </span>
              </Link>
              <span
                aria-hidden="true"
                className="hidden text-border sm:inline"
              >
                /
              </span>
              <span className="hidden truncate text-sm font-medium text-muted-foreground sm:inline">
                {state.workspace}
              </span>
              <SampleBadge />
            </div>

            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <label className="sr-only" htmlFor="account-switcher">
                Switch account
              </label>
              <select
                id="account-switcher"
                aria-label="Switch account"
                value={me.id}
                onChange={(event) =>
                  dispatch({ type: "login", accountId: event.target.value })
                }
                className="h-8 max-w-[13rem] truncate rounded-lg border border-input bg-background px-2.5 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 sm:max-w-[16rem]"
              >
                {state.accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} ({account.role})
                  </option>
                ))}
              </select>

              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => dispatch({ type: "logout" })}
              >
                Log out
              </Button>
              <ThemeToggle />
            </div>
          </div>

          <nav
            aria-label="App navigation"
            className="flex flex-wrap items-center gap-1 border-t border-border/60 pt-2"
          >
            {visibleNav.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    active
                      ? "bg-brand-soft text-brand-soft-foreground"
                      : "text-muted-foreground hover:bg-surface hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <main
        id="main"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8"
      >
        {children}
      </main>
    </div>
  );
}
