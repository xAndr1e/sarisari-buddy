'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { createStoreAction } from '@/actions/store';
import { initialSimpleActionState } from '@/actions/action-state';

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
    >
      {pending ? 'Creating store...' : 'Create my store'}
    </button>
  );
}

export function OnboardingForm() {
  const [state, action] = useActionState(createStoreAction, initialSimpleActionState);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-ink">Store name <span className="text-red-600">*</span></label>
        <input id="name" name="name" required maxLength={80} className="h-12 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" placeholder="e.g. Aling Nena Sari-Sari Store" />
      </div>
      <div>
        <label htmlFor="address" className="mb-1.5 block text-sm font-medium text-ink">Store address <span className="text-muted font-normal">(optional)</span></label>
        <input id="address" name="address" maxLength={120} className="h-12 w-full rounded-xl border border-line bg-white px-4 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20" placeholder="Barangay, City" />
      </div>
      {state.message ? (
        <p role="status" className={`rounded-xl border px-4 py-3 text-sm ${state.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
          {state.message}
        </p>
      ) : null}
      <Submit />
      <p className="text-xs text-muted">You can update these details later in Store Settings.</p>
    </form>
  );
}

