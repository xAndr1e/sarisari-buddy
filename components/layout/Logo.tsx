import Image from "next/image";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      aria-label={compact ? 'SariSariBuddy' : undefined}
      className="inline-flex items-center gap-2.5 rounded-md"
    >
      <span className="relative h-9 w-9 shrink-0">
        <Image
          src="/SariSariBuddyLogo.png"
          alt=""
          fill
          sizes="36px"
          className="object-contain"
          priority
        />
      </span>
      {!compact ? (
        <span className="font-display text-xl font-bold tracking-tight text-brand-800">
          SariSariBuddy
        </span>
      ) : null}
    </Link>
  );
}
