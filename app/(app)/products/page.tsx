import { Suspense } from 'react';
import { PageSkeleton } from '@/components/layout/PageSkeleton';
import type { Metadata } from 'next';
import { requireStore } from '@/lib/server/auth';
import { ProductsManager } from '@/features/products/ProductsManager';
import { toNumber } from '@/lib/utils/format';


export const metadata: Metadata = { title: 'Products | SariSariBuddy' };

type ProductRow = {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  purchase_price: number | string;
  selling_price: number | string;
  stock_quantity: number | string;
  unit: string;
  low_stock_threshold: number | string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category: { id: string; name: string } | { id: string; name: string }[] | null;
};

async function ProductsPageContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; status?: string }>;
}) {
  const { supabase, store } = await requireStore();
  const sp = await searchParams;
  const q = (sp.q ?? '').trim();
  const category = sp.category ?? '';
  const status = sp.status ?? '';

  let query = supabase
    .from('products')
    .select('id,store_id,category_id,name,purchase_price,selling_price,stock_quantity,unit,low_stock_threshold,is_active,created_at,updated_at,category:categories(id,name)')
    .eq('store_id', store.id)
    .order('name');

  if (q) query = query.ilike('name', `%${q}%`);
  if (category) query = query.eq('category_id', category);
  if (status === 'active') query = query.eq('is_active', true);
  if (status === 'inactive') query = query.eq('is_active', false);
  if (status === 'low') query = query.eq('is_active', true);

  const [{ data: products }, { data: categories }] = await Promise.all([
    query,
    supabase.from('categories').select('id,name').eq('store_id', store.id).order('name'),
  ]);

  let list = ((products ?? []) as unknown as ProductRow[]).map((p) => ({
    ...p,
    purchase_price: toNumber(p.purchase_price),
    selling_price: toNumber(p.selling_price),
    stock_quantity: toNumber(p.stock_quantity),
    low_stock_threshold: toNumber(p.low_stock_threshold),
    category: Array.isArray(p.category) ? p.category[0] ?? null : p.category ?? null,
  }));

  if (status === 'low') {
    list = list.filter((p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold);
  }
  if (status === 'out') {
    list = list.filter((p) => p.stock_quantity <= 0);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-700">Catalog</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink">Products</h1>
        <p className="mt-1 text-sm text-muted">Add products, set prices, and manage what appears in Sales Tally.</p>
      </div>
      <ProductsManager
        products={list}
        categories={(categories ?? []) as { id: string; name: string }[]}
        initialQuery={q}
        initialCategory={category}
        initialStatus={status}
      />
    </div>
  );
}

export default function ProductsPage(props: Parameters<typeof ProductsPageContent>[0]) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProductsPageContent {...props} />
    </Suspense>
  );
}
