'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { createSaleAction } from '@/actions/sales';
import { formatPeso, roundMoney } from '@/lib/utils/format';
import { PaginationControls } from '@/components/ui/PaginatedTable';

type Product = { id: string; name: string; category_id: string | null; selling_price: number; stock_quantity: number; unit: string; image_url: string | null };
type Category = { id: string; name: string };
type CartLine = { product_id: string; name: string; unit: string; quantity: number; unit_price: number; stock_available: number };

const inputCls = 'h-11 w-full rounded-xl border border-line bg-white px-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-600/20';
const PRODUCTS_PER_PAGE = 12;

export function SalesPos({ products, categories }: { products: Product[]; categories: Category[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [productPage, setProductPage] = useState(1);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cashReceived, setCashReceived] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const [clientRequestId, setClientRequestId] = useState(() => crypto.randomUUID());
  const [receipt, setReceipt] = useState<{ transactionNumber: string; total: number; change: number } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (category && p.category_id !== category) return false;
      if (q && !p.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, query, category]);

  const productPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const currentProductPage = Math.min(productPage, productPages);
  const visibleProducts = filtered.slice(
    (currentProductPage - 1) * PRODUCTS_PER_PAGE,
    currentProductPage * PRODUCTS_PER_PAGE
  );

  const total = roundMoney(cart.reduce((sum, l) => sum + l.quantity * l.unit_price, 0));
  const cash = Number(cashReceived);
  const change = Number.isFinite(cash) ? roundMoney(cash - total) : 0;
  const canSubmit = cart.length > 0 && Number.isFinite(cash) && cash >= total && !isPending;

  function addProduct(p: Product) {
    setMessage(null);
    setReceipt(null);
    setCart((prev) => {
      const found = prev.find((l) => l.product_id === p.id);
      if (found) {
        if (found.quantity + 1 > p.stock_quantity) {
          setMessage({ ok: false, text: `Not enough stock for ${p.name}.` });
          return prev;
        }
        return prev.map((l) => l.product_id === p.id ? { ...l, quantity: l.quantity + 1 } : l);
      }
      if (p.stock_quantity <= 0) {
        setMessage({ ok: false, text: `${p.name} is out of stock.` });
        return prev;
      }
      return [...prev, { product_id: p.id, name: p.name, unit: p.unit, quantity: 1, unit_price: p.selling_price, stock_available: p.stock_quantity }];
    });
  }

  function updateQty(id: string, qty: number) {
    setCart((prev) => prev.map((l) => {
      if (l.product_id !== id) return l;
      const safe = Number.isFinite(qty) && qty > 0 ? qty : 1;
      if (safe > l.stock_available) {
        setMessage({ ok: false, text: `Only ${l.stock_available} ${l.unit} available for ${l.name}.` });
        return { ...l, quantity: l.stock_available };
      }
      return { ...l, quantity: safe };
    }));
  }

  function updatePrice(id: string, price: number) {
    setCart((prev) => prev.map((l) => l.product_id === id ? { ...l, unit_price: Number.isFinite(price) && price >= 0 ? price : 0 } : l));
  }

  function removeLine(id: string) {
    setCart((prev) => prev.filter((l) => l.product_id !== id));
  }

  function clearCart() {
    if (cart.length > 0 && !confirm('Clear all items from the cart?')) return;
    setCart([]);
    setCashReceived('');
    setMessage(null);
  }

  function submit() {
    setMessage(null);
    if (cart.length === 0) return setMessage({ ok: false, text: 'Add at least one product before recording a sale.' });
    if (!Number.isFinite(cash) || cash < total) return setMessage({ ok: false, text: 'Cash received must be enough for the total amount.' });
    if (!confirm(`Record this sale for ${formatPeso(total)}?`)) return;

    const fd = new FormData();
    fd.set('cash_received', String(cash));
    fd.set('client_request_id', clientRequestId);
    fd.set('items', JSON.stringify(cart.map((l) => ({ product_id: l.product_id, quantity: l.quantity, unit_price: l.unit_price }))));

    startTransition(async () => {
      const result = await createSaleAction({ ok: false, message: '' }, fd);
      if (!result.ok) {
        setMessage({ ok: false, text: result.message });
        // keep cart for correction; refresh products in case stock changed
        router.refresh();
        return;
      }
      setReceipt({ transactionNumber: result.transactionNumber || 'Sale recorded', total: result.total ?? total, change: result.change ?? change });
      setMessage({ ok: true, text: result.message });
      setCart([]);
      setCashReceived('');
      setClientRequestId(crypto.randomUUID());
      router.refresh();
    });
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
      <section className="space-y-4">
        <div className="rounded-2xl border border-line bg-surface p-4">
          <div className="grid gap-3 md:grid-cols-[1fr_220px]">
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink">Search products</span>
              <input value={query} onChange={(e) => { setQuery(e.target.value); setProductPage(1); }} className={inputCls} placeholder="Type product name" />
            </label>
            <label className="text-sm">
              <span className="mb-1 block font-medium text-ink">Category</span>
              <select value={category} onChange={(e) => { setCategory(e.target.value); setProductPage(1); }} className={inputCls}>
                <option value="">All categories</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.length === 0 ? (
            <div className="col-span-full rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-muted">
              No active products found. Add products first in the Products page.
            </div>
          ) : visibleProducts.map((p) => {
            const out = p.stock_quantity <= 0;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => addProduct(p)}
                disabled={out || isPending}
                className="rounded-2xl border border-line bg-surface p-4 text-left shadow-sm transition hover:border-brand-600 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-ink">{p.name}</p>
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-medium text-brand-800">{p.unit}</span>
                </div>
                <p className="mt-3 text-xl font-bold text-brand-800">{formatPeso(p.selling_price)}</p>
                <p className={`mt-1 text-xs ${out ? 'text-red-600' : p.stock_quantity <= 5 ? 'text-amber-700' : 'text-muted'}`}>
                  {out ? 'Out of stock' : `${p.stock_quantity} available`}
                </p>
              </button>
            );
          })}
        </div>

        <PaginationControls
          start={filtered.length === 0 ? 0 : (currentProductPage - 1) * PRODUCTS_PER_PAGE + 1}
          end={Math.min(currentProductPage * PRODUCTS_PER_PAGE, filtered.length)}
          total={filtered.length}
          current={currentProductPage}
          totalPages={productPages}
          label="products"
          onPageChange={setProductPage}
          className="rounded-2xl border border-line bg-surface"
        />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm xl:sticky xl:top-6 xl:h-fit">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-ink">Current sale</h2>
          <button type="button" onClick={clearCart} className="text-sm font-medium text-muted hover:text-red-600">Clear cart</button>
        </div>

        <div className="mt-4 space-y-3">
          {cart.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">No items yet. Tap a product to add it.</p>
          ) : cart.map((line) => (
            <div key={line.product_id} className="rounded-xl border border-line p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-ink">{line.name}</p>
                  <p className="text-xs text-muted">{line.stock_available} {line.unit} available</p>
                </div>
                <button type="button" onClick={() => removeLine(line.product_id)} className="text-xs font-medium text-red-600 hover:underline">Remove</button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                <label className="text-xs text-muted">Qty
                  <input type="number" min="0.001" step="0.001" value={line.quantity} onChange={(e) => updateQty(line.product_id, Number(e.target.value))} className="mt-1 h-10 w-full rounded-lg border border-line px-2 text-sm text-ink" />
                </label>
                <label className="text-xs text-muted">Price
                  <input type="number" min="0" step="0.01" value={line.unit_price} onChange={(e) => updatePrice(line.product_id, Number(e.target.value))} className="mt-1 h-10 w-full rounded-lg border border-line px-2 text-sm text-ink" />
                </label>
                <div className="text-xs text-muted">Subtotal
                  <p className="mt-2 text-sm font-semibold text-ink">{formatPeso(line.quantity * line.unit_price)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 space-y-3 border-t border-line pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Total</span>
            <span className="text-2xl font-bold text-ink">{formatPeso(total)}</span>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-ink">Cash received</span>
            <input type="number" min="0" step="0.01" value={cashReceived} onChange={(e) => setCashReceived(e.target.value)} className={inputCls} placeholder="0.00" />
          </label>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted">Change</span>
            <span className={`font-semibold ${cash >= total && total > 0 ? 'text-green-700' : 'text-ink'}`}>{formatPeso(Number.isFinite(change) && change > 0 ? change : 0)}</span>
          </div>

          {message ? (
            <p role="status" className={`rounded-xl border px-3 py-2 text-sm ${message.ok ? 'border-green-200 bg-green-50 text-green-800' : 'border-red-200 bg-red-50 text-red-700'}`}>
              {message.text}
            </p>
          ) : null}

          {receipt ? (
            <div className="rounded-xl border border-green-200 bg-green-50 px-3 py-3 text-sm text-green-800">
              <p className="font-semibold">{receipt.transactionNumber}</p>
              <p>Total: {formatPeso(receipt.total)} • Change: {formatPeso(receipt.change)}</p>
            </div>
          ) : null}

          <button type="button" onClick={submit} disabled={!canSubmit} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60">
            {isPending ? 'Recording sale...' : 'Record sale'}
          </button>
          <p className="text-xs text-muted">Stock is deducted only after the sale is saved successfully.</p>
        </div>
      </section>
    </div>
  );
}
