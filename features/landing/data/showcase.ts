export type ShowcaseItem = {
  id: string;
  label: string;
  src: string;
  alt: string;
  description: string;
};

export const SHOWCASE_ITEMS: readonly ShowcaseItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    src: "/landing/dashboard.png",
    alt: "SariSariBuddy dashboard showing today's sales, estimated profit, transactions, total products, low stock items, and recent transactions.",
    description: "See your store's daily performance at a glance.",
  },
  {
    id: "sales-tally",
    label: "Sales Tally",
    src: "/landing/sales-tally.png",
    alt: "SariSariBuddy sales tally screen with product selection, current sale items, cash received, and automatic change calculation.",
    description: "Record sales quickly and calculate change automatically.",
  },
  {
    id: "products",
    label: "Products",
    src: "/landing/products.png",
    alt: "SariSariBuddy products page showing product list with categories, prices, stock levels, and product management actions.",
    description: "Organize products, prices, and categories in one place.",
  },
  {
    id: "inventory",
    label: "Inventory",
    src: "/landing/inventory.png",
    alt: "SariSariBuddy inventory page showing restock controls, manual adjustments, and stock movement history.",
    description: "Track restocks and stock movements with confidence.",
  },
  {
    id: "transactions",
    label: "Transactions",
    src: "/landing/transactions.png",
    alt: "SariSariBuddy transactions page showing a filterable history of completed sales records.",
    description: "Review past sales and keep clear transaction records.",
  },
  {
    id: "daily-reports",
    label: "Daily Reports",
    src: "/landing/daily-reports.png",
    alt: "SariSariBuddy daily reports page showing revenue, estimated gross profit, completed transactions, items sold, and end-of-day closing.",
    description: "Understand daily earnings and close the day with clarity.",
  },
];
