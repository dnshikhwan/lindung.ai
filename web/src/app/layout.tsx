import type { Metadata } from "next";
import { ThemeProvider } from "next-themes";
import { hero } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lindung.ai — Use AI without exposing personal data",
  description: hero.subline,
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
  },
  openGraph: {
    title: "Lindung.ai — Use AI without exposing personal data",
    description: hero.subline,
    type: "website",
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Lindung.ai — Mask personal data before AI sees your documents",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lindung.ai — Use AI without exposing personal data",
    description: hero.subline,
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-brand-foreground focus:shadow-lg"
        >
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
