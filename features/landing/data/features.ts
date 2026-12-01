import { Boxes, Receipt, Store, TrendingUp, type LucideIcon } from "lucide-react";

export interface Feature {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const FEATURES: readonly Feature[] = [
  {
    id: "sales-tracking",
    title: "Sales Tracking",
    description: "Record transactions easily and keep track of your daily earnings.",
    icon: Receipt,
  },
  {
    id: "inventory-management",
    title: "Inventory Management",
    description: "Monitor product stocks and know when it's time to restock.",
    icon: Boxes,
  },
  {
    id: "daily-sales-summary",
    title: "Daily Sales Summary",
    description:
      "Understand your store's daily performance with organized sales summaries.",
    icon: TrendingUp,
  },
  {
    id: "simple-store-management",
    title: "Simple Store Management",
    description:
      "Keep your products, transactions, and store information organized in one place.",
    icon: Store,
  },
];
