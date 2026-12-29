export const instant = false;

import { requireStore } from '@/lib/server/auth';
import { AppShell } from '@/components/layout/AppShell';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { store, profile } = await requireStore();
  const name = profile.full_name || profile.email || 'Store owner';
  return (
    <AppShell storeName={store.name} userName={name}>
      {children}
    </AppShell>
  );
}

