import { roadmap } from "@/lib/content";

export function Roadmap() {
  return (
    <section id="roadmap" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-12">
      <h2 className="text-2xl font-semibold tracking-tight">Roadmap</h2>
      <ol className="mt-6 divide-y rounded-lg border">
        {roadmap.map((r) => (
          <li key={r.name} className="flex items-center justify-between px-4 py-3">
            <span>{r.name}</span>
            <span
              className={
                r.status === "done"
                  ? "rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground"
                  : "rounded-full border px-2.5 py-0.5 text-xs text-muted-foreground"
              }
            >
              {r.status === "done" ? "Done" : "Planned"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
