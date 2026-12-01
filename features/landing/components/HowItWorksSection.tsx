import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { STEPS } from "@/features/landing/data/steps";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-16 py-16 sm:py-20"
    >
      <Container>
        <SectionHeading
          id="how-it-works-heading"
          title="Getting Started Is Simple."
          description="Get your store organized in just a few simple steps."
        />
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const isLast = index === STEPS.length - 1;
            return (
              <li key={step.id} className="relative flex gap-4 md:block">
                <span
                  aria-hidden
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-600 font-display text-lg font-bold text-white"
                >
                  {index + 1}
                </span>
                {!isLast && (
                  <>
                    <span
                      aria-hidden
                      className="absolute top-12 -bottom-7 left-[21px] w-0.5 bg-brand-100 md:hidden"
                    />
                    <span
                      aria-hidden
                      className="absolute top-[21px] left-14 -right-5 hidden border-t-2 border-dashed border-brand-100 md:block"
                    />
                  </>
                )}
                <div className="md:mt-5">
                  <h3 className="font-display text-xl font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
