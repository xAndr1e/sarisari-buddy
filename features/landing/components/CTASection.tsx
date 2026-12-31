import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/landing/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { AUTH_LINKS } from "@/features/landing/data/navigation";

export function CTASection() {
  return (
    <section aria-labelledby="cta-heading" className="bg-background py-18 sm:py-22">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl bg-brand-800 px-6 py-12 sm:px-12 sm:py-16 lg:px-16">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -top-24 -right-20 h-80 w-80 rounded-full bg-brand-600/40 blur-[80px]" />
              <div className="absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-brand-700/60 blur-[70px]" />
            </div>

            <div className="relative grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-12">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold tracking-[0.12em] text-brand-100 uppercase">
                  Start today
                </p>
                <h2
                  id="cta-heading"
                  className="mt-4 font-display text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl lg:text-5xl"
                >
                  Ready to simplify your store?
                </h2>
                <p className="mt-4 text-base leading-relaxed text-brand-100/90 sm:text-lg">
                  Manage your inventory, record sales, and understand your daily earnings with
                  SariSariBuddy.
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <ButtonLink
                    href={AUTH_LINKS.register}
                    variant="accent"
                    size="lg"
                    className="shadow-sm"
                  >
                    Get Started
                    <ArrowRight aria-hidden="true" className="ml-2 h-4 w-4" />
                  </ButtonLink>
                  <ButtonLink
                    href={AUTH_LINKS.login}
                    size="lg"
                    className="border border-white/30 bg-transparent text-white hover:bg-white/10"
                  >
                    Log In
                  </ButtonLink>
                </div>
              </div>

              <div className="hidden h-56 w-48 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-brand-700/60 p-2 lg:block">
                <div className="relative h-full w-full overflow-hidden rounded-xl">
                  <Image
                    src="/images/artwork.jpeg"
                    alt="SariSariBuddy calico cat mascot"
                    fill
                    loading="lazy"
                    sizes="180px"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
