import { cn } from "@/lib/utils";

/** The Perisai shield. Keep in step with app/icon.svg. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={cn("size-7 shrink-0", className)}>
      <path d="M14 1 C17.5 3.5 21 4.5 25 4.5 C25.5 15 22 23 14 27 C6 23 2.5 15 3 4.5 C7 4.5 10.5 3.5 14 1Z" className="fill-brand" />
      <path d="M14 5.5 C16.5 7 19 7.8 21.5 8 C21.5 15.5 19 20.5 14 23 C9 20.5 6.5 15.5 6.5 8 C9 7.8 11.5 7 14 5.5Z" fill="#fdfaf3" />
      <circle cx="11" cy="13.5" r="1.7" fill="#17202b" />
      <circle cx="17" cy="13.5" r="1.7" fill="#17202b" />
    </svg>
  );
}
