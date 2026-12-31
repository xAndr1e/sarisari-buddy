import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Container } from "@/components/ui/Container";
import { STEPS } from "@/features/landing/data/steps";

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-20 bg-background py-18 sm:py-22 lg:py-26"
    >
      <Container>
        <Reveal>
          <SectionHeading
            id="how-it-works-heading"
            eyebrow="How It Works"
            title="Start managing your store in three simple steps."
            description="No complicated setup. Go from pen and paper to a digital store record in minutes."
          />
        </Reveal>

        <ol className="relative mt-12 grid gap-6 md:grid-cols-3 md:gap-8">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-10 right-[16%] left-[16%] hidden border-t border-dashed border-brand-100 md:block"
          />
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isLast = index === STEPS.length - 1;
            return (
              <li key={step.id} className="relative h-full">
                <Reveal delay={index * 90} className="h-full">
                  <div className="flex h-full gap-4 rounded-2xl border border-line bg-surface p-6 shadow-[0_2px_12px_-6px_rgba(27,42,32,0.12)] md:flex-col">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-600 font-display text-lg font-bold text-white shadow-sm"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 md:hidden">
                        <Icon aria-hidden="true" className="h-5 w-5" />
                      </span>
                    </div>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="absolute top-20 bottom-0 left-6 w-px bg-brand-100 md:hidden"
                      />
                    )}
                    <span className="hidden h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 md:mt-5 md:flex">
                      <Icon aria-hidden="true" className="h-5 w-5" />
                    </span>
                    <div className="md:mt-3">
                      <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                        {step.title}
                      </h3>
                      <p className="mt-2 leading-relaxed text-muted">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
