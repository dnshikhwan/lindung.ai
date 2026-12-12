import { Check } from "lucide-react";
import { roadmap } from "@/lib/content";

export function Roadmap() {
  return (
    <section id="roadmap" className="mx-auto max-w-5xl scroll-mt-20 px-4 py-24 sm:px-6">
      <h2 className="text-center text-[2rem] font-bold leading-[1.2] tracking-[-0.02em]">Roadmap</h2>
      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {roadmap.map((r) => (
          <li key={r.name} className={`rounded-xl border p-4 ${r.status === "done" ? "border-brand bg-brand-soft" : "border-border"}`}>
            <span className="block font-semibold">{r.name}</span>
            <span className="mt-2 flex items-center gap-1 text-sm text-muted-foreground">
              {r.status === "done" && <Check className="size-4" aria-hidden="true" />}
              {r.status === "done" ? "Done" : "Planned"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
