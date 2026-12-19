import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";
import { authStyles } from "../styles";

type AuthLayoutProps = {
  title: string;
  description: string;
  children: ReactNode;
  /** Link line shown under the card, e.g. "Don't have an account yet? Create one". */
  footer?: ReactNode;
};

export function AuthLayout({ title, description, children, footer }: AuthLayoutProps) {
  return (
    <div className={`min-h-screen lg:grid lg:grid-cols-[5fr_6fr] ${authStyles.page}`}>
      {/* Illustration panel: desktop only. The image is decorative (empty alt);
          the headline text sits on top of the empty sky area of the artwork. */}
      <aside className="relative hidden overflow-hidden bg-[#0C6438] lg:sticky lg:top-0 lg:block lg:h-screen">
        <Image
          src="/images/artwork.jfif"
          alt=""
          fill
          sizes="(min-width: 1024px) 45vw, 0px"
          className="object-cover object-[95%_top]"
        />

        {/* Soft fade behind the text so it stays readable over the artwork. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-[#0C6438]/80 via-[#0C6438]/40 to-transparent"
        />

        <div className="absolute inset-x-0 top-0 z-10 px-10 pt-12 xl:px-14 xl:pt-16">
          <h2 className="max-w-md text-4xl font-extrabold leading-tight tracking-tight text-yellow-300 xl:text-5xl">
            Run your sari-sari store with ease
          </h2>
          <p className="mt-4 max-w-sm text-base text-green-50/90 xl:text-lg">
            Track sales, manage stock, and keep tabs on utang, all in one place.
          </p>
        </div>
      </aside>

      <div className="flex min-h-screen flex-col px-4 py-6 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="SariSariBuddy home"
            className="inline-block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-600 focus-visible:ring-offset-2"
          >
            <Image
              src="/SariSariBuddyLogo.png"
              alt="SariSariBuddy"
              width={180}
              height={56}
              priority
              className="h-10 w-auto"
            />
          </Link>
          <Link
            href="/"
            className={`inline-flex min-h-11 items-center gap-1.5 text-sm ${authStyles.link}`}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </header>

        <main className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className={authStyles.card}>
              <div className="mb-6 sm:mb-8">
                <h1 className="text-2xl font-bold text-green-950 sm:text-3xl">{title}</h1>
                <p className="mt-2 text-stone-600">{description}</p>
              </div>
              {children}
            </div>

            {footer && (
              <p className="mt-6 text-center text-sm text-stone-600 sm:text-base">{footer}</p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}