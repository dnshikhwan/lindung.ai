"use client";

import { FilterX, RotateCcw, ScrollText } from "lucide-react";
import { useMemo, useState } from "react";
import { Guard } from "@/components/app/guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/lib/app/store";
import type { AuditAction, AuditEntry } from "@/lib/app/types";
import { cn } from "@/lib/utils";

const ALL_VALUE = "all";

const ACTION_ORDER: AuditAction[] = [
  "LOGIN",
  "UPLOAD",
  "ASK",
  "REVEAL",
  "USER_ADDED",
  "ROLE_CHANGED",
];

const ACTION_LABEL: Record<AuditAction, string> = {
  LOGIN: "Login",
  UPLOAD: "Upload",
  ASK: "Ask",
  REVEAL: "Reveal",
  USER_ADDED: "User added",
  ROLE_CHANGED: "Role changed",
};

function actionBadgeClass(action: AuditAction): string {
  if (action === "REVEAL") {
    return "border-exposed-border bg-exposed-soft text-exposed-foreground";
  }
  if (action === "UPLOAD" || action === "ASK") {
    return "border-brand-border bg-brand-soft text-brand-soft-foreground";
  }
  return "";
}

function dateKey(iso: string): string {
  return iso.slice(0, 10);
}

function formatTimestamp(iso: string): string {
  const date = dateKey(iso);
  const time = iso.slice(11, 16);
  if (date.length === 10 && time.length === 5) {
    return `${date} ${time} UTC`;
  }
  return iso;
}

function sortNewestFirst(entries: AuditEntry[]): AuditEntry[] {
  return [...entries].sort((a, b) => b.at.localeCompare(a.at));
}

