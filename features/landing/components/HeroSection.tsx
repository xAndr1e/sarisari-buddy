import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { DashboardPreview } from "@/features/landing/components/DashboardPreview";
import { AUTH_LINKS } from "@/features/landing/data/navigation";

export function HeroSection() {
  return (
    <section aria-labelledby="hero-heading" className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
          <div>
            <h1
              id="hero-heading"
              className="font-display text-4xl leading-[1.08] font-bold tracking-tight text-balance text-brand-800 sm:text-5xl xl:text-6xl"
            >
              Your Sari-Sari Store, Made Easier.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
              Track sales, manage inventory, and keep your store organized — all
              in one simple place.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={AUTH_LINKS.register} size="lg">
                Get Started for Free
              </ButtonLink>
              <ButtonLink href="/#how-it-works" variant="secondary" size="lg">
                See How It Works
              </ButtonLink>
            </div>
            <p className="mt-5 text-sm text-muted">
              No notebooks. No calculators. No spreadsheets.
            </p>
          </div>

          <div className="min-w-0">
            <DashboardPreview />
          </div>
        </div>
      </Container>
    </section>
  );
}
