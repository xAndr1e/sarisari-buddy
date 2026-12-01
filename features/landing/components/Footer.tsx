import Link from "next/link";
import { Logo } from "@/components/layout/Logo";
import { Container } from "@/components/ui/Container";
import { AUTH_LINKS, NAV_LINKS } from "@/features/landing/data/navigation";

const COPYRIGHT_YEAR = 2026;
const FOOTER_LINKS = [...NAV_LINKS, { label: "Login", href: AUTH_LINKS.login }];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="py-10">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-3 leading-relaxed text-muted">
              A simple store management app for Filipino sari-sari store owners.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-wrap gap-x-6 gap-y-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center rounded-md text-sm font-medium text-muted transition-colors hover:text-brand-700"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-8 border-t border-line pt-6 text-sm text-muted">
          © {COPYRIGHT_YEAR} SariSariBuddy. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}