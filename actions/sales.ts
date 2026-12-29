'use server';

import { revalidatePath } from 'next/cache';
import { requireStore } from '@/lib/server/auth';

export type SaleActionState = { ok: boolean; message: string; saleId?: string; transactionNumber?: string; change?: number; total?: number };
export const initialSaleActionState: SaleActionState = { ok: false, message: '' };

type CartItemInput = { product_id: string; quantity: number; unit_price: number };
type CreateSaleRpcResult = {
  sale_id?: string;
  transaction_number?: string;
  change_amount?: number;
  total_amount?: number;
  duplicate?: boolean;
};

export async function createSaleAction(_prev: SaleActionState, formData: FormData): Promise<SaleActionState> {
  const { supabase, store } = await requireStore();
  const cashReceived = Number(formData.get('cash_received'));
  const clientRequestId = String(formData.get('client_request_id') || '');
  const itemsRaw = String(formData.get('items') || '[]');

  let items: CartItemInput[];
  try {
    items = JSON.parse(itemsRaw) as CartItemInput[];
  } catch {
    return { ok: false, message: 'Invalid cart data. Please try again.' };
  }

  if (!Array.isArray(items) || items.length === 0) {
    return { ok: false, message: 'Add at least one product before recording a sale.' };
  }
  if (!Number.isFinite(cashReceived) || cashReceived < 0) {
    return { ok: false, message: 'Enter a valid cash amount.' };
  }
  for (const item of items) {
    if (!item.product_id || !Number.isFinite(item.quantity) || item.quantity <= 0 || !Number.isFinite(item.unit_price) || item.unit_price < 0) {
      return { ok: false, message: 'One or more cart items are invalid.' };
    }
  }

  const { data, error } = await supabase.rpc('create_sale_transaction', {
    p_store_id: store.id,
    p_cash_received: cashReceived,
    p_client_request_id: clientRequestId || null,
    p_items: items,
  });

  if (error) {
    return { ok: false, message: error.message || 'Could not record sale.' };
  }

  const result = (data ?? {}) as CreateSaleRpcResult;
  revalidatePath('/dashboard');
  revalidatePath('/sales');
  revalidatePath('/products');
  revalidatePath('/inventory');
  revalidatePath('/transactions');
  revalidatePath('/reports');

  return {
    ok: true,
    message: result.duplicate ? 'This sale was already recorded.' : 'Sale recorded successfully.',
    saleId: result.sale_id,
    transactionNumber: result.transaction_number,
    change: Number(result.change_amount ?? 0),
    total: Number(result.total_amount ?? 0),
  };
}

export async function voidSaleAction(formData: FormData): Promise<void> {
  const { supabase } = await requireStore();
  const saleId = String(formData.get('sale_id') || '');
  const reason = String(formData.get('reason') || '').trim();
  if (!saleId) return;

  await supabase.rpc('void_sale_transaction', {
    p_sale_id: saleId,
    p_reason: reason,
  });

  revalidatePath('/transactions');
  revalidatePath(`/transactions/${saleId}`);
  revalidatePath('/dashboard');
  revalidatePath('/inventory');
  revalidatePath('/products');
  revalidatePath('/reports');
}
