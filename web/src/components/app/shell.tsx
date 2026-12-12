"use client";

import {
  FileText,
  LogOut,
  MessageSquare,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BrandMark } from "@/components/landing/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { can, type Permission } from "@/lib/app/permissions";
import { useStore } from "@/lib/app/store";
import type { Role } from "@/lib/app/types";
import { cn } from "@/lib/utils";
import { SampleBadge } from "./sample-badge";

type NavItem = {
  href: string;
  label: string;
  permission: Permission;
  icon: LucideIcon;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/app/documents",
    label: "Documents",
    permission: "documents",
    icon: FileText,
  },
  {
    href: "/app/chat",
    label: "Chat",
    permission: "chat",
    icon: MessageSquare,
  },
  {
    href: "/app/audit",
    label: "Audit log",
    permission: "audit",
    icon: ScrollText,
  },
  {
    href: "/app/users",
    label: "Users",
    permission: "users",
    icon: Users,
  },
];

const ROLE_SUMMARY: Record<Role, string> = {
  ANALYST: "Upload documents and ask questions on masked text.",
  OFFICER: "Ask questions and reveal raw values with a logged reason.",
  AUDITOR: "Read-only access to the workspace audit log.",
  ADMIN: "Manage workspace users, documents, and audit log.",
};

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
  const accountItems = state.accounts.map((account) => ({
    value: account.id,
    label: `${account.name} (${account.role})`,
  }));

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {noScriptBanner}

      <header className="sticky top-0 z-20 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={homeFor(me.role)}
              className="flex shrink-0 items-center gap-2 rounded-md font-bold tracking-[-0.025em] text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <BrandMark className="size-6" />
              <span className="text-base leading-none">
                Lindung<span className="text-brand">.ai</span>
              </span>
            </Link>
            <Separator
              orientation="vertical"
              className="hidden h-4 sm:block"
            />
            <span className="hidden max-w-[14rem] truncate text-sm font-medium text-muted-foreground sm:inline lg:max-w-[20rem]">
              {state.workspace}
            </span>
            <SampleBadge />
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Select
              items={accountItems}
              value={me.id}
              onValueChange={(value) => {
                if (value) {
                  dispatch({ type: "login", accountId: value });
                }
              }}
            >
              <SelectTrigger
                aria-label="Switch account"
                className="max-w-[13rem] bg-surface sm:max-w-[16rem]"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="end">
                <SelectGroup>
                  {accountItems.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => dispatch({ type: "logout" })}
            >
              <LogOut data-icon="inline-start" aria-hidden="true" />
              <span className="hidden sm:inline">Log out</span>
              <span className="sr-only sm:hidden">Log out</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex min-w-0 flex-1 flex-col md:flex-row">
        <aside className="border-b border-border bg-surface/60 md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-b-0">
          <div className="flex flex-col gap-4 p-3 sm:px-6 md:flex-1 md:p-4">
            <nav
              aria-label="App navigation"
              className="flex flex-wrap items-center gap-1 md:flex-col md:items-stretch md:gap-1"
            >
              {visibleNav.map((item) => {
                const active = isNavActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm leading-snug font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                      active
                        ? "bg-brand-soft font-semibold text-brand-soft-foreground"
                        : "text-muted-foreground hover:bg-background hover:text-foreground",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-brand" : "text-muted-foreground",
                      )}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="mt-auto hidden flex-col gap-3 md:flex">
              <Separator />
              <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {me.name}
                  </span>
                  <Badge variant="secondary">{me.role}</Badge>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {ROLE_SUMMARY[me.role]}
                </p>
              </div>
            </div>
          </div>
        </aside>

        <main
          id="main"
          className="min-w-0 flex-1 bg-background"
        >
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
