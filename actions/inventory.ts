'use server';

import { revalidatePath } from 'next/cache';
import { requireStore } from '@/lib/server/auth';

export type SimpleActionState = { ok: boolean; message: string };
export const initialSimpleActionState: SimpleActionState = { ok: false, message: '' };

function text(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === 'string' ? v.trim() : '';
}
function num(formData: FormData, key: string) {
  const n = Number(text(formData, key));
  return Number.isFinite(n) ? n : NaN;
}

export async function restockAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase, store } = await requireStore();
  const product_id = text(formData, 'product_id');
  const quantity = num(formData, 'quantity');
  const purchase_price_raw = text(formData, 'purchase_price');
  const notes = text(formData, 'notes');
  const purchase_price = purchase_price_raw === '' ? null : Number(purchase_price_raw);

  if (!product_id) return { ok: false, message: 'Please select a product.' };
  if (!Number.isFinite(quantity) || quantity <= 0) return { ok: false, message: 'Quantity must be greater than zero.' };
  if (purchase_price !== null && (!Number.isFinite(purchase_price) || purchase_price < 0)) {
    return { ok: false, message: 'Purchase price must be 0 or higher.' };
  }

  const { error } = await supabase.rpc('apply_inventory_movement', {
    p_store_id: store.id,
    p_product_id: product_id,
    p_movement_type: 'Restock',
    p_quantity: quantity,
    p_notes: notes || null,
    p_reference_id: null,
    p_set_purchase_price: purchase_price,
  });

  if (error) return { ok: false, message: error.message || 'Could not restock product.' };
  revalidatePath('/inventory');
  revalidatePath('/products');
  revalidatePath('/dashboard');
  return { ok: true, message: 'Stock updated successfully.' };
}

export async function adjustStockAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase, store } = await requireStore();
  const product_id = text(formData, 'product_id');
  const movement_type = text(formData, 'movement_type');
  const quantity = num(formData, 'quantity');
  const notes = text(formData, 'notes');

  if (!product_id) return { ok: false, message: 'Please select a product.' };
  if (!['Manual Adjustment', 'Damaged Item'].includes(movement_type)) {
    return { ok: false, message: 'Please choose a valid adjustment type.' };
  }
  if (!Number.isFinite(quantity) || quantity === 0) return { ok: false, message: 'Quantity must not be zero.' };
  if (movement_type === 'Damaged Item' && quantity < 0) return { ok: false, message: 'For damaged items, enter the quantity to remove.' };
  if (!notes) return { ok: false, message: 'Reason is required for manual adjustments.' };

  const { error } = await supabase.rpc('apply_inventory_movement', {
    p_store_id: store.id,
    p_product_id: product_id,
    p_movement_type: movement_type,
    p_quantity: quantity,
    p_notes: notes,
    p_reference_id: null,
    p_set_purchase_price: null,
  });

  if (error) return { ok: false, message: error.message || 'Could not adjust stock.' };
  revalidatePath('/inventory');
  revalidatePath('/products');
  revalidatePath('/dashboard');
  return { ok: true, message: 'Inventory adjustment saved.' };
}

