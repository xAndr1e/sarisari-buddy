import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import Link from 'next/link';
import { requireStore } from '@/lib/server/auth';
import { formatPeso, manilaDateString, toNumber } from '@/lib/utils/format';


export const metadata: Metadata = { title: 'Dashboard | SariSariBuddy' };

type BestSellerRow = { product_name: string; quantity: number | string };

async function DashboardPageContent() {
  const { supabase, store } = await requireStore();
  const today = manilaDateString();

  const start = new Date(`${today}T00:00:00+08:00`).toISOString();
  const end = new Date(`${today}T23:59:59.999+08:00`).toISOString();

  const [
    productsRes,
    lowStockRes,
    outOfStockRes,
    salesRes,
    recentSalesRes,
  ] = await Promise.all([
    supabase.from('products').select('id, stock_quantity, low_stock_threshold, is_active').eq('store_id', store.id),
    supabase.from('products').select('id,name,stock_quantity,low_stock_threshold,unit').eq('store_id', store.id).eq('is_active', true),
    supabase.from('products').select('id', { count: 'exact', head: true }).eq('store_id', store.id).eq('is_active', true).eq('stock_quantity', 0),
    supabase.from('sales').select('id,total_amount,created_at,status').eq('store_id', store.id).eq('status', 'Completed').gte('created_at', start).lte('created_at', end),
    supabase.from('sales').select('id,transaction_number,total_amount,created_at,status').eq('store_id', store.id).order('created_at', { ascending: false }).limit(5),
  ]);

  const products = productsRes.data ?? [];
  const activeProducts = products.filter((p) => p.is_active);
  const lowStock = (lowStockRes.data ?? []).filter((p) => toNumber(p.stock_quantity) > 0 && toNumber(p.stock_quantity) <= toNumber(p.low_stock_threshold)).slice(0, 5);
  const salesToday = salesRes.data ?? [];
  const todaySalesTotal = salesToday.reduce((sum, s) => sum + toNumber(s.total_amount), 0);

  let todayProfit = 0;
  if (salesToday.length > 0) {
    const ids = salesToday.map((s) => s.id);
    const { data: items } = await supabase
      .from('sale_items')
      .select('quantity,unit_price,unit_cost,sale_id')
      .in('sale_id', ids);
    todayProfit = (items ?? []).reduce((sum, it) => {
      const qty = toNumber(it.quantity);
      return sum + (toNumber(it.unit_price) - toNumber(it.unit_cost)) * qty;
    }, 0);
  }

  const { data: bestSellerRows } = await supabase
    .from('sale_items')
    .select('product_name,quantity,sale_id, sales!inner(store_id,status)')
    .eq('sales.store_id', store.id)
    .eq('sales.status', 'Completed')
    .limit(500);

  const bestMap = new Map<string, number>();
  for (const row of (bestSellerRows ?? []) as unknown as BestSellerRow[]) {
    bestMap.set(row.product_name, (bestMap.get(row.product_name) ?? 0) + toNumber(row.quantity));
  }
  const bestSellers = Array.from(bestMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const stats = [
    { label: "Today's Sales", value: formatPeso(todaySalesTotal) },
    { label: "Today's Estimated Profit", value: formatPeso(todayProfit) },
    { label: "Today's Transactions", value: String(salesToday.length) },
    { label: 'Total Products', value: String(activeProducts.length) },
    { label: 'Low Stock', value: String(lowStock.length) },
    { label: 'Out of Stock', value: String(outOfStockRes.count ?? 0) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-brand-700">Store overview</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">Today in Manila: {today}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/sales" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">Open Sales Tally</Link>
          <Link href="/products" className="inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-brand-600">Manage Products</Link>
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-surface p-4 shadow-sm">
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-2 text-2xl font-bold text-ink">{s.value}</p>
          </div>
        ))}
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">Low stock products</h2>
            <Link href="/inventory" className="text-sm font-medium text-brand-700 hover:underline">View inventory</Link>
          </div>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No low-stock products right now.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="font-medium text-ink">{p.name}</span>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                    {toNumber(p.stock_quantity)} {p.unit} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-ink">Recent transactions</h2>
            <Link href="/transactions" className="text-sm font-medium text-brand-700 hover:underline">View all</Link>
          </div>
          {(recentSalesRes.data ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-muted">No sales recorded yet. Your first sale will appear here.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {(recentSalesRes.data ?? []).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div>
                    <p className="font-medium text-ink">{s.transaction_number}</p>
                    <p className="text-xs text-muted">{new Date(s.created_at).toLocaleString('en-PH', { timeZone: 'Asia/Manila' })}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-ink">{formatPeso(toNumber(s.total_amount))}</p>
                    <p className={`text-xs ${s.status === 'Voided' ? 'text-red-600' : 'text-green-700'}`}>{s.status}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Best-selling products</h2>
        {bestSellers.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Sales data will appear here after you record transactions.</p>
        ) : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {bestSellers.map(([name, qty]) => (
              <li key={name} className="rounded-xl border border-line bg-background p-3">
                <p className="truncate text-sm font-medium text-ink">{name}</p>
                <p className="mt-1 text-xs text-muted">{qty} sold</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}
