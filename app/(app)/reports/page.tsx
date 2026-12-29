import type { Metadata } from 'next';
import { requireStore } from '@/lib/server/auth';
import { formatManilaDate, formatPeso, manilaDateString, toNumber } from '@/lib/utils/format';
import { CloseDayForm } from '@/features/reports/CloseDayForm';

export const instant = false;

export const metadata: Metadata = { title: 'Daily Reports | SariSariBuddy' };

type SaleRow = { id: string; total_amount: number | string; status: string; created_at: string };
type SaleItemRow = { product_name: string; quantity: number | string; unit_price: number | string; unit_cost: number | string; subtotal: number | string };
type ClosingRow = { id: string; business_date: string; total_revenue: number | string; estimated_gross_profit: number | string; total_transactions: number; total_items_sold: number | string; closed_at: string };

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ date?: string }> }) {
  const { supabase, store } = await requireStore();
  const sp = await searchParams;
  const date = sp.date || manilaDateString();
  const start = new Date(`${date}T00:00:00+08:00`).toISOString();
  const end = new Date(`${date}T23:59:59.999+08:00`).toISOString();

  const { data: sales } = await supabase
    .from('sales')
    .select('id,total_amount,status,created_at')
    .eq('store_id', store.id)
    .gte('created_at', start)
    .lte('created_at', end)
    .order('created_at', { ascending: false });

  const completed = ((sales ?? []) as unknown as SaleRow[]).filter((s) => s.status === 'Completed');
  const saleIds = completed.map((s) => s.id);
  const totalRevenue = completed.reduce((sum, s) => sum + toNumber(s.total_amount), 0);

  let totalItemsSold = 0;
  let estimatedGrossProfit = 0;
  const productMap = new Map<string, { name: string; qty: number; revenue: number; profit: number }>();

  if (saleIds.length > 0) {
    const { data: items } = await supabase
      .from('sale_items')
      .select('product_name,quantity,unit_price,unit_cost,subtotal')
      .in('sale_id', saleIds);
    for (const it of (items ?? []) as unknown as SaleItemRow[]) {
      const qty = toNumber(it.quantity);
      const revenue = toNumber(it.subtotal);
      const profit = (toNumber(it.unit_price) - toNumber(it.unit_cost)) * qty;
      totalItemsSold += qty;
      estimatedGrossProfit += profit;
      const key = it.product_name;
      const prev = productMap.get(key) ?? { name: key, qty: 0, revenue: 0, profit: 0 };
      prev.qty += qty; prev.revenue += revenue; prev.profit += profit;
      productMap.set(key, prev);
    }
  }

  const breakdown = Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue);

  const { data: closings } = await supabase
    .from('daily_closings')
    .select('*')
    .eq('store_id', store.id)
    .order('business_date', { ascending: false })
    .limit(30);

  const closingRows = (closings ?? []) as unknown as ClosingRow[];
  const alreadyClosed = closingRows.some((c) => c.business_date === date);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">Reports</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Daily Sales Summary</h1>
          <p className="mt-1 text-sm text-muted">Business timezone: Asia/Manila</p>
        </div>
        <form className="flex items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-ink">Business date</span>
            <input type="date" name="date" defaultValue={date} className="h-11 rounded-xl border border-line px-3" />
          </label>
          <button className="inline-flex min-h-11 items-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700" type="submit">View</button>
        </form>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Total revenue', value: formatPeso(totalRevenue) },
          { label: 'Estimated gross profit', value: formatPeso(estimatedGrossProfit) },
          { label: 'Completed transactions', value: String(completed.length) },
          { label: 'Items sold', value: String(totalItemsSold) },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-ink">{s.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,1fr)]">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Sales breakdown by product ({formatManilaDate(date)})</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-background text-muted"><tr>
                <th className="px-3 py-3 font-medium">Product</th>
                <th className="px-3 py-3 font-medium">Qty sold</th>
                <th className="px-3 py-3 font-medium">Revenue</th>
                <th className="px-3 py-3 font-medium">Est. profit</th>
              </tr></thead>
              <tbody className="divide-y divide-line">
                {breakdown.length === 0 ? <tr><td colSpan={4} className="px-3 py-8 text-center text-muted">No completed sales for this date.</td></tr> : breakdown.map((r) => (
                  <tr key={r.name}>
                    <td className="px-3 py-3 font-medium text-ink">{r.name}</td>
                    <td className="px-3 py-3 text-muted">{r.qty}</td>
                    <td className="px-3 py-3">{formatPeso(r.revenue)}</td>
                    <td className="px-3 py-3 text-green-700">{formatPeso(r.profit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">End-of-day closing</h2>
          <p className="mt-1 text-sm text-muted">Save a snapshot for {formatManilaDate(date)}. Voided sales are excluded from totals.</p>
          {alreadyClosed ? (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">This day is already closed.</div>
          ) : (
            <div className="mt-4">
              <CloseDayForm businessDate={date} />
            </div>
          )}
          <p className="mt-4 text-xs text-muted">After closing, sales can still be recorded (they will not change the saved snapshot). Voids after closing affect live reports but not the saved closing snapshot.</p>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Previous daily closings</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-background text-muted"><tr>
              <th className="px-3 py-3 font-medium">Date</th>
              <th className="px-3 py-3 font-medium">Revenue</th>
              <th className="px-3 py-3 font-medium">Est. profit</th>
              <th className="px-3 py-3 font-medium">Transactions</th>
              <th className="px-3 py-3 font-medium">Items sold</th>
              <th className="px-3 py-3 font-medium">Closed at</th>
            </tr></thead>
            <tbody className="divide-y divide-line">
              {closingRows.length === 0 ? <tr><td colSpan={6} className="px-3 py-8 text-center text-muted">No closing records yet.</td></tr> : closingRows.map((c) => (
                <tr key={c.id}>
                  <td className="px-3 py-3 font-medium text-ink">{c.business_date}</td>
                  <td className="px-3 py-3">{formatPeso(toNumber(c.total_revenue))}</td>
                  <td className="px-3 py-3 text-green-700">{formatPeso(toNumber(c.estimated_gross_profit))}</td>
                  <td className="px-3 py-3 text-muted">{c.total_transactions}</td>
                  <td className="px-3 py-3 text-muted">{toNumber(c.total_items_sold)}</td>
                  <td className="px-3 py-3 text-muted">{formatManilaDate(c.business_date)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
