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

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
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
            className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
              active
                ? 'bg-brand-100 text-brand-800'
                : 'text-muted hover:bg-brand-50 hover:text-brand-800'
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

// Static fallback for the prerendered shell so the sidebar renders immediately.
export function NavLinksFallback() {
  return (
    <nav className="space-y-1" aria-label="Main navigation">
      {navLinks.map(({ href, label, icon: Icon }) => (
        <span
          key={href}
          className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </span>
      ))}
    </nav>
  );
}
