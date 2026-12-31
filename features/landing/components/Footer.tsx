"use client";

import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { AUTH_LINKS, NAV_LINKS } from "@/features/landing/data/navigation";

export function Footer() {
  // Keep the static shell cacheable while showing the current year in the browser.
  const year = typeof window === "undefined" ? 2026 : new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-surface">
      <Container className="py-12 sm:py-14">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_auto] md:items-start">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              A simple store management app for Filipino sari-sari store owners. Track sales,
              manage inventory, and understand your daily earnings.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">Explore</p>
            <nav aria-label="Footer" className="mt-3">
              <ul className="grid grid-cols-2 gap-x-6 gap-y-1">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-10 items-center rounded-md text-sm font-medium text-muted transition-colors hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={AUTH_LINKS.login}
                    className="inline-flex min-h-10 items-center rounded-md text-sm font-medium text-muted transition-colors hover:text-brand-700"
                  >
                    Log In
                  </Link>
                </li>
                <li>
                  <Link
                    href={AUTH_LINKS.register}
                    className="inline-flex min-h-10 items-center rounded-md text-sm font-medium text-muted transition-colors hover:text-brand-700"
                  >
                    Get Started
                  </Link>
                </li>
              </ul>
            </nav>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold tracking-[0.12em] text-ink uppercase">
              Get started
            </p>
            <ButtonLink href={AUTH_LINKS.register}>Create your store</ButtonLink>
            <ButtonLink href={AUTH_LINKS.login} variant="secondary">
              Log In
            </ButtonLink>
          </div>
        </div>

        <p className="mt-10 border-t border-line pt-6 text-sm text-muted">
          <span suppressHydrationWarning>&copy; {year} SariSariBuddy. All rights reserved.</span>
        </p>
      </Container>
    </footer>
  );
}
