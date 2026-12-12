import { Suspense } from "react";
import { DocumentDetail } from "@/components/app/document-detail";
import { Guard } from "@/components/app/guard";

function DocumentDetailFallback() {
  return (
    <div className="flex flex-col gap-4 py-4">
      <p className="text-sm text-muted-foreground">Loading document...</p>
    </div>
  );
}

export default function DocumentPage() {
  return (
    <Guard permission="documents">
      <Suspense fallback={<DocumentDetailFallback />}>
        <DocumentDetail />
      </Suspense>
    </Guard>
  );
}
