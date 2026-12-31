export interface NavLink {
  label: string;
  href: string;
}

export const NAV_LINKS: readonly NavLink[] = [
  { label: "Features", href: "/#features" },
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Product", href: "/#product" },
  { label: "About", href: "/#about" },
];

export const AUTH_LINKS = {
  login: "/login",
  register: "/register",
} as const;
