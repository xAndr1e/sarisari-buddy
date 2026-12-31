import type { Metadata } from "next";
import { AboutSection } from "@/features/landing/components/AboutSection";
import { BenefitStrip } from "@/features/landing/components/BenefitStrip";
import { CTASection } from "@/features/landing/components/CTASection";
import { FeatureBentoGrid } from "@/features/landing/components/FeatureBentoGrid";
import { Footer } from "@/features/landing/components/Footer";
import { HeroSection } from "@/features/landing/components/HeroSection";
import { HowItWorksSection } from "@/features/landing/components/HowItWorksSection";
import { Navbar } from "@/features/landing/components/Navbar";
import { ProductShowcase } from "@/features/landing/components/ProductShowcase";

export const metadata: Metadata = {
  title: "SariSariBuddy | Your sari-sari store, smarter and simpler",
  description:
    "Track sales, manage inventory, and monitor daily earnings with a simple store management system built for Filipino sari-sari store owners.",
  openGraph: {
    title: "SariSariBuddy | Your sari-sari store, smarter and simpler",
    description:
      "Digital store management for Filipino sari-sari stores: sales tally, inventory tracking, transaction history, and daily reports.",
    type: "website",
    locale: "en_PH",
    images: [
      {
        url: "/landing/dashboard.png",
        width: 1920,
        height: 1080,
        alt: "SariSariBuddy dashboard showing daily sales, profit, and stock alerts",
      },
    ],
  },
};

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <BenefitStrip />
        <FeatureBentoGrid />
        <ProductShowcase />
        <HowItWorksSection />
        <AboutSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
