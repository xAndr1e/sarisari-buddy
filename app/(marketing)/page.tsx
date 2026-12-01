import { CTASection } from "@/features/landing/components/CTASection";
import { FeaturesSection } from "@/features/landing/components/FeaturesSection";
import { Footer } from "@/features/landing/components/Footer";
import { HeroSection } from "@/features/landing/components/HeroSection";
import { HowItWorksSection } from "@/features/landing/components/HowItWorksSection";
import { Navbar } from "@/features/landing/components/Navbar";

export default function MarketingPage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
