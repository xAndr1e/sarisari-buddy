import { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { StoreIdentity } from '@/components/layout/StoreIdentity';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      identity={
        <Suspense
          fallback={
            <div className="mt-3 space-y-2" aria-hidden="true">
              <div className="h-4 w-36 animate-pulse rounded bg-brand-50" />
              <div className="h-3 w-24 animate-pulse rounded bg-brand-50" />
            </div>
          }
        >
          <StoreIdentity />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
