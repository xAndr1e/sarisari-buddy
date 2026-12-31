'use client';

import { Suspense, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { NavLinks, NavLinksFallback } from '@/components/layout/NavLinks';
import { LogoutButton } from '@/features/auth/components/LogoutButton';

const APP_VERSION = 'v.1.0.0';

export function AppShell({
  children,
  identity,
}: {
  children: React.ReactNode;
  identity: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-background text-ink">
      <div
        className={`lg:grid lg:min-h-screen lg:items-start lg:transition-[grid-template-columns] lg:duration-300 lg:ease-out ${
          collapsed ? 'lg:grid-cols-[80px_minmax(0,1fr)]' : 'lg:grid-cols-[280px_minmax(0,1fr)]'
        }`}
      >
        <aside
          id="desktop-sidebar"
          className={`hidden border-r border-line bg-surface lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:py-5 ${
            collapsed ? 'lg:px-3' : 'lg:px-4'
          }`}
        >
          <div className={`flex flex-col pb-6 ${collapsed ? 'items-center gap-3' : ''}`}>
            <div
              className={`flex w-full items-center ${
                collapsed ? 'justify-center' : 'justify-between gap-2'
              }`}
            >
              {!collapsed ? <Logo /> : null}
              <button
                type="button"
                onClick={() => setCollapsed((value) => !value)}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-expanded={!collapsed}
                aria-controls="desktop-sidebar"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-background text-ink transition-colors hover:bg-brand-50 hover:text-brand-800"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            {collapsed ? <Logo compact /> : null}
            {!collapsed ? (
              <div className="px-2">
                <p className="mt-1 text-[11px] font-medium tracking-wide text-muted">
                  {APP_VERSION}
                </p>
                {identity}
              </div>
            ) : null}
          </div>
          <div className="min-h-0 flex-1">
            <Suspense fallback={<NavLinksFallback compact={collapsed} />}>
              <NavLinks compact={collapsed} />
            </Suspense>
          </div>
          <div className={`pt-4 ${collapsed ? '' : 'border-t border-line'}`}>
            <LogoutButton compact={collapsed} />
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
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
            {open ? (
              <div id="mobile-nav" className="border-t border-line bg-surface px-4 py-4">
                <div className="mb-4">
                  <p className="mb-2 text-[11px] font-medium tracking-wide text-muted">
                    {APP_VERSION}
                  </p>
                  {identity}
                </div>
                <Suspense fallback={<NavLinksFallback />}>
                  <NavLinks onNavigate={() => setOpen(false)} />
                </Suspense>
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
