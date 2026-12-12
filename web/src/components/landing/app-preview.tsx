import { preview } from "@/lib/content";

export function AppPreview() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
      <h2 className="text-[2rem] font-bold leading-[1.2] tracking-[-0.02em]">{preview.title}</h2>
      <p className="mt-4 max-w-[60ch] text-muted-foreground sm:text-lg">
        {preview.body}
      </p>
      <div className="mt-12 overflow-x-auto rounded-2xl border border-border bg-card">
        <div className="flex gap-5 border-b border-border bg-surface px-5 py-3 text-sm font-medium text-muted-foreground">
          <span className="text-foreground">Documents</span>
          <span>Chat</span>
          <span>Audit log</span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="text-muted-foreground">
            <tr className="border-b border-border">
              <th className="px-5 py-3 font-medium">Name</th>
              <th className="px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3 font-medium">Values masked</th>
            </tr>
          </thead>
          <tbody>
            {preview.rows.map(([name, status, count]) => (
              <tr key={name} className="border-b border-border last:border-0">
                <td className="px-5 py-4 font-medium">{name}</td>
                <td className="px-5 py-4">{status}</td>
                <td className="px-5 py-4 font-mono tabular-nums">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
