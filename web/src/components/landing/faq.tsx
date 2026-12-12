import { faq } from "@/lib/content";

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-16 mx-auto grid max-w-5xl gap-8 px-4 py-24 sm:px-6 md:grid-cols-[1fr_2fr] lg:px-8">
      <h2 className="text-[2rem] font-bold leading-[1.2] tracking-[-0.02em]">Questions</h2>
      <div className="divide-y divide-border border-y border-border">
        {faq.map(({ q, a }) => (
          <details key={q} className="py-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 max-w-[65ch] text-muted-foreground">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
