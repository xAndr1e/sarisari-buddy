import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Boxes,
  ReceiptText,
  BarChart3,
  Settings,
} from 'lucide-react';

export const navLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/sales', label: 'Sales Tally', icon: ShoppingCart },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/inventory', label: 'Inventory', icon: Boxes },
  { href: '/transactions', label: 'Transactions', icon: ReceiptText },
  { href: '/reports', label: 'Daily Reports', icon: BarChart3 },
  { href: '/settings', label: 'Store Settings', icon: Settings },
];

function Tooltip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink opacity-0 shadow-lg transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}

export function NavLinks({
  onNavigate,
  compact = false,
}: {
  onNavigate?: () => void;
  compact?: boolean;
}) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1" aria-label="Main navigation">
      {navLinks.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-label={compact ? label : undefined}
            title={compact ? label : undefined}
            className={`group relative flex min-h-11 items-center rounded-xl text-sm font-medium transition-colors ${
              compact ? 'mx-auto w-11 justify-center' : 'gap-3 px-3'
            } ${
              active
                ? 'bg-brand-100 text-brand-800'
                : 'text-muted hover:bg-brand-50 hover:text-brand-800'
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!compact ? <span>{label}</span> : <Tooltip label={label} />}
          </Link>
        );
      })}
    </nav>
  );
}

// Static fallback for the prerendered shell so the sidebar renders immediately.
export function NavLinksFallback({ compact = false }: { compact?: boolean }) {
  return (
    <nav className="space-y-1" aria-label="Main navigation">
      {navLinks.map(({ href, label, icon: Icon }) => (
        <span
          key={href}
          aria-label={compact ? label : undefined}
          className={`relative flex min-h-11 items-center rounded-xl text-sm font-medium text-muted ${
            compact ? 'mx-auto w-11 justify-center' : 'gap-3 px-3'
          }`}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          {!compact ? <span>{label}</span> : null}
        </span>
      ))}
    </nav>
  );
}
