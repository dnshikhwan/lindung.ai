import { ThemeToggle } from "@/components/theme-toggle";
import { GITHUB_URL } from "@/lib/content";

const linkClass =
  "rounded-md px-2 py-1 text-sm whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring";

export function Header() {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <span className="font-semibold tracking-tight">Lindung.ai</span>
        <nav aria-label="Main" className="flex items-center gap-1">
          <a className={linkClass} href="#how-it-works">
            How it works
          </a>
          <a className={linkClass} href="#roadmap">
            Roadmap
          </a>
          <a
            className={`${linkClass} hidden sm:inline-block`}
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
