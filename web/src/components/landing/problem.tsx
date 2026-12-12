import { problem } from "@/lib/content";

export function Problem() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-12">
      <h2 className="text-2xl font-semibold tracking-tight">{problem.title}</h2>
      <p className="mt-4 text-muted-foreground text-pretty">{problem.body}</p>
    </section>
  );
}
