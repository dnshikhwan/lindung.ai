"use client";

import { FileText, ShieldCheck, Tags } from "lucide-react";
import { AddSample } from "@/components/app/add-sample";
import { DocumentsTable, piiCount } from "@/components/app/documents-table";
import { Guard } from "@/components/app/guard";
import { Card, CardContent } from "@/components/ui/card";
import { useStore } from "@/lib/app/store";

function DocumentsContent() {
  const { state } = useStore();
  const totalDocs = state.docs.length;
  const readyDocs = state.docs.filter((doc) => doc.status === "indexed").length;
  const totalTokens = state.docs.reduce(
    (sum, doc) =>
      doc.status === "needs_review" || doc.status === "failed"
        ? sum
        : sum + piiCount(doc),
    0,
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl leading-tight font-bold tracking-[-0.025em] text-foreground">
            Documents
          </h1>
          <p className="max-w-[60ch] text-sm leading-relaxed text-muted-foreground">
            Prepared sample files masked before indexing. Select any row to
            inspect its tokens.
          </p>
        </div>
        {totalDocs > 0 ? <AddSample /> : null}
      </div>

      {totalDocs > 0 ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card size="sm">
            <CardContent className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Total files
                </span>
                <span className="font-mono text-xl leading-tight font-semibold tabular-nums text-foreground">
                  {totalDocs}
                </span>
              </div>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground">
                <FileText className="size-4" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardContent className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-muted-foreground">
                  Ready to ask
                </span>
                <span className="font-mono text-xl leading-tight font-semibold tabular-nums text-foreground">
                  {readyDocs}
                </span>
              </div>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>

          <Card size="sm">
            <CardContent className="flex items-center justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-medium text-muted-foreground">
                  PII tokens masked
                </span>
                <span className="font-mono text-xl leading-tight font-semibold tabular-nums text-foreground">
                  {totalTokens}
                </span>
              </div>
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-brand-border bg-brand-soft text-brand">
                <Tags className="size-4" aria-hidden="true" />
              </div>
            </CardContent>
          </Card>
        </div>
      ) : null}

      <DocumentsTable />
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <Guard permission="documents">
      <DocumentsContent />
    </Guard>
  );
}
