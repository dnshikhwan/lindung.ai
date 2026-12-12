import { Badge } from "@/components/ui/badge";
import { VAULT } from "@/lib/app/samples";
import type { Segment } from "@/lib/app/types";
import { cn } from "@/lib/utils";

export function MaskedText({
  segments,
  revealed,
  className,
}: {
  segments: Segment[];
  revealed: boolean;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "whitespace-pre-wrap break-words text-sm leading-7 text-foreground",
        className,
      )}
    >
      {segments.map((segment, index) => {
        if ("text" in segment) {
          return <span key={index}>{segment.text}</span>;
        }

        if (revealed) {
          const rawValue = VAULT[segment.token] ?? segment.token;
          return (
            <Badge
              key={`${segment.token}-${index}`}
              variant="outline"
              className="mx-0.5 inline-flex h-auto items-baseline gap-1.5 rounded-sm border-exposed-border bg-exposed-soft px-1.5 py-0.5 align-baseline whitespace-normal break-all text-exposed-foreground"
            >
              <span className="font-sans text-[11px] font-semibold uppercase tracking-wide">
                Raw
              </span>
              <span className="font-mono text-[0.9em] font-semibold">
                {rawValue}
              </span>
            </Badge>
          );
        }

        return (
          <Badge
            key={`${segment.token}-${index}`}
            variant="outline"
            className="mx-0.5 inline-flex h-auto rounded-sm border-brand-border bg-brand-soft px-1.5 py-0.5 align-baseline font-mono text-[0.9em] font-semibold whitespace-normal break-all text-brand-soft-foreground"
          >
            {segment.token}
          </Badge>
        );
      })}
    </p>
  );
}
