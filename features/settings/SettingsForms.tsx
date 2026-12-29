'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { updateProfileAction, updateStoreSettingsAction } from '@/actions/settings';
import { initialSettingsState } from '@/actions/action-state';
import type { Store } from '@/types/domain';

const inputCls = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20';
const btn = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60';

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={btn} disabled={pending}>{pending ? 'Saving...' : label}</button>;
}

export function StoreSettingsForm({ store }: { store: Store }) {
  const [state, action] = useActionState(updateStoreSettingsAction, initialSettingsState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Store name *</span><input name="name" defaultValue={store.name} required className={inputCls} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Store address</span><input name="address" defaultValue={store.address ?? ''} className={inputCls} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Logo URL (optional)</span><input name="logo_url" defaultValue={store.logo_url ?? ''} className={inputCls} placeholder="https://..." /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Currency</span><input name="currency" defaultValue={store.currency || 'PHP'} className={inputCls} /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Timezone</span><input name="timezone" defaultValue={store.timezone || 'Asia/Manila'} className={inputCls} /></label>
      </div>
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Default low-stock threshold</span><input name="default_low_stock_threshold" type="number" min="0" step="0.001" defaultValue={store.default_low_stock_threshold ?? 5} className={inputCls} /></label>
      {state.message ? <p className={`text-sm ${state.ok ? 'text-green-700' : 'text-red-600'}`}>{state.message}</p> : null}
      <Submit label="Save store settings" />
    </form>
  );
}

export function ProfileSettingsForm({ fullName, email }: { fullName: string; email: string }) {
  const [state, action] = useActionState(updateProfileAction, initialSettingsState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Full name</span><input name="full_name" defaultValue={fullName} className={inputCls} /></label>
      <label className="block text-sm"><span className="mb-1 block font-medium text-ink">Email</span><input value={email} disabled className={`${inputCls} bg-stone-50 text-stone-500`} /></label>
      {state.message ? <p className={`text-sm ${state.ok ? 'text-green-700' : 'text-red-600'}`}>{state.message}</p> : null}
      <Submit label="Save profile" />
      <p className="text-xs text-muted">Password changes are handled from the login/forgot-password flow.</p>
    </form>
  );
}

