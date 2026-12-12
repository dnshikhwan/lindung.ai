import { FOOTER_NOTE, GITHUB_URL } from "@/lib/content";

export function Footer() {
  return (
    <footer className="mt-8 border-t">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>{FOOTER_NOTE}</p>
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4 hover:text-foreground"
        >
          Lindung.ai on GitHub
        </a>
      </div>
    </footer>
  );
}
