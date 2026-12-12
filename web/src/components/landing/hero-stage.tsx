"use client";

import { useRef, type CSSProperties } from "react";
import { Check, ChevronsLeftRight, FileText, ShieldCheck } from "lucide-react";

const FIELDS = [
  { label: "NRIC", raw: "900101-14-5678", token: "[NRIC_7F3A91]" },
  { label: "Phone", raw: "012-345 6789", token: "[PHONE_2C44D0]" },
  { label: "Card", raw: "4111 1111 1111 1111", token: "[CARD_B81E05]" },
] as const;

export function HeroStage({ split, onSplit: setSplit }: { split: number; onSplit: (n: number) => void }) {
  const dragging = useRef(false);
  const frameRef = useRef<HTMLDivElement>(null);

  function updateFromClientX(clientX: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(0, Math.min(100, Math.round(pct))));
  }

  return (
    <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card shadow-xl sm:mt-14">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-3 font-mono text-xs text-muted-foreground sm:px-6">
        <div className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-brand" aria-hidden="true" />
          <span className="sm:hidden">SYNTHETIC DATA · SCROLL TO COMPARE</span>
          <span className="hidden sm:inline">SYNTHETIC DATA · DRAG SLIDER TO COMPARE</span>
        </div>
        <div className="hidden items-center gap-3 tabular-nums sm:flex">
          <button
            type="button"
            onClick={() => setSplit(100)}
            className="rounded px-1.5 py-0.5 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Before
          </button>
          <span aria-hidden="true">/</span>
          <button
            type="button"
            onClick={() => setSplit(0)}
            className="rounded px-1.5 py-0.5 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Masked
          </button>
        </div>
      </div>

      <div
        ref={frameRef}
        role="group"
        aria-label="Before and Masked cards"
        tabIndex={0}
        onPointerDown={(e) => {
          // Narrow screens stack the cards, so a touch there is a scroll.
          if (window.matchMedia?.("(max-width: 639px)").matches) return;
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!dragging.current) return;
          updateFromClientX(e.clientX);
        }}
        onPointerUp={(e) => {
          dragging.current = false;
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
        className="relative flex max-h-[70svh] flex-col overflow-y-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring sm:grid sm:max-h-none sm:cursor-ew-resize sm:touch-none sm:select-none sm:overflow-visible"
      >
        {/* Base layer: After (Masked) — visible on the right of the divider and by default without JS */}
        <div className="flex flex-col justify-between gap-6 sm:col-start-1 sm:row-start-1 bg-background p-5 text-foreground sm:p-8 lg:p-10">
          <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider">
            <span className="inline-flex items-center gap-2 text-muted-foreground">
              <ShieldCheck className="size-4 text-brand" aria-hidden="true" />
              After — Masked payload sent to AI
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-brand-soft-foreground">
              <Check className="size-3" aria-hidden="true" />
              0 raw values
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {FIELDS.map((field) => (
              <div
                key={field.label}
                className="flex flex-col gap-1.5 rounded-xl border border-brand-border/60 bg-surface px-4 py-3.5 font-mono"
              >
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {field.label}
                </span>
                <span className="w-fit rounded border border-brand-border bg-brand-soft px-2 py-0.5 text-sm font-semibold text-brand-soft-foreground">
                  {field.token}
                </span>
              </div>
            ))}
          </div>

          <p className="whitespace-pre-wrap break-words rounded-xl border border-border bg-surface/60 px-4 py-3.5 font-mono text-sm leading-7 text-foreground sm:text-[15px]">
            Customer NRIC{" "}
            <span className="rounded border border-brand-border bg-brand-soft px-1.5 py-0.5 font-semibold text-brand-soft-foreground">
              [NRIC_7F3A91]
            </span>{" "}
            called from{" "}
            <span className="rounded border border-brand-border bg-brand-soft px-1.5 py-0.5 font-semibold text-brand-soft-foreground">
              [PHONE_2C44D0]
            </span>{" "}
            about card{" "}
            <span className="rounded border border-brand-border bg-brand-soft px-1.5 py-0.5 font-semibold text-brand-soft-foreground">
              [CARD_B81E05]
            </span>
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 font-mono text-xs text-muted-foreground">
            <span>AI model receives masked tokens only</span>
            <span>Mask → Ask → Restore</span>
          </div>
        </div>

        {/* Top clipped layer: Before (Raw) — revealed on the left 0..split% */}
        <div
          style={{ "--split-clip": `inset(0 ${100 - split}% 0 0)` } as CSSProperties}
          className="order-first flex flex-col sm:[clip-path:var(--split-clip)] sm:pointer-events-none sm:col-start-1 sm:row-start-1 justify-between gap-6 bg-surface-contrast p-5 text-surface-contrast-foreground sm:p-8 lg:p-10"
        >
          <div className="flex items-center justify-between gap-2 font-mono text-xs uppercase tracking-wider">
            <span className="inline-flex items-center gap-2 text-surface-contrast-muted">
              <FileText className="size-4" aria-hidden="true" />
              Before — Raw document (stays local)
            </span>
            <span className="rounded-full border border-contrast-exposed-border bg-contrast-exposed-soft px-2.5 py-0.5 text-[11px] font-semibold normal-case tracking-normal text-contrast-exposed-foreground">
              3 raw fields
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {FIELDS.map((field) => (
              <div
                key={field.label}
                className="flex flex-col gap-1.5 rounded-xl border border-surface-contrast-border bg-surface-contrast-card px-4 py-3.5 font-mono"
              >
                <span className="text-[11px] uppercase tracking-wider text-surface-contrast-muted">
                  {field.label}
                </span>
                <span className="w-fit rounded border border-contrast-exposed-border bg-contrast-exposed-soft px-2 py-0.5 text-sm font-semibold text-contrast-exposed-foreground">
                  {field.raw}
                </span>
              </div>
            ))}
          </div>

          <p className="whitespace-pre-wrap break-words rounded-xl border border-surface-contrast-border bg-surface-contrast-card px-4 py-3.5 font-mono text-sm leading-7 text-surface-contrast-foreground sm:text-[15px]">
            Customer NRIC{" "}
            <span className="rounded border border-contrast-exposed-border bg-contrast-exposed-soft px-1.5 py-0.5 font-semibold text-contrast-exposed-foreground">
              900101-14-5678
            </span>{" "}
            called from{" "}
            <span className="rounded border border-contrast-exposed-border bg-contrast-exposed-soft px-1.5 py-0.5 font-semibold text-contrast-exposed-foreground">
              012-345 6789
            </span>{" "}
            about card{" "}
            <span className="rounded border border-contrast-exposed-border bg-contrast-exposed-soft px-1.5 py-0.5 font-semibold text-contrast-exposed-foreground">
              4111 1111 1111 1111
            </span>
          </p>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-surface-contrast-border pt-4 font-mono text-xs text-surface-contrast-muted">
            <span>Original personal data stays in trusted zone</span>
            <span>IDs · Phones · Emails · Cards</span>
          </div>
        </div>

        {/* Center vertical divider line & tactile drag handle */}
        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute inset-y-0 z-10 hidden w-0.5 -translate-x-1/2 bg-brand sm:block"
        >
          <div className="absolute left-1/2 top-1/2 flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-background bg-brand text-brand-foreground shadow-md">
            <ChevronsLeftRight className="size-5" />
          </div>
        </div>

        {/* Accessible keyboard range control covering the center handle */}
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={split}
          onChange={(e) => setSplit(Number(e.target.value))}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label="Before and Masked comparison slider"
          aria-valuetext={`${split}% Before, ${100 - split}% Masked`}
          className="sr-only max-sm:hidden focus:not-sr-only focus:absolute focus:left-1/2 focus:top-3 focus:z-20 focus:-translate-x-1/2 focus:rounded-full focus:bg-background focus:px-3 focus:py-1"
        />
      </div>
    </div>
  );
}
