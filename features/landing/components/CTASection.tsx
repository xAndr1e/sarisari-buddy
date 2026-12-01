import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { AUTH_LINKS } from "@/features/landing/data/navigation";

export function CTASection() {
  return (
    <section aria-labelledby="cta-heading" className="pb-16 sm:pb-20">
      <Container>
        <div className="flex flex-col gap-8 rounded-2xl bg-brand-700 p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-xl">
            <h2
              id="cta-heading"
              className="font-display text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl"
            >
              Spend Less Time Counting. More Time Growing.
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-brand-100">
              Make everyday store management easier with SariSariBuddy.
            </p>
          </div>
          <ButtonLink
            href={AUTH_LINKS.register}
            variant="accent"
            size="lg"
            className="shrink-0 self-start lg:self-auto"
          >
            Get Started for Free
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
