import type { ComponentProps } from "react";
import Link from "next/link";

type Variant = "primary" | "secondary" | "accent" | "ghost";
type Size = "md" | "lg";

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
}

const base =
  "inline-flex items-center justify-center rounded-lg font-semibold transition-colors";

const sizes: Record<Size, string> = {
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
};

const variants: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700",
  secondary:
    "border border-line bg-surface text-ink hover:border-brand-600 hover:text-brand-700",
  accent: "bg-sun-400 text-ink hover:bg-sun-500",
  ghost: "text-ink hover:bg-brand-50 hover:text-brand-700",
};

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Link>
  );
}
