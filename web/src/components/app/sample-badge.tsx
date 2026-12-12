import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SampleBadge({ className }: { className?: string }) {
  return (
    <Badge
      variant="outline"
      className={cn("bg-surface text-muted-foreground", className)}
    >
      Sample data
    </Badge>
  );
}
