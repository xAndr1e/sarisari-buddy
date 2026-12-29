'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';

export function VoidSaleForm({ saleId }: { saleId: string }) {
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [isPending, startTransition] = useTransition();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!reason.trim()) return setError('Reason is required.');
    if (!confirm('Void this transaction? Stock will be restored.')) return;

    startTransition(async () => {
      const res = await fetch('/api/sales/void', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ saleId, reason }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.ok) {
        setError(json?.message || 'Could not void this transaction.');
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-lg font-semibold text-ink">Void transaction</h2>
      <p className="mt-1 text-sm text-muted">Voiding will restore product stock and keep this transaction in history.</p>
      <form onSubmit={onSubmit} className="mt-4 space-y-3">
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-ink">Reason for void *</span>
          <textarea value={reason} onChange={(e) => setReason(e.target.value)} required rows={3} className="w-full rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-brand-600" placeholder="Explain why this sale is being voided" />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button type="submit" disabled={isPending} className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
          {isPending ? 'Voiding...' : 'Void this transaction'}
        </button>
        <p className="text-xs text-muted">Use only for incorrect sales. Stock will be restored automatically.</p>
      </form>
    </div>
  );
}
