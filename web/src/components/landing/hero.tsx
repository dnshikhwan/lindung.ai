import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { GITHUB_URL, hero } from "@/lib/content";

export function Hero() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-20 text-center sm:py-28">
      <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
        {hero.headline}
      </h1>
      <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground text-pretty">
        {hero.subline}
      </p>
      <div className="mt-8 flex justify-center">
        <a
          href={GITHUB_URL}
          target="_blank"
          rel="noreferrer"
          className={cn(buttonVariants({ size: "lg" }))}
        >
          {hero.cta}
        </a>
      </div>
    </section>
  );
}
