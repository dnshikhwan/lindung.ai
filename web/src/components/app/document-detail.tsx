"use client";

import {
  AlertCircle,
  ArrowLeft,
  Eye,
  FileQuestion,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useStore } from "@/lib/app/store";
import type { DocStatus, PiiType, Segment } from "@/lib/app/types";
import { cn } from "@/lib/utils";
import { MaskedText } from "./masked-text";

const PII_TYPES: PiiType[] = ["NRIC", "PHONE", "EMAIL", "CARD"];

const STATUS_META: Record<
  DocStatus,
  {
    label: string;
    variant: "outline" | "secondary" | "destructive";
    className?: string;
  }
> = {
  uploaded: {
    label: "Uploaded",
    variant: "secondary",
  },
  masked: {
    label: "Masked",
    variant: "outline",
    className: "border-brand-border bg-brand-soft text-brand-soft-foreground",
  },
  indexed: {
    label: "Indexed",
    variant: "outline",
    className: "border-brand-border bg-brand-soft text-brand-soft-foreground",
  },
  needs_review: {
    label: "Needs review",
    variant: "outline",
    className: "border-border bg-surface text-foreground",
  },
  failed: {
    label: "Failed",
    variant: "destructive",
  },
};

function countByPiiType(segments: Segment[]): Record<PiiType, number> {
  const counts: Record<PiiType, number> = {
    NRIC: 0,
    PHONE: 0,
    EMAIL: 0,
    CARD: 0,
  };
  for (const segment of segments) {
    if ("token" in segment) {
      counts[segment.type] += 1;
    }
  }
  return counts;
}

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

export function DocumentDetail() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { state, ready } = useStore();

  if (!ready) {
    return null;
  }

  const doc = id ? state.docs.find((item) => item.id === id) : undefined;

  if (!doc) {
    return (
      <Card className="w-full max-w-lg">
        <CardHeader className="gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl border border-border bg-surface text-muted-foreground">
            <FileQuestion className="size-5" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1">
            <CardTitle>Document not found</CardTitle>
            <CardDescription className="max-w-[52ch] leading-relaxed">
              The requested document is not in this workspace. Return to the
              document list to open an available file.
            </CardDescription>
          </div>
        </CardHeader>
        <CardFooter>
          <Link href="/app/documents" className={buttonVariants()}>
            <ArrowLeft data-icon="inline-start" aria-hidden="true" />
            Back to Documents
          </Link>
        </CardFooter>
      </Card>
    );
  }

  const statusMeta = STATUS_META[doc.status];
  const counts = countByPiiType(doc.segments);
  const totalTokens = PII_TYPES.reduce((sum, type) => sum + counts[type], 0);
  const showReason =
    (doc.status === "needs_review" || doc.status === "failed") &&
    Boolean(doc.reason);

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Link
          href="/app/documents"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-2 w-fit text-muted-foreground",
          )}
        >
          <ArrowLeft data-icon="inline-start" aria-hidden="true" />
          Documents
        </Link>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <h1 className="font-heading text-2xl leading-tight font-bold tracking-[-0.025em] break-words text-foreground">
              {doc.name}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
              <Badge
                variant={statusMeta.variant}
                className={statusMeta.className}
              >
                {statusMeta.label}
              </Badge>
              <span>Added {formatDate(doc.addedAt)}</span>
              <Separator orientation="vertical" className="hidden h-3.5 sm:block" />
              <span className="font-mono text-xs tabular-nums">
                {totalTokens} {totalTokens === 1 ? "masked token" : "masked tokens"}
              </span>
            </div>
          </div>

          <Link
            href={`/app/chat?doc=${encodeURIComponent(doc.id)}`}
            className={cn(buttonVariants(), "w-full shrink-0 sm:w-auto")}
          >
            <MessageSquare data-icon="inline-start" aria-hidden="true" />
            Ask about this document
          </Link>
        </div>
      </div>

      {showReason ? (
        <Card
          className={cn(
            doc.status === "failed"
              ? "border-destructive/30 bg-destructive/5 ring-destructive/20"
              : "bg-surface/70",
          )}
        >
          <CardHeader className="gap-2">
            <div className="flex items-center gap-2">
              {doc.status === "failed" ? (
                <AlertCircle
                  className="size-4 shrink-0 text-destructive"
                  aria-hidden="true"
                />
              ) : (
                <Eye
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
              )}
              <CardTitle>
                {doc.status === "failed"
                  ? "Extraction failed"
                  : "Manual review required"}
              </CardTitle>
            </div>
            <CardDescription className="text-foreground/90 leading-relaxed">
              {doc.reason}
            </CardDescription>
          </CardHeader>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <Card className="min-w-0">
          <CardHeader className="border-b border-border">
            <div className="flex flex-col gap-1">
              <CardTitle className="flex items-center gap-2">
                <ShieldCheck
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <span>Masked text</span>
              </CardTitle>
              <CardDescription>
                Personal values are replaced with tokens before indexing. Raw
                values stay in the vault.
              </CardDescription>
            </div>
            <CardAction>
              <Badge
                variant="outline"
                className="border-brand-border bg-brand-soft text-brand-soft-foreground"
              >
                Masked
              </Badge>
            </CardAction>
          </CardHeader>
          <CardContent>
            {doc.segments.length > 0 ? (
              <div className="min-h-40 rounded-xl border border-border bg-surface/60 p-4 sm:p-5">
                <MaskedText segments={doc.segments} revealed={false} />
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No masked text is available for this document.
              </p>
            )}
          </CardContent>
        </Card>

        <section
          aria-labelledby="pii-summary-heading"
          className="flex min-w-0 flex-col gap-3"
        >
          <Card>
            <CardHeader className="border-b border-border">
              <div className="flex flex-col gap-1">
                <CardTitle id="pii-summary-heading">
                  Masked tokens by type
                </CardTitle>
                <CardDescription>
                  Detected personal fields replaced in this file.
                </CardDescription>
              </div>
              <CardAction>
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {totalTokens} total
                </span>
              </CardAction>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-2 gap-3">
                {PII_TYPES.map((type) => {
                  const count = counts[type];
                  return (
                    <div
                      key={type}
                      className="flex flex-col gap-1 rounded-xl border border-border bg-surface/60 p-3.5"
                    >
                      <dt className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                        {type}
                      </dt>
                      <dd
                        className={cn(
                          "font-mono text-2xl leading-none font-semibold tabular-nums",
                          count > 0
                            ? "text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {count}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
