import Image from "next/image";
import { Reveal } from "@/components/landing/Reveal";
import { SectionHeading } from "@/components/landing/SectionHeading";
import { Container } from "@/components/ui/Container";

type FeaturePanel = {
  id: string;
  badge: string;
  heading: string;
  description: string;
  src: string;
  alt: string;
  width: number;
  height: number;
};

const FEATURE_PANELS: readonly FeaturePanel[] = [
  {
    id: "dashboard",
    badge: "STORE OVERVIEW",
    heading: "Your Store at a Glance",
    description:
      "Monitor daily sales, estimated profits, transactions, and stock levels from one simple dashboard.",
    src: "/landing/dashboard.png",
    alt: "SariSariBuddy dashboard showing daily sales, estimated profit, transactions, total products, and stock alerts.",
    width: 1920,
    height: 1080,
  },
  {
    id: "sales-tally",
    badge: "POINT OF SALE",
    heading: "Record Sales in Seconds",
    description:
      "Tap products, calculate totals, and track customer change with a simple sales tally.",
    src: "/landing/sales-tally.png",
    alt: "SariSariBuddy Sales Tally showing product cards, current sale items, cash received, and change calculation.",
    width: 1920,
    height: 1080,
  },
  {
    id: "products",
    badge: "PRODUCT CATALOG",
    heading: "Keep Your Products Organized",
    description:
      "Manage products, categories, selling prices, and availability in one organized catalog.",
    src: "/landing/products.png",
    alt: "SariSariBuddy Products page showing product names, categories, prices, and stock availability.",
    width: 1920,
    height: 1080,
  },
  {
    id: "inventory",
    badge: "STOCK CONTROL",
    heading: "Stay on Top of Your Stock",
    description:
      "Restock products, record inventory adjustments, and monitor stock movements.",
    src: "/landing/inventory.png",
    alt: "SariSariBuddy Inventory screen with restock and adjustment forms and stock movement history.",
    width: 1920,
    height: 1080,
  },
  {
    id: "transactions",
    badge: "SALES RECORDS",
    heading: "Every Sale, Accounted For",
    description:
      "Review past transactions and manage sales records with confidence.",
    src: "/landing/transactions.png",
    alt: "SariSariBuddy Transactions page showing sale records with totals, cash, change, and status.",
    width: 1920,
    height: 1080,
  },
  {
    id: "daily-reports",
    badge: "BUSINESS INSIGHTS",
    heading: "Know Your Daily Performance",
    description:
      "Understand daily revenue, estimated profits, and product sales through clear reports.",
    src: "/landing/daily-reports.png",
    alt: "SariSariBuddy Daily Reports showing daily revenue, estimated gross profit, transactions, and items sold.",
    width: 1920,
    height: 1080,
  },
  {
    id: "store-settings",
    badge: "STORE MANAGEMENT",
    heading: "Your Store, Your Settings",
    description:
      "Customize your store information, owner profile, currency, timezone, and low-stock threshold.",
    src: "/landing/store-settings.png",
    alt: "SariSariBuddy Store Settings showing store information and owner profile preferences.",
    width: 1595,
    height: 1080,
  },
];

function FeaturePanelCard({
  panel,
  index,
}: {
  panel: FeaturePanel;
  index: number;
}) {
  return (
    <Reveal className={index > 0 ? "-mt-3 sm:-mt-4" : ""}>
      <div className="relative pt-8 sm:pt-10" style={{ zIndex: index + 1 }}>
        {/* Lighter sage panel peeking above and behind the foreground card. */}
        <div
          aria-hidden="true"
          className="absolute inset-x-3 top-0 bottom-0 rounded-[2rem] border border-brand-600/10 bg-brand-100 sm:inset-x-5 sm:rounded-[2.5rem]"
        />

        <article className="relative overflow-hidden rounded-[2rem] bg-brand-800 text-white shadow-[0_24px_60px_-28px_rgba(27,77,44,0.55)] ring-1 ring-white/5 sm:rounded-[2.5rem]">
          <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:gap-12 lg:p-12">
            <div className="min-w-0">
              <div className="mx-auto w-full max-w-xl rounded-2xl bg-white p-2 shadow-[0_22px_48px_-20px_rgba(0,0,0,0.45)] ring-1 ring-black/5 transition-transform duration-500 sm:p-3 lg:-rotate-2 lg:hover:rotate-0">
                <Image
                  src={panel.src}
                  alt={panel.alt}
                  width={panel.width}
                  height={panel.height}
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="block h-auto w-full rounded-xl"
                />
              </div>
            </div>

            <div className="min-w-0 lg:pl-2">
              <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-white uppercase ring-1 ring-white/20">
                {panel.badge}
              </span>
              <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-balance text-white sm:text-3xl lg:text-4xl xl:text-[2.5rem]">
                {panel.heading}
              </h3>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-brand-100/90 sm:text-base lg:text-lg">
                {panel.description}
              </p>
            </div>
          </div>
        </article>
      </div>
    </Reveal>
  );
}

export function FeatureBentoGrid() {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-20 border-b border-line bg-background py-18 sm:py-22 lg:py-26"
    >
      <Container>
        <Reveal>
          <SectionHeading
            id="features-heading"
            eyebrow="Features"
            title="Everything your store needs in one place."
            description="Simple tools for managing your store's everyday operations."
          />
        </Reveal>

        <div className="mt-12">
          {FEATURE_PANELS.map((panel, index) => (
            <FeaturePanelCard key={panel.id} panel={panel} index={index} />
          ))}
        </div>
      </Container>
    </section>
  );
}
