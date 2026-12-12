"use client";

import { ChevronRight, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useStore } from "@/lib/app/store";
import type { Doc } from "@/lib/app/types";
import { AddSample } from "./add-sample";
import { StatusLabel } from "./status-label";

const ADVANCE_MS = 1200;

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return dateFormatter.format(date);
}

export function piiCount(doc: Doc): number {
  return doc.segments.reduce(
    (count, segment) => ("token" in segment ? count + 1 : count),
    0,
  );
}

export function DocumentsTable() {
  const { state, ready, dispatch } = useStore();

  const inProgressKey = state.docs
    .filter((doc) => doc.status === "uploaded" || doc.status === "masked")
    .map((doc) => `${doc.id}:${doc.status}`)
    .join(",");

  useEffect(() => {
    if (!ready || !inProgressKey) return;
    const docIds = inProgressKey
      .split(",")
      .map((entry) => entry.split(":")[0]);
    const timer = window.setTimeout(() => {
      for (const docId of docIds) {
        dispatch({ type: "advance", docId });
      }
    }, ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [ready, inProgressKey, dispatch]);

  if (state.docs.length === 0) {
    return (
      <Card>
        <CardHeader className="items-start gap-3 pt-6 sm:items-center sm:text-center">
          <div className="flex size-11 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
            <FileText className="size-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle>No documents yet</CardTitle>
            <CardDescription className="max-w-[48ch] leading-relaxed">
              Add a prepared sample document to watch masking and indexing run
              step by step.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="flex justify-start pb-6 sm:justify-center">
          <AddSample />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="gap-0 py-0">
      <Table>
        <TableHeader className="sr-only sm:not-sr-only sm:table-header-group sm:bg-surface/60">
          <TableRow className="hover:bg-transparent">
            <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Name
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Status
            </TableHead>
            <TableHead className="px-4 py-3 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              PII found
            </TableHead>
            <TableHead className="px-4 py-3 text-right text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              Added
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="block divide-y divide-border sm:table-row-group">
          {state.docs.map((doc) => {
            const hideCount =
              doc.status === "needs_review" || doc.status === "failed";
            return (
              <TableRow
                key={doc.id}
                className="group block border-0 p-4 sm:table-row sm:border-b sm:p-0"
              >
                <TableCell className="block min-w-0 p-0 pb-3 whitespace-normal sm:table-cell sm:px-4 sm:py-3.5">
                  <Link
                    href={`/app/document?id=${encodeURIComponent(doc.id)}`}
                    className="inline-flex max-w-full items-start gap-2.5 rounded-md font-medium leading-snug break-words text-foreground transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:items-center"
                  >
                    <FileText
                      className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand sm:mt-0"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 break-words underline-offset-4 group-hover:underline">
                      {doc.name}
                    </span>
                    <ChevronRight
                      className="hidden size-3.5 shrink-0 text-muted-foreground/60 transition-transform group-hover:translate-x-0.5 group-hover:text-brand sm:inline-block"
                      aria-hidden="true"
                    />
                  </Link>
                </TableCell>
                <TableCell className="flex items-center justify-between gap-3 p-0 py-1.5 sm:table-cell sm:px-4 sm:py-3.5">
                  <span
                    aria-hidden="true"
                    className="text-xs font-medium text-muted-foreground sm:hidden"
                  >
                    Status
                  </span>
                  <StatusLabel status={doc.status} />
                </TableCell>
                <TableCell className="flex items-center justify-between gap-3 p-0 py-1.5 sm:table-cell sm:px-4 sm:py-3.5">
                  <span
                    aria-hidden="true"
                    className="text-xs font-medium text-muted-foreground sm:hidden"
                  >
                    PII found
                  </span>
                  <span className="font-mono text-sm font-medium tabular-nums text-foreground">
                    {hideCount ? "–" : piiCount(doc)}
                  </span>
                </TableCell>
                <TableCell className="flex items-center justify-between gap-3 p-0 pt-1.5 sm:table-cell sm:px-4 sm:py-3.5 sm:text-right">
                  <span
                    aria-hidden="true"
                    className="text-xs font-medium text-muted-foreground sm:hidden"
                  >
                    Added
                  </span>
                  <time
                    dateTime={doc.addedAt}
                    className="text-sm text-muted-foreground"
                  >
                    {formatDate(doc.addedAt)}
                  </time>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Card>
  );
}
