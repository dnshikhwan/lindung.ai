import { BrandMark } from "@/components/landing/brand-mark";
import { FOOTER_NOTE, GITHUB_URL } from "@/lib/content";

const COLUMNS = [
  { title: "Product", links: [["How it works", "#how-it-works"], ["Data handling", "#data"], ["Questions", "#faq"]] },
  { title: "Project", links: [["Roadmap", "#roadmap"], ["GitHub", GITHUB_URL]] },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-[2fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5 font-bold">
              <BrandMark className="size-7" />
              <span>Lindung<span className="text-brand">.ai</span></span>
            </div>
            <p className="mt-3 max-w-[32ch] text-sm text-muted-foreground">Use AI on documents with personal data masked first.</p>
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="text-sm font-semibold">{c.title}</h2>
              <ul className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                {c.links.map(([label, href]) => {
                  const external = href.startsWith("http");
                  return (
                    <li key={label}>
                      <a
                        href={href}
                        className="hover:text-foreground"
                        {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                      >
                        {label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-10 border-t border-border pt-6 font-mono text-xs text-muted-foreground">{FOOTER_NOTE}</p>
      </div>
    </footer>
  );
}
