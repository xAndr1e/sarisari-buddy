'use client';

import { useActionState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { adjustStockAction, restockAction } from '@/actions/inventory';
import { initialSimpleActionState } from '@/actions/action-state';
import { formatManilaDateTime, formatPeso } from '@/lib/utils/format';

type Product = { id: string; name: string; stock_quantity: number; unit: string; low_stock_threshold: number; is_active: boolean; purchase_price: number };
type Log = { id: string; product_id: string; movement_type: string; quantity_change: number; previous_quantity: number; resulting_quantity: number; notes: string | null; created_at: string; product?: { name: string; unit: string } | null };

const inputCls = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20';
const btn = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60';

export function InventoryManager({ products, logs, filters }: { products: Product[]; logs: Log[]; filters: { product: string; type: string; from: string; to: string } }) {
  const router = useRouter();
  const sp = useSearchParams();
  const [restockState, restockFormAction] = useActionState(restockAction, initialSimpleActionState);
  const [adjustState, adjustFormAction] = useActionState(adjustStockAction, initialSimpleActionState);

  function setFilter(key: string, value: string) {
    const params = new URLSearchParams(sp.toString());
    if (value) params.set(key, value); else params.delete(key);
    router.push(`/inventory?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-2">
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Restock product</h2>
          <p className="mt-1 text-sm text-muted">Add stock when you buy new items for the store.</p>
          <form action={restockFormAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2"><span className="mb-1 block font-medium">Product</span>
              <select name="product_id" required className={inputCls} defaultValue="">
                <option value="" disabled>Select product</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock_quantity} {p.unit})</option>)}
              </select>
            </label>
            <label className="text-sm"><span className="mb-1 block font-medium">Quantity added</span><input name="quantity" type="number" min="0.001" step="0.001" required className={inputCls} /></label>
            <label className="text-sm"><span className="mb-1 block font-medium">New purchase price (optional)</span><input name="purchase_price" type="number" min="0" step="0.01" className={inputCls} placeholder="Leave blank to keep current" /></label>
            <label className="text-sm sm:col-span-2"><span className="mb-1 block font-medium">Notes (optional)</span><input name="notes" className={inputCls} placeholder="e.g. Bought from wholesaler" /></label>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button className={btn} type="submit">Save restock</button>
              {restockState.message ? <p className={`text-sm ${restockState.ok ? 'text-green-700' : 'text-red-600'}`}>{restockState.message}</p> : null}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Manual adjustment</h2>
          <p className="mt-1 text-sm text-muted">Use this for corrections, damaged items, or missing stock.</p>
          <form action={adjustFormAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="text-sm sm:col-span-2"><span className="mb-1 block font-medium">Product</span>
              <select name="product_id" required className={inputCls} defaultValue="">
                <option value="" disabled>Select product</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.stock_quantity} {p.unit})</option>)}
              </select>
            </label>
            <label className="text-sm"><span className="mb-1 block font-medium">Adjustment type</span>
              <select name="movement_type" className={inputCls} defaultValue="Manual Adjustment">
                <option value="Manual Adjustment">Manual Adjustment (+/-)</option>
                <option value="Damaged Item">Damaged Item (removes stock)</option>
              </select>
            </label>
            <label className="text-sm"><span className="mb-1 block font-medium">Quantity</span><input name="quantity" type="number" step="0.001" required className={inputCls} placeholder="Use negative for manual decrease" /></label>
            <label className="text-sm sm:col-span-2"><span className="mb-1 block font-medium">Reason *</span><input name="notes" required className={inputCls} placeholder="Reason for adjustment" /></label>
            <div className="sm:col-span-2 flex items-center gap-3">
              <button className={btn} type="submit">Save adjustment</button>
              {adjustState.message ? <p className={`text-sm ${adjustState.ok ? 'text-green-700' : 'text-red-600'}`}>{adjustState.message}</p> : null}
            </div>
          </form>
        </section>
      </div>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink">Stock movement history</h2>
            <p className="mt-1 text-sm text-muted">Every stock change is recorded here.</p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            <select className={inputCls} value={filters.product} onChange={(e) => setFilter('product', e.target.value)}>
              <option value="">All products</option>
              {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
            <select className={inputCls} value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
              <option value="">All movement types</option>
              {['Initial Stock','Restock','Sale','Manual Adjustment','Sale Void','Damaged Item'].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <input className={inputCls} type="date" value={filters.from} onChange={(e) => setFilter('from', e.target.value)} />
            <input className={inputCls} type="date" value={filters.to} onChange={(e) => setFilter('to', e.target.value)} />
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-background text-muted">
              <tr>
                <th className="px-3 py-3 font-medium">Date</th>
                <th className="px-3 py-3 font-medium">Product</th>
                <th className="px-3 py-3 font-medium">Type</th>
                <th className="px-3 py-3 font-medium">Change</th>
                <th className="px-3 py-3 font-medium">Before</th>
                <th className="px-3 py-3 font-medium">After</th>
                <th className="px-3 py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {logs.length === 0 ? (
                <tr><td colSpan={7} className="px-3 py-10 text-center text-muted">No inventory movements found.</td></tr>
              ) : logs.map((l) => (
                <tr key={l.id}>
                  <td className="px-3 py-3 text-muted whitespace-nowrap">{formatManilaDateTime(l.created_at)}</td>
                  <td className="px-3 py-3 font-medium text-ink">{l.product?.name ?? 'Product'}</td>
                  <td className="px-3 py-3">{l.movement_type}</td>
                  <td className={`px-3 py-3 font-medium ${l.quantity_change > 0 ? 'text-green-700' : 'text-red-600'}`}>{l.quantity_change > 0 ? '+' : ''}{l.quantity_change}</td>
                  <td className="px-3 py-3 text-muted">{l.previous_quantity}</td>
                  <td className="px-3 py-3 text-ink">{l.resulting_quantity}</td>
                  <td className="px-3 py-3 text-muted">{l.notes ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-lg font-semibold text-ink">Current stock overview</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {products.map((p) => {
            const out = p.stock_quantity <= 0;
            const low = !out && p.stock_quantity <= p.low_stock_threshold;
            return (
              <div key={p.id} className="rounded-xl border border-line bg-background p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-ink">{p.name}</p>
                  {!p.is_active ? <span className="text-[10px] font-semibold uppercase text-stone-500">Inactive</span> : null}
                </div>
                <p className={`mt-1 text-lg font-bold ${out ? 'text-red-600' : low ? 'text-amber-700' : 'text-ink'}`}>{p.stock_quantity} <span className="text-xs font-medium text-muted">{p.unit}</span></p>
                <p className="text-xs text-muted">Low at {p.low_stock_threshold} • Cost {formatPeso(p.purchase_price)}</p>
              </div>
            );
          })}
          {products.length === 0 ? <p className="text-sm text-muted">No products yet.</p> : null}
        </div>
      </section>
    </div>
  );
}

