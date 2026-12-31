import { ClipboardList, PackagePlus, Store, type LucideIcon } from "lucide-react";

export interface Step {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

export const STEPS: readonly Step[] = [
  {
    id: "create-store",
    title: "Create Your Store",
    description: "Set up your store profile and preferences.",
    icon: Store,
  },
  {
    id: "add-products",
    title: "Add Your Products",
    description: "Organize products, prices, and starting inventory.",
    icon: PackagePlus,
  },
  {
    id: "record-sales",
    title: "Record Your Sales",
    description: "Start recording transactions and monitoring daily reports.",
    icon: ClipboardList,
  },
];
