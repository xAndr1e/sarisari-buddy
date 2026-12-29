import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import { requireStore } from '@/lib/server/auth';
import { InventoryManager } from '@/features/inventory/InventoryManager';
import { toNumber } from '@/lib/utils/format';


export const metadata: Metadata = { title: 'Inventory | SariSariBuddy' };

type ProductRow = { id: string; name: string; stock_quantity: number | string; unit: string; low_stock_threshold: number | string; is_active: boolean; purchase_price: number | string };
type LogRow = { id: string; product_id: string; movement_type: string; quantity_change: number | string; previous_quantity: number | string; resulting_quantity: number | string; notes: string | null; created_at: string; product: { name: string; unit: string } | { name: string; unit: string }[] | null };

async function InventoryPageContent({
  searchParams,
}: {
  searchParams: Promise<{ product?: string; type?: string; from?: string; to?: string }>;
}) {
  const { supabase, store } = await requireStore();
  const sp = await searchParams;
  const product = sp.product ?? '';
  const type = sp.type ?? '';
  const from = sp.from ?? '';
  const to = sp.to ?? '';

  const { data: products } = await supabase
    .from('products')
    .select('id,name,stock_quantity,unit,low_stock_threshold,is_active,purchase_price')
    .eq('store_id', store.id)
    .order('name');

  let logsQuery = supabase
    .from('inventory_logs')
    .select('id,product_id,movement_type,quantity_change,previous_quantity,resulting_quantity,notes,created_at,product:products(name,unit)')
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })
    .limit(100);

  if (product) logsQuery = logsQuery.eq('product_id', product);
  if (type) logsQuery = logsQuery.eq('movement_type', type);
  if (from) logsQuery = logsQuery.gte('created_at', new Date(`${from}T00:00:00+08:00`).toISOString());
  if (to) logsQuery = logsQuery.lte('created_at', new Date(`${to}T23:59:59.999+08:00`).toISOString());

  const { data: logs } = await logsQuery;

  const normalizedProducts = ((products ?? []) as unknown as ProductRow[]).map((p) => ({
    ...p,
    stock_quantity: toNumber(p.stock_quantity),
    low_stock_threshold: toNumber(p.low_stock_threshold),
    purchase_price: toNumber(p.purchase_price),
  }));
  const normalizedLogs = ((logs ?? []) as unknown as LogRow[]).map((l) => ({
    ...l,
    quantity_change: toNumber(l.quantity_change),
    previous_quantity: toNumber(l.previous_quantity),
    resulting_quantity: toNumber(l.resulting_quantity),
    product: Array.isArray(l.product) ? l.product[0] ?? null : l.product ?? null,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">Stock control</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Inventory</h1>
        <p className="mt-1 text-sm text-muted">Restock items, record adjustments, and review stock movement history.</p>
      </div>
      <InventoryManager
        products={normalizedProducts}
        logs={normalizedLogs}
        filters={{ product, type, from, to }}
      />
    </div>
  );
}

export default function InventoryPage(props: Parameters<typeof InventoryPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <InventoryPageContent {...props} />
    </Suspense>
  );
}