export function AuditLog() {
  const { state } = useStore();
  const [userFilter, setUserFilter] = useState<string>(ALL_VALUE);
  const [actionFilter, setActionFilter] = useState<string>(ALL_VALUE);
  const [dateFilter, setDateFilter] = useState<string>(ALL_VALUE);

  const sortedEntries = useMemo(
    () => sortNewestFirst(state.audit),
    [state.audit],
  );

  const userItems = useMemo(() => {
    const names = Array.from(
      new Set(sortedEntries.map((entry) => entry.userName)),
    ).sort((a, b) => a.localeCompare(b));
    return [
      { value: ALL_VALUE, label: "All users" },
      ...names.map((name) => ({ value: name, label: name })),
    ];
  }, [sortedEntries]);

  const actionItems = useMemo(
    () => [
      { value: ALL_VALUE, label: "All actions" },
      ...ACTION_ORDER.map((action) => ({
        value: action,
        label: ACTION_LABEL[action],
      })),
    ],
    [],
  );

  const dateItems = useMemo(() => {
    const dates = Array.from(
      new Set(sortedEntries.map((entry) => dateKey(entry.at))),
    ).sort((a, b) => b.localeCompare(a));
    return [
      { value: ALL_VALUE, label: "All dates" },
      ...dates.map((date) => ({ value: date, label: date })),
    ];
  }, [sortedEntries]);

  const filteredEntries = useMemo(() => {
    return sortedEntries.filter((entry) => {
      if (userFilter !== ALL_VALUE && entry.userName !== userFilter) {
        return false;
      }
      if (actionFilter !== ALL_VALUE && entry.action !== actionFilter) {
        return false;
      }
      if (dateFilter !== ALL_VALUE && dateKey(entry.at) !== dateFilter) {
        return false;
      }
      return true;
    });
  }, [sortedEntries, userFilter, actionFilter, dateFilter]);

  const hasActiveFilters =
    userFilter !== ALL_VALUE ||
    actionFilter !== ALL_VALUE ||
    dateFilter !== ALL_VALUE;

  function clearFilters() {
    setUserFilter(ALL_VALUE);
    setActionFilter(ALL_VALUE);
    setDateFilter(ALL_VALUE);
  }

  const totalCount = sortedEntries.length;
  const shownCount = filteredEntries.length;
  const countText =
    totalCount === 0
      ? "0 entries"
      : hasActiveFilters
        ? `${shownCount} of ${totalCount} ${totalCount === 1 ? "entry" : "entries"}`
        : `${totalCount} ${totalCount === 1 ? "entry" : "entries"}`;

  return (
    <Guard permission="audit">
      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-bold leading-[1.2] tracking-[-0.025em] text-foreground sm:text-3xl">
              Audit log
            </h1>
            <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
              Every sign-in, document upload, question, reveal, and role change
              in this workspace, newest first.
            </p>
          </div>
          <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
            {countText}
          </span>
        </div>

        <Card>
          <CardContent className="flex flex-col gap-4 pt-1">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Field>
                <FieldLabel htmlFor="audit-filter-user">User</FieldLabel>
                <Select
                  items={userItems}
                  value={userFilter}
                  onValueChange={(value) => setUserFilter(value ?? ALL_VALUE)}
                >
                  <SelectTrigger
                    id="audit-filter-user"
                    aria-label="User"
                    className="w-full bg-background"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {userItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="audit-filter-action">Action</FieldLabel>
                <Select
                  items={actionItems}
                  value={actionFilter}
                  onValueChange={(value) => setActionFilter(value ?? ALL_VALUE)}
                >
                  <SelectTrigger
                    id="audit-filter-action"
                    aria-label="Action"
                    className="w-full bg-background"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {actionItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>

              <Field>
                <FieldLabel htmlFor="audit-filter-date">Date</FieldLabel>
                <Select
                  items={dateItems}
                  value={dateFilter}
                  onValueChange={(value) => setDateFilter(value ?? ALL_VALUE)}
                >
                  <SelectTrigger
                    id="audit-filter-date"
                    aria-label="Date"
                    className="w-full bg-background"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {dateItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
            </div>

            {hasActiveFilters && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                >
                  <RotateCcw data-icon="inline-start" aria-hidden="true" />
                  Clear filters
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {totalCount === 0 ? (
          <Card>
            <CardHeader className="items-center gap-3 py-8 text-center">
              <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                <ScrollText className="size-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>Nothing recorded yet</CardTitle>
                <CardDescription className="max-w-[48ch] leading-relaxed">
                  Activity from uploads, questions, reveals, and user changes
                  will appear here.
                </CardDescription>
              </div>
            </CardHeader>
          </Card>
        ) : shownCount === 0 ? (
          <Card>
            <CardHeader className="items-center gap-3 py-8 text-center">
              <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
                <FilterX className="size-5" aria-hidden="true" />
              </div>
              <div className="flex flex-col gap-1">
                <CardTitle>No entries match</CardTitle>
                <CardDescription className="max-w-[48ch] leading-relaxed">
                  Try widening or clearing the active filters to see recorded
                  workspace events.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearFilters}
              >
                <RotateCcw data-icon="inline-start" aria-hidden="true" />
                Clear filters
              </Button>
            </CardHeader>
          </Card>
        ) : (
          <Card className="overflow-hidden py-0">
            <Table>
              <TableHeader className="hidden bg-surface/60 md:table-header-group">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4">Time</TableHead>
                  <TableHead className="px-4">User</TableHead>
                  <TableHead className="px-4">Role</TableHead>
                  <TableHead className="px-4">Action</TableHead>
                  <TableHead className="px-4">Document</TableHead>
                  <TableHead className="px-4">Reason</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEntries.map((entry) => (
                  <TableRow
                    key={entry.id}
                    className="flex flex-col gap-2 border-b p-4 last:border-b-0 md:table-row md:p-0"
                  >
                    <TableCell className="flex items-baseline justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3 md:whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        Time
                      </span>
                      <time
                        dateTime={entry.at}
                        className="font-mono text-xs tabular-nums text-muted-foreground"
                      >
                        {formatTimestamp(entry.at)}
                      </time>
                    </TableCell>

                    <TableCell className="flex items-baseline justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        User
                      </span>
                      <span className="min-w-0 break-words text-right font-medium text-foreground md:text-left">
                        {entry.userName}
                      </span>
                    </TableCell>

                    <TableCell className="flex items-center justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3 md:whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        Role
                      </span>
                      <Badge variant="secondary">{entry.role}</Badge>
                    </TableCell>

                    <TableCell className="flex items-center justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3 md:whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        Action
                      </span>
                      <Badge
                        variant="outline"
                        className={cn(actionBadgeClass(entry.action))}
                      >
                        {ACTION_LABEL[entry.action]}
                      </Badge>
                    </TableCell>

                    <TableCell className="flex items-baseline justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        Document
                      </span>
                      <span className="min-w-0 break-words text-right text-foreground md:text-left">
                        {entry.documentName ?? "–"}
                      </span>
                    </TableCell>

                    <TableCell className="flex items-baseline justify-between gap-3 p-0 whitespace-normal md:table-cell md:px-4 md:py-3">
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xs font-medium text-muted-foreground md:hidden"
                      >
                        Reason
                      </span>
                      <span className="min-w-0 break-words text-right text-muted-foreground md:text-left">
                        {entry.reason ?? "–"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </Guard>
  );
}
