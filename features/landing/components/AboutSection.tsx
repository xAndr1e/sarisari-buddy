import Image from "next/image";
import { HeartHandshake } from "lucide-react";
import { BrowserFrame } from "@/components/landing/BrowserFrame";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Container } from "@/components/ui/Container";

export function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-20 border-y border-line bg-surface py-18 sm:py-22 lg:py-26"
    >
      <Container>
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-12">
          <Reveal>
            <SectionHeading
              id="about-heading"
              eyebrow="Our Story"
              title="Built for the everyday Filipino store owner."
              description="SariSariBuddy was inspired by the challenges of managing a family-run sari-sari store. It brings sales recording, inventory tracking, and daily reporting together in one simple platform."
            />
            <div className="mt-8 flex items-start gap-3 rounded-2xl border border-line bg-background p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-100 text-brand-700">
                <HeartHandshake aria-hidden="true" className="h-5 w-5" />
              </span>
              <p className="text-sm leading-relaxed text-muted">
                From handwritten notebooks to a clear digital record — designed to feel familiar
                from the first sale you enter.
              </p>
            </div>
          </Reveal>

          <Reveal delay={100} className="space-y-4">
            <BrowserFrame title="SariSariBuddy — Store Settings">
              <Image
                src="/landing/store-settings.png"
                alt="SariSariBuddy Store Settings showing store information and owner profile options."
                width={1595}
                height={1080}
                loading="lazy"
                sizes="(max-width: 1024px) 100vw, 560px"
                className="block h-auto w-full"
              />
            </BrowserFrame>
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-background px-4 py-3">
              <div className="relative h-14 w-12 shrink-0 overflow-hidden rounded-xl bg-brand-50">
                <Image
                  src="/images/artwork.jpeg"
                  alt="SariSariBuddy calico cat mascot illustration"
                  fill
                  loading="lazy"
                  sizes="48px"
                  className="object-cover object-top"
                />
              </div>
              <p className="text-xs leading-relaxed text-muted">
                Store profile and preferences, kept in one place.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
