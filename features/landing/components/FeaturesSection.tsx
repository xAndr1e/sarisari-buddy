import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { FEATURES } from "@/features/landing/data/features";

export function FeaturesSection() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-16 border-y border-line bg-surface py-16 sm:py-20"
    >
      <Container>
        <SectionHeading
          id="features-heading"
          title="Everything Your Store Needs, In One Place."
          description="Simple tools to help you manage your store, keep track of your sales, and stay organized."
        />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {FEATURES.map(({ id, title, description, icon: Icon }) => (
            <li key={id} className="rounded-xl border border-line bg-background p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                <Icon aria-hidden className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-lg font-semibold text-ink">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted">{description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
