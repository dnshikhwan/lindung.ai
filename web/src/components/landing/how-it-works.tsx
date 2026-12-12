import { example, steps } from "@/lib/content";

const TOKEN = /(\[[A-Z]+_[0-9A-F]+\])/;

function Highlighted({ text }: { text: string }) {
  return (
    <>
      {text.split(TOKEN).map((part, i) =>
        TOKEN.test(part) ? (
          <mark
            key={i}
            className="rounded bg-primary/15 px-1 font-semibold text-foreground"
          >
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function MaskExample() {
  const block = "rounded-lg border bg-muted/40 p-4";
  const code = "block whitespace-pre-wrap break-words font-mono text-sm";
  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <div role="group" aria-label="Before" className={block}>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Before
        </p>
        <code className={code}>{example.before}</code>
      </div>
      <div role="group" aria-label="After" className={block}>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          After
        </p>
        <code className={code}>
          <Highlighted text={example.after} />
        </code>
      </div>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-5xl scroll-mt-16 px-4 py-12">
      <h2 className="text-2xl font-semibold tracking-tight">How it works</h2>
      <ol className="mt-6 grid gap-6 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-lg border p-5">
            <span className="text-sm text-muted-foreground">Step {i + 1}</span>
            <h3 className="mt-1 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
          </li>
        ))}
      </ol>
      <MaskExample />
    </section>
  );
}
