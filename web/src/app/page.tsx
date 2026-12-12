import { AppPreview } from "@/components/landing/app-preview";
import { DataHandling } from "@/components/landing/data-handling";
import { Faq } from "@/components/landing/faq";
import { Footer } from "@/components/landing/footer";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Problem } from "@/components/landing/problem";
import { Roadmap } from "@/components/landing/roadmap";

export default function Home() {
  return (
    <>
      <Header />
      <main id="main" className="flex-1">
        <Hero />
        <Problem />
        <HowItWorks />
        <AppPreview />
        <DataHandling />
        <Roadmap />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
