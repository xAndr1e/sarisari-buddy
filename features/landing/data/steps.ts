export interface Step {
  id: string;
  title: string;
  description: string;
}

export const STEPS: readonly Step[] = [
  {
    id: "set-up-store",
    title: "Set Up Your Store",
    description: "Create your account and enter your store information.",
  },
  {
    id: "add-products",
    title: "Add Your Products",
    description: "Add your products, prices, and available stock.",
  },
  {
    id: "track-sales",
    title: "Track Your Sales",
    description:
      "Record daily transactions and monitor your store's performance.",
  },
];
