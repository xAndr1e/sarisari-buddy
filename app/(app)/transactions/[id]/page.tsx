import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { requireStore } from '@/lib/server/auth';
import { formatManilaDateTime, formatPeso, toNumber } from '@/lib/utils/format';
import { VoidSaleForm } from '@/features/transactions/VoidSaleForm';


export const metadata: Metadata = { title: 'Transaction details | SariSariBuddy' };

type SaleItemRow = { id: string; product_name: string; quantity: number | string; unit_price: number | string; subtotal: number | string };

async function TransactionDetailPageContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, store } = await requireStore();

  const { data: sale } = await supabase
    .from('sales')
    .select('*')
    .eq('id', id)
    .eq('store_id', store.id)
    .maybeSingle();

  if (!sale) notFound();

  const { data: items } = await supabase
    .from('sale_items')
    .select('*')
    .eq('sale_id', sale.id)
    .order('created_at', { ascending: true });

  const rows = (items ?? []) as unknown as SaleItemRow[];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link href="/transactions" className="text-sm font-medium text-brand-700 hover:underline">← Back to transactions</Link>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-ink">{sale.transaction_number}</h1>
          <p className="mt-1 text-sm text-muted">{formatManilaDateTime(sale.created_at)}</p>
        </div>
        <span className={`inline-flex w-fit rounded-full px-3 py-1 text-sm font-semibold ${sale.status === 'Voided' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {sale.status}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Items sold</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="data-table min-w-full text-sm">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map((it) => (
                  <tr key={it.id}>
                    <td className="px-3 py-3 font-medium text-ink">{it.product_name}</td>
                    <td className="px-3 py-3 text-muted">{toNumber(it.quantity)}</td>
                    <td className="px-3 py-3 text-muted">{formatPeso(toNumber(it.unit_price))}</td>
                    <td className="px-3 py-3 font-medium text-ink">{formatPeso(toNumber(it.subtotal))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-muted">Total</dt><dd className="font-semibold text-ink">{formatPeso(toNumber(sale.total_amount))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Cash received</dt><dd className="text-ink">{formatPeso(toNumber(sale.cash_received))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Change</dt><dd className="text-ink">{formatPeso(toNumber(sale.change_amount))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">Status</dt><dd className="text-ink">{sale.status}</dd></div>
            </dl>
            {sale.status === 'Voided' ? (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p className="font-medium">Voided</p>
                <p className="mt-1">Reason: {sale.void_reason || '—'}</p>
                {sale.voided_at ? <p className="mt-1">Voided at: {formatManilaDateTime(sale.voided_at)}</p> : null}
              </div>
            ) : null}
          </div>

          {sale.status === 'Completed' ? <VoidSaleForm saleId={sale.id} /> : null}
        </section>
      </div>
    </div>
  );
}

export default function TransactionDetailPage(props: Parameters<typeof TransactionDetailPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TransactionDetailPageContent {...props} />
    </Suspense>
  );
}
