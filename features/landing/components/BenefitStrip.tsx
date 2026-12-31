import { BarChart3, Boxes, ClipboardList, Store, type LucideIcon } from "lucide-react";
import { Container } from "@/components/ui/Container";

type Benefit = { label: string; detail: string; icon: LucideIcon };

const BENEFITS: readonly Benefit[] = [
  { label: "Easy Sales Recording", detail: "Fast product tally and change", icon: ClipboardList },
  { label: "Inventory Tracking", detail: "Stock levels and movements", icon: Boxes },
  { label: "Daily Reports", detail: "Revenue and estimated profit", icon: BarChart3 },
  { label: "Store Management", detail: "Products, prices, and settings", icon: Store },
];

export function BenefitStrip() {
  return (
    <section aria-label="Core benefits" className="border-y border-line bg-surface">
      <Container className="grid grid-cols-2 gap-x-4 gap-y-6 py-8 lg:grid-cols-4 lg:gap-8 lg:py-10">
        {BENEFITS.map(({ label, detail, icon: Icon }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-ink">{label}</p>
              <p className="mt-0.5 text-xs text-muted">{detail}</p>
            </div>
          </div>
        ))}
      </Container>
    </section>
  );
}
