import { dataHandling } from "@/lib/content";

export function DataHandling() {
  return (
    <section id="data" className="scroll-mt-16 border-y border-border bg-surface py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-[2rem] font-bold leading-[1.2] tracking-[-0.02em]">{dataHandling.title}</h2>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          {dataHandling.zones.map((z) => (
            <div key={z.title}>
              <h3 className="text-xl font-bold">{z.title}</h3>
              <ul className="mt-4 divide-y divide-border border-t border-border">
                {z.items.map((i) => (
                  <li key={i} className="py-3.5 text-muted-foreground">{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
