"use client";

import { useState } from "react";
import Image from "next/image";
import { BrowserFrame } from "@/components/landing/BrowserFrame";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Container } from "@/components/ui/Container";
import { SHOWCASE_ITEMS } from "@/features/landing/data/showcase";

export function ProductShowcase() {
  const [activeId, setActiveId] = useState(SHOWCASE_ITEMS[0].id);
  const active = SHOWCASE_ITEMS.find((item) => item.id === activeId) ?? SHOWCASE_ITEMS[0];

  return (
    <section
      id="product"
      aria-labelledby="product-heading"
      className="scroll-mt-20 bg-brand-50/70 py-18 sm:py-22 lg:py-26"
    >
      <Container>
        <Reveal>
          <SectionHeading
            id="product-heading"
            eyebrow="Product Tour"
            title="See SariSariBuddy in action."
            description="Explore each screen from the actual app, from daily sales entry to end-of-day reports."
            align="center"
          />
        </Reveal>

        <Reveal delay={80} className="mt-10">
          <div
            role="tablist"
            aria-label="SariSariBuddy screens"
            className="flex gap-2 overflow-x-auto pb-2 sm:justify-center sm:pb-0"
          >
            {SHOWCASE_ITEMS.map((item) => {
              const selected = item.id === active.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  id={`tab-${item.id}`}
                  aria-selected={selected}
                  aria-controls={`panel-${item.id}`}
                  onClick={() => setActiveId(item.id)}
                  className={`min-h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition-all duration-200 ${
                    selected
                      ? "bg-brand-700 text-white shadow-sm"
                      : "border border-line bg-surface text-muted hover:border-brand-600/40 hover:text-brand-800"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${active.id}`}
            aria-labelledby={`tab-${active.id}`}
            className="mt-8"
          >
            <div className="mx-auto max-w-5xl">
              <BrowserFrame title={`SariSariBuddy — ${active.label}`}>
                <div key={active.id} className="ssb-tab-fade">
                  <Image
                    src={active.src}
                    alt={active.alt}
                    width={1920}
                    height={1080}
                    loading="lazy"
                    sizes="(max-width: 1024px) 100vw, 1024px"
                    className="block h-auto w-full"
                  />
                </div>
              </BrowserFrame>
              <p className="mt-4 text-center text-sm text-muted">{active.description}</p>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
