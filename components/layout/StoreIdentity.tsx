import { requireStore } from '@/lib/server/auth';

export async function StoreIdentity() {
  const { store, profile } = await requireStore();
  const name = profile.full_name || profile.email || 'Store owner';
  return (
    <>
      <p className="mt-3 truncate text-sm font-medium text-ink">{store.name}</p>
      <p className="truncate text-xs text-muted">{name}</p>
    </>
  );
}
