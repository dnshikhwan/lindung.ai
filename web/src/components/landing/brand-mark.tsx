import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className={cn("size-7 shrink-0", className)}
    >
      <rect
        x="1.5"
        y="1.5"
        width="25"
        height="25"
        rx="6"
        className="fill-brand"
      />
      <path
        d="M9.5 8.5H7.5V19.5H9.5M18.5 8.5H20.5V19.5H18.5"
        className="stroke-brand-foreground"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="11.5"
        y="11"
        width="5"
        height="6"
        rx="1.5"
        className="fill-brand-foreground"
      />
    </svg>
  );
}
