import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import { requireStore } from '@/lib/server/auth';
import { SalesPos } from '@/features/sales/SalesPos';
import { toNumber } from '@/lib/utils/format';


export const metadata: Metadata = { title: 'Sales Tally | SariSariBuddy' };

type ProductRow = { id: string; name: string; category_id: string | null; selling_price: number | string; stock_quantity: number | string; unit: string; is_active: boolean; image_url: string | null };

async function SalesPageContent() {
  const { supabase, store } = await requireStore();
  const [{ data: products }, { data: categories }] = await Promise.all([
    supabase
      .from('products')
      .select('id,name,category_id,selling_price,stock_quantity,unit,is_active,image_url')
      .eq('store_id', store.id)
      .eq('is_active', true)
      .order('name'),
    supabase.from('categories').select('id,name').eq('store_id', store.id).order('name'),
  ]);

  const normalized = ((products ?? []) as unknown as ProductRow[]).map((p) => ({
    ...p,
    selling_price: toNumber(p.selling_price),
    stock_quantity: toNumber(p.stock_quantity),
  }));

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-brand-700">Point of Sale</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Sales Tally</h1>
        <p className="mt-1 text-sm text-muted">Tap products to add them to the cart, then record the sale.</p>
      </div>
      <SalesPos products={normalized} categories={(categories ?? []) as { id: string; name: string }[]} />
    </div>
  );
}

export default function SalesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SalesPageContent />
    </Suspense>
  );
}
