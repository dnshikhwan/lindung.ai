import { Footer } from "@/components/landing/footer";
import { Header } from "@/components/landing/header";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { Principles } from "@/components/landing/principles";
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
        <Principles />
        <Roadmap />
      </main>
      <Footer />
    </>
  );
}
