import { LogOut } from 'lucide-react';
import { logoutAction } from '@/actions/auth';
import { authStyles } from '../styles';

type LogoutButtonProps = {
  className?: string;
  label?: string;
  compact?: boolean;
};

export function LogoutButton({ className, label = 'Log out', compact = false }: LogoutButtonProps) {
  const compactClass =
    'mx-auto flex h-11 w-11 items-center justify-center rounded-xl p-0 text-muted transition-colors hover:bg-brand-50 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600/40';

  return (
    <form action={logoutAction}>
      <button
        type="submit"
        aria-label={compact ? label : undefined}
        title={compact ? label : undefined}
        className={`group relative ${
          compact ? `${className ?? ''} ${compactClass}` : className ?? authStyles.secondaryButton
        }`}
      >
        {compact ? <LogOut className="h-4 w-4" aria-hidden="true" /> : label}
        {compact ? (
          <span
            role="tooltip"
            className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 translate-x-1 whitespace-nowrap rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink opacity-0 shadow-lg transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            {label}
          </span>
        ) : null}
      </button>
    </form>
  );
}
