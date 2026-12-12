import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { principles } from "@/lib/content";

export function Principles() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-12">
      <h2 className="text-2xl font-semibold tracking-tight">Principles</h2>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {principles.map((p) => (
          <li key={p.title}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>{p.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">
                {p.body}
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
