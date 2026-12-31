import Image from "next/image";
import { ArrowRight, CheckCircle2, PackageOpen } from "lucide-react";
import { BrowserFrame } from "@/components/landing/BrowserFrame";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { AUTH_LINKS } from "@/features/landing/data/navigation";

export function HeroSection() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-hidden bg-background pt-14 pb-16 sm:pt-18 sm:pb-20 lg:pt-22 lg:pb-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[440px] w-[860px] -translate-x-1/2 rounded-full bg-brand-100/55 blur-[110px]" />
        <div className="absolute -right-32 top-24 h-72 w-72 rounded-full bg-sun-100/60 blur-[90px]" />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
      </div>

      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <p className="ssb-fade-up inline-flex items-center gap-2 rounded-full border border-brand-100 bg-surface px-4 py-1.5 text-xs font-semibold tracking-[0.12em] text-brand-700 uppercase shadow-sm">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-600" />
            Digital Store Management
          </p>
          <h1
            id="hero-heading"
            className="ssb-fade-up mt-6 font-display text-4xl font-bold tracking-tight text-balance text-ink sm:text-5xl lg:text-6xl lg:leading-[1.08]"
            style={{ animationDelay: "60ms" }}
          >
            Your sari-sari store,{" "}
            <span className="text-brand-600">smarter and simpler.</span>
          </h1>
          <p
            className="ssb-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted sm:text-lg"
            style={{ animationDelay: "120ms" }}
          >
            Track sales, manage inventory, and monitor daily earnings with a simple store
            management system built for Filipino sari-sari store owners.
          </p>
          <div
            className="ssb-fade-up mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
            style={{ animationDelay: "180ms" }}
          >
            <ButtonLink href={AUTH_LINKS.register} size="lg" className="shadow-sm">
              Get Started
              <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
            </ButtonLink>
            <ButtonLink href="/#features" variant="secondary" size="lg">
              Explore Features
            </ButtonLink>
          </div>
        </div>

        <div
          className="ssb-fade-up relative mx-auto mt-12 max-w-5xl sm:mt-14"
          style={{ animationDelay: "240ms" }}
        >
          <BrowserFrame title="SariSariBuddy — Dashboard">
            <Image
              src="/landing/dashboard.png"
              alt="SariSariBuddy dashboard showing today's sales, estimated profit, today's transactions, total products, low stock, out of stock, and recent transactions."
              width={1920}
              height={1080}
              priority
              sizes="(max-width: 1024px) 100vw, 1024px"
              className="block h-auto w-full"
            />
          </BrowserFrame>

          <div className="pointer-events-none absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-medium text-ink shadow-lg lg:flex lg:-left-8">
            <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-brand-600" />
            Sale recorded
          </div>
          <div className="pointer-events-none absolute -top-5 -right-3 hidden items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-medium text-ink shadow-lg lg:flex lg:-right-8">
            <PackageOpen aria-hidden="true" className="h-4 w-4 text-amber-600" />
            Low stock alert
          </div>
        </div>
      </Container>
    </section>
  );
}
