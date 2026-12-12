import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Shield,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { DocStatus } from "@/lib/app/types";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  DocStatus,
  { label: string; icon: LucideIcon; className: string }
> = {
  uploaded: {
    label: "Uploaded",
    icon: Clock,
    className: "border-border bg-surface text-muted-foreground",
  },
  masked: {
    label: "Masked",
    icon: Shield,
    className: "border-brand-border bg-brand-soft text-brand-soft-foreground",
  },
  indexed: {
    label: "Indexed",
    icon: CheckCircle2,
    className: "border-brand-border bg-brand-soft text-brand-soft-foreground",
  },
  needs_review: {
    label: "Needs review",
    icon: AlertTriangle,
    className:
      "border-exposed-border bg-exposed-soft text-exposed-foreground",
  },
  failed: {
    label: "Failed",
    icon: XCircle,
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

export function StatusLabel({
  status,
  className,
}: {
  status: DocStatus;
  className?: string;
}) {
  const { label, icon: Icon, className: statusClass } = STATUS_META[status];

  return (
    <Badge
      variant="outline"
      className={cn("h-6 gap-1.5 px-2.5", statusClass, className)}
    >
      <Icon data-icon="inline-start" aria-hidden="true" />
      {label}
    </Badge>
  );
}
