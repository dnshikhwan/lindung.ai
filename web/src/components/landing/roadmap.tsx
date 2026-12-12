import { Check } from "lucide-react";
import { roadmap } from "@/lib/content";
import { cn } from "@/lib/utils";

export function Roadmap() {
  const doneCount = roadmap.filter((r) => r.status === "done").length;
  const pct = Math.round((doneCount / roadmap.length) * 100);

  return (
    <section
      id="roadmap"
      className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col gap-5 lg:col-span-4">
          <h2 className="text-3xl font-bold leading-tight tracking-[-0.03em] text-foreground sm:text-4xl">
            Roadmap
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">
            Eight phases from architecture to app interface, updated by hand as
            each milestone lands.
          </p>

          <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between font-mono text-xs tabular-nums">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-semibold text-foreground">
                {doneCount} of {roadmap.length} phases
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-border"
              aria-hidden="true"
            >
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        </div>

        <ol className="relative flex flex-col gap-3 lg:col-span-8">
          <span
            aria-hidden="true"
            className="absolute bottom-6 left-[19px] top-6 w-px bg-border"
          />
          {roadmap.map((r, i) => {
            const isDone = r.status === "done";
            const phaseNum = String(i + 1).padStart(2, "0");
            return (
              <li
                key={r.name}
                className={cn(
                  "relative flex items-center justify-between gap-4 rounded-xl border px-4 py-3.5 sm:px-5 sm:py-4",
                  isDone
                    ? "border-brand-border bg-brand-soft/45"
                    : "border-border bg-card",
                )}
              >
                <div className="flex items-center gap-4">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-[11px] font-bold tabular-nums",
                      isDone
                        ? "bg-brand text-brand-foreground"
                        : "border border-border bg-background text-muted-foreground",
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : phaseNum}
                  </span>
                  <span className="text-base font-semibold text-foreground">
                    {r.name}
                  </span>
                </div>

                <span
                  className={cn(
                    "shrink-0 rounded-full px-3 py-1 font-mono text-xs font-semibold",
                    isDone
                      ? "bg-brand text-brand-foreground"
                      : "border border-border bg-surface text-muted-foreground",
                  )}
                >
                  {isDone ? "Done" : "Planned"}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
