import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStore } from '@/lib/server/auth';
import { formatManilaDateTime, formatPeso, toNumber } from '@/lib/utils/format';


export const metadata: Metadata = { title: 'Transactions | SariSariBuddy' };

type SaleRow = { id: string; transaction_number: string; total_amount: number | string; cash_received: number | string; change_amount: number | string; status: string; created_at: string };

async function TransactionsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; from?: string; to?: string }>;
}) {
  const { supabase, store } = await requireStore();
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const status = sp.status ?? '';
  const from = sp.from ?? '';
  const to = sp.to ?? '';

  let query = supabase
    .from('sales')
    .select('id,transaction_number,total_amount,cash_received,change_amount,status,created_at')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (q) query = query.ilike('transaction_number', `%${q}%`);
  if (status) query = query.eq('status', status);
  if (from) query = query.gte('created_at', new Date(`${from}T00:00:00+08:00`).toISOString());
  if (to) query = query.lte('created_at', new Date(`${to}T23:59:59.999+08:00`).toISOString());

  const { data: sales } = await query;
  const rows = (sales ?? []) as unknown as SaleRow[];

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">Sales records</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Transactions</h1>
        <p className="mt-1 text-sm text-muted">Review completed sales and void incorrect transactions safely.</p>
      </div>

      <form className="grid gap-3 rounded-2xl border border-line bg-surface p-4 md:grid-cols-4">
        <label className="text-sm"><span className="mb-1 block font-medium text-ink">Search transaction no.</span><input name="q" defaultValue={q} className="h-11 w-full rounded-xl border border-line px-3" placeholder="SSB-..." /></label>
        <label className="text-sm"><span className="mb-1 block font-medium text-ink">Status</span>
          <select name="status" defaultValue={status} className="h-11 w-full rounded-xl border border-line px-3">
            <option value="">All</option>
            <option value="Completed">Completed</option>
            <option value="Voided">Voided</option>
          </select>
        </label>
        <label className="text-sm"><span className="mb-1 block font-medium text-ink">From</span><input type="date" name="from" defaultValue={from} className="h-11 w-full rounded-xl border border-line px-3" /></label>
        <label className="text-sm"><span className="mb-1 block font-medium text-ink">To</span><input type="date" name="to" defaultValue={to} className="h-11 w-full rounded-xl border border-line px-3" /></label>
        <div className="md:col-span-4 flex gap-2">
          <button className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700" type="submit">Apply filters</button>
          <Link className="inline-flex min-h-11 items-center rounded-xl border border-line px-4 text-sm font-semibold text-ink" href="/transactions">Clear</Link>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="data-table min-w-full text-sm">
            <thead>
              <tr>
                <th>Transaction</th>
                <th>Date</th>
                <th>Total</th>
                <th>Cash</th>
                <th>Change</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-muted">No transactions found.</td></tr>
              ) : rows.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 font-medium text-ink">{s.transaction_number}</td>
                  <td className="px-4 py-3 text-muted whitespace-nowrap">{formatManilaDateTime(s.created_at)}</td>
                  <td className="px-4 py-3">{formatPeso(toNumber(s.total_amount))}</td>
                  <td className="px-4 py-3 text-muted">{formatPeso(toNumber(s.cash_received))}</td>
                  <td className="px-4 py-3 text-muted">{formatPeso(toNumber(s.change_amount))}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${s.status === 'Voided' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{s.status}</span>
                  </td>
                  <td className="px-4 py-3"><Link href={`/transactions/${s.id}`} className="font-medium text-brand-700 hover:underline">View</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function TransactionsPage(props: Parameters<typeof TransactionsPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <TransactionsPageContent {...props} />
    </Suspense>
  );
}
