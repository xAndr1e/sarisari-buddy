'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { closeDayAction } from '@/actions/reports';
import { initialCloseDayState } from '@/actions/action-state';

function Submit() {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60">{pending ? 'Saving closing...' : 'Confirm end-of-day closing'}</button>;
}

export function CloseDayForm({ businessDate }: { businessDate: string }) {
  const [state, action] = useActionState(closeDayAction, initialCloseDayState);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="business_date" value={businessDate} />
      <label className="block text-sm">
        <span className="mb-1 block font-medium text-ink">Notes (optional)</span>
        <textarea name="notes" rows={3} className="w-full rounded-xl border border-line px-3 py-2" placeholder="Any notes for this day" />
      </label>
      {state.message ? <p className={`text-sm ${state.ok ? 'text-green-700' : 'text-red-600'}`}>{state.message}</p> : null}
      <Submit />
    </form>
  );
}

