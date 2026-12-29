'use client';

import { useActionState, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createCategoryAction, createProductAction, toggleProductActiveAction, updateProductAction } from '@/actions/store';
import { initialSimpleActionState } from '@/actions/action-state';
import { formatPeso } from '@/lib/utils/format';

type Category = { id: string; name: string };
type Product = {
  id: string;
  category_id: string | null;
  name: string;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  unit: string;
  low_stock_threshold: number;
  is_active: boolean;
  category?: { id: string; name: string } | null;
};

const UNITS = ['Piece', 'Pack', 'Bottle', 'Can', 'Sachet', 'Box', 'Kilogram', 'Gram', 'Liter'];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm"><span className="mb-1 block font-medium text-ink">{label}</span>{children}</label>;
}
const inputCls = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20';
const btnPrimary = 'inline-flex min-h-11 items-center justify-center rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60';
const btnSecondary = 'inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold text-ink hover:border-brand-600';

export function ProductsManager({
  products,
  categories,
  initialQuery,
  initialCategory,
  initialStatus,
}: {
  products: Product[];
  categories: Category[];
  initialQuery: string;
  initialCategory: string;
  initialStatus: string;
}) {
  const router = useRouter();
  const sp = useSearchParams();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [catState, catAction] = useActionState(createCategoryAction, initialSimpleActionState);
  const [addState, addAction] = useActionState(createProductAction, initialSimpleActionState);
  const [editState, editAction] = useActionState(updateProductAction, initialSimpleActionState);

  function applyFilters(next: { q?: string; category?: string; status?: string }) {
    const params = new URLSearchParams(sp.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v); else params.delete(k);
    });
    router.push(`/products?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 xl:grid-cols-[1fr_320px]">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-end">
            <div className="flex-1">
              <label className="mb-1 block text-sm font-medium text-ink">Search products</label>
              <input defaultValue={initialQuery} onChange={(e) => applyFilters({ q: e.target.value })} className={inputCls} placeholder="Search by name" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Category</label>
              <select value={initialCategory} onChange={(e) => applyFilters({ category: e.target.value })} className={inputCls}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-ink">Stock status</label>
              <select value={initialStatus} onChange={(e) => applyFilters({ status: e.target.value })} className={inputCls}>
                <option value="">All</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="low">Low stock</option>
                <option value="out">Out of stock</option>
              </select>
            </div>
            <button type="button" className={btnPrimary} onClick={() => setShowAdd((v) => !v)}>{showAdd ? 'Close form' : 'Add product'}</button>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="font-display text-base font-semibold text-ink">Categories</h2>
          <form action={catAction} className="mt-3 flex gap-2">
            <input name="name" required placeholder="New category name" className={inputCls} />
            <button className={btnSecondary} type="submit">Add</button>
          </form>
          {catState.message ? <p className={`mt-2 text-sm ${catState.ok ? 'text-green-700' : 'text-red-600'}`}>{catState.message}</p> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            {categories.length === 0 ? <p className="text-sm text-muted">No categories yet.</p> : categories.map((c) => <span key={c.id} className="rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">{c.name}</span>)}
          </div>
        </div>
      </div>

      {showAdd && (
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="font-display text-lg font-semibold text-ink">Add product</h2>
          <form action={async (fd) => { await addAction(fd); }} className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <Field label="Product name *"><input name="name" required className={inputCls} placeholder="e.g. Coca-Cola 290ml" /></Field>
            <Field label="Category">
              <select name="category_id" className={inputCls}>
                <option value="">No category</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Unit"><select name="unit" className={inputCls} defaultValue="Piece">{UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select></Field>
            <Field label="Purchase price (₱)"><input name="purchase_price" type="number" min="0" step="0.01" defaultValue="0" required className={inputCls} /></Field>
            <Field label="Selling price (₱) *"><input name="selling_price" type="number" min="0" step="0.01" required className={inputCls} /></Field>
            <Field label="Starting stock"><input name="stock_quantity" type="number" min="0" step="0.001" defaultValue="0" required className={inputCls} /></Field>
            <Field label="Low stock threshold"><input name="low_stock_threshold" type="number" min="0" step="0.001" defaultValue="5" required className={inputCls} /></Field>
            <div className="flex items-end gap-2 md:col-span-2 xl:col-span-2">
              <button type="submit" className={btnPrimary}>Save product</button>
              {addState.message ? <p className={`text-sm ${addState.ok ? 'text-green-700' : 'text-red-600'}`}>{addState.message}</p> : null}
            </div>
          </form>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-background text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-muted">No products found. Add your first product to start using Sales Tally.</td></tr>
              ) : products.map((p) => {
                const low = p.is_active && p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold;
                const out = p.stock_quantity <= 0;
                return (
                  <tr key={p.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink">{p.name}</p>
                      <p className="text-xs text-muted">Cost: {formatPeso(p.purchase_price)} / {p.unit}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{p.category?.name ?? '—'}</td>
                    <td className="px-4 py-3 font-medium text-ink">{formatPeso(p.selling_price)}</td>
                    <td className="px-4 py-3">
                      <span className={out ? 'text-red-600 font-medium' : low ? 'text-amber-700 font-medium' : 'text-ink'}>
                        {p.stock_quantity} {p.unit}
                      </span>
                      {low ? <p className="text-xs text-amber-700">Low stock</p> : null}
                      {out ? <p className="text-xs text-red-600">Out of stock</p> : null}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.is_active ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-600'}`}>
                        {p.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        <button type="button" className={btnSecondary} onClick={() => setEditingId(editingId === p.id ? null : p.id)}>{editingId === p.id ? 'Close' : 'Edit'}</button>
                        <form action={toggleProductActiveAction}>
                          <input type="hidden" name="id" value={p.id} />
                          <input type="hidden" name="next" value={String(!p.is_active)} />
                          <button type="submit" className={btnSecondary}>{p.is_active ? 'Deactivate' : 'Activate'}</button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {editingId ? (() => {
        const p = products.find((x) => x.id === editingId);
        if (!p) return null;
        return (
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-lg font-semibold text-ink">Edit product</h2>
            <form action={editAction} className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              <input type="hidden" name="id" value={p.id} />
              <Field label="Product name *"><input name="name" defaultValue={p.name} required className={inputCls} /></Field>
              <Field label="Category">
                <select name="category_id" defaultValue={p.category_id ?? ''} className={inputCls}>
                  <option value="">No category</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Unit"><select name="unit" className={inputCls} defaultValue={p.unit}>{UNITS.map((u) => <option key={u} value={u}>{u}</option>)}</select></Field>
              <Field label="Purchase price (₱)"><input name="purchase_price" type="number" min="0" step="0.01" defaultValue={p.purchase_price} required className={inputCls} /></Field>
              <Field label="Selling price (₱) *"><input name="selling_price" type="number" min="0" step="0.01" defaultValue={p.selling_price} required className={inputCls} /></Field>
              <Field label="Low stock threshold"><input name="low_stock_threshold" type="number" min="0" step="0.001" defaultValue={p.low_stock_threshold} required className={inputCls} /></Field>
              <div className="flex items-end gap-2 md:col-span-2 xl:col-span-3">
                <button type="submit" className={btnPrimary}>Save changes</button>
                <button type="button" className={btnSecondary} onClick={() => setEditingId(null)}>Cancel</button>
                {editState.message ? <p className={`text-sm ${editState.ok ? 'text-green-700' : 'text-red-600'}`}>{editState.message}</p> : null}
              </div>
            </form>
            <p className="mt-3 text-xs text-muted">Stock is changed through Inventory to keep movement history accurate.</p>
          </div>
        );
      })() : null}
    </div>
  );
}


