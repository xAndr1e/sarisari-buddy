'use server';

import { revalidatePath } from 'next/cache';
import { requireStore } from '@/lib/server/auth';
import { manilaDateString, toNumber } from '@/lib/utils/format';

export type CloseDayState = { ok: boolean; message: string };
export const initialCloseDayState: CloseDayState = { ok: false, message: '' };

export async function closeDayAction(_prev: CloseDayState, formData: FormData): Promise<CloseDayState> {
  const { supabase, store, user } = await requireStore();
  const businessDate = String(formData.get('business_date') || '') || manilaDateString();
  const notes = String(formData.get('notes') || '').trim() || null;

  // Prevent duplicate
  const { data: existing } = await supabase
    .from('daily_closings')
    .select('id')
    .eq('store_id', store.id)
    .eq('business_date', businessDate)
    .maybeSingle();
  if (existing) return { ok: false, message: 'This business day has already been closed.' };

  const start = new Date(`${businessDate}T00:00:00+08:00`).toISOString();
  const end = new Date(`${businessDate}T23:59:59.999+08:00`).toISOString();

  const { data: sales } = await supabase
    .from('sales')
    .select('id,total_amount')
    .eq('store_id', store.id)
    .eq('status', 'Completed')
    .gte('created_at', start)
    .lte('created_at', end);

  const saleRows = (sales ?? []) as Array<{ id: string; total_amount: number | string }>;
  const saleIds = saleRows.map((s) => s.id);
  const totalRevenue = saleRows.reduce((sum, s) => sum + toNumber(s.total_amount), 0);

  let totalItemsSold = 0;
  let estimatedGrossProfit = 0;
  if (saleIds.length > 0) {
    const { data: items } = await supabase
      .from('sale_items')
      .select('quantity,unit_price,unit_cost')
      .in('sale_id', saleIds);
    for (const it of (items ?? []) as Array<{ quantity: number | string; unit_price: number | string; unit_cost: number | string }>) {
      const qty = toNumber(it.quantity);
      const price = toNumber(it.unit_price);
      const cost = toNumber(it.unit_cost);
      totalItemsSold += qty;
      estimatedGrossProfit += (price - cost) * qty;
    }
  }

  const { error } = await supabase.from('daily_closings').insert({
    store_id: store.id,
    business_date: businessDate,
    total_revenue: totalRevenue,
    estimated_gross_profit: estimatedGrossProfit,
    total_transactions: (sales ?? []).length,
    total_items_sold: totalItemsSold,
    closed_by: user.id,
    notes,
  });

  if (error) {
    if (error.message.includes('duplicate')) return { ok: false, message: 'This business day has already been closed.' };
    return { ok: false, message: error.message || 'Could not close day.' };
  }

  revalidatePath('/reports');
  revalidatePath('/dashboard');
  return { ok: true, message: `Daily closing saved for ${businessDate}.` };
}

