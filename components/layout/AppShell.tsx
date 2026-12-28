'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { NavLinks } from '@/components/layout/NavLinks';
import { LogoutButton } from '@/features/auth/components/LogoutButton';

export function AppShell({
  children,
  storeName,
  userName,
}: {
  children: React.ReactNode;
  storeName: string;
  userName: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-ink">
      <div className="lg:grid lg:min-h-screen lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside className="hidden border-r border-line bg-surface lg:flex lg:flex-col lg:px-4 lg:py-5">
          <div className="px-2 pb-6">
            <Logo />
            <p className="mt-3 truncate text-sm font-medium text-ink">{storeName}</p>
            <p className="truncate text-xs text-muted">{userName}</p>
          </div>
          <div className="flex-1">
            <NavLinks />
          </div>
          <div className="border-t border-line pt-4">
            <LogoutButton />
          </div>
        </aside>

        <div className="min-w-0">
          <header className="sticky top-0 z-30 border-b border-line bg-background/95 backdrop-blur lg:hidden">
            <div className="flex h-16 items-center justify-between px-4">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink"
                aria-label={open ? 'Close menu' : 'Open menu'}
                aria-expanded={open}
                aria-controls="mobile-nav"
              >
                {open ? <Menu className="hidden" /> : null}
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
            {open ? (
              <div id="mobile-nav" className="border-t border-line bg-surface px-4 py-4">
                <p className="mb-1 truncate text-sm font-medium text-ink">{storeName}</p>
                <p className="mb-4 truncate text-xs text-muted">{userName}</p>
                <NavLinks onNavigate={() => setOpen(false)} />
                <div className="mt-4 border-t border-line pt-4">
                  <LogoutButton />
                </div>
              </div>
            ) : null}
          </header>

          <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-7xl">{children}</div>
          </main>
        </div>
      </div>
    </div>
  );
}
