'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { getCurrentProfile, getCurrentStore, requireStore } from '@/lib/server/auth';
import type { SimpleActionState } from '@/actions/action-state';

function text(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

function num(formData: FormData, key: string) {
  const n = Number(text(formData, key));
  return Number.isFinite(n) ? n : NaN;
}

export async function createStoreAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  // Ensures the current auth user is signed in and has a profiles row before
  // the RPC inserts a store_members row (which references profiles.id).
  const { supabase } = await getCurrentProfile();

  const name = text(formData, 'name');
  const address = text(formData, 'address');
  if (!name) return { ok: false, message: 'Store name is required.' };

  const { data, error } = await supabase.rpc('create_store_for_current_user', {
    p_name: name,
    p_address: address || null,
  });

  if (error) return { ok: false, message: error.message || 'Could not create store.' };
  if (!data) return { ok: false, message: 'Store was not created. Please try again.' };

  // Verify the new membership/store is visible under RLS before redirecting,
  // otherwise the dashboard guard would silently bounce back to onboarding.
  const { store } = await getCurrentStore();
  if (!store) {
    return {
      ok: false,
      message:
        'Store was created but could not be read. Apply the latest store-access migration and reload the PostgREST schema cache, then try again.',
    };
  }

  revalidatePath('/onboarding');
  revalidatePath('/dashboard');
  redirect('/dashboard');
}

export async function createCategoryAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase, store } = await requireStore();
  const name = text(formData, 'name');
  if (!name) return { ok: false, message: 'Category name is required.' };
  const { error } = await supabase.from('categories').insert({ store_id: store.id, name });
  if (error) return { ok: false, message: error.message.includes('duplicate') ? 'Category already exists.' : error.message };
  revalidatePath('/products');
  return { ok: true, message: 'Category added.' };
}

export async function updateCategoryAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase } = await requireStore();
  const id = text(formData, 'id');
  const name = text(formData, 'name');
  if (!id || !name) return { ok: false, message: 'Category name is required.' };
  const { error } = await supabase.from('categories').update({ name }).eq('id', id);
  if (error) return { ok: false, message: error.message };
  revalidatePath('/products');
  return { ok: true, message: 'Category updated.' };
}

export async function createProductAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase, store, user } = await requireStore();
  const name = text(formData, 'name');
  const category_id = text(formData, 'category_id') || null;
  const purchase_price = num(formData, 'purchase_price');
  const selling_price = num(formData, 'selling_price');
  const stock_quantity = num(formData, 'stock_quantity');
  const unit = text(formData, 'unit') || 'Piece';
  const low_stock_threshold = num(formData, 'low_stock_threshold');

  if (!name) return { ok: false, message: 'Product name is required.' };
  if ([purchase_price, selling_price, stock_quantity, low_stock_threshold].some((n) => !Number.isFinite(n) || n < 0)) {
    return { ok: false, message: 'Prices, stock, and low-stock threshold must be valid numbers 0 or higher.' };
  }

  const { data, error } = await supabase.from('products').insert({
    store_id: store.id,
    category_id,
    name,
    purchase_price,
    selling_price,
    stock_quantity,
    unit,
    low_stock_threshold,
    is_active: true,
  }).select('id').single();

  if (error) return { ok: false, message: error.message.includes('duplicate') ? 'A product with this name already exists.' : error.message };

  if (data && stock_quantity > 0) {
    await supabase.from('inventory_logs').insert({
      store_id: store.id,
      product_id: data.id,
      movement_type: 'Initial Stock',
      quantity_change: stock_quantity,
      previous_quantity: 0,
      resulting_quantity: stock_quantity,
      notes: 'Initial stock on product creation',
      created_by: user.id,
    });
  }

  revalidatePath('/products');
  revalidatePath('/inventory');
  revalidatePath('/dashboard');
  return { ok: true, message: 'Product added.' };
}

export async function updateProductAction(_prev: SimpleActionState, formData: FormData): Promise<SimpleActionState> {
  const { supabase, store } = await requireStore();
  const id = text(formData, 'id');
  const name = text(formData, 'name');
  const category_id = text(formData, 'category_id') || null;
  const purchase_price = num(formData, 'purchase_price');
  const selling_price = num(formData, 'selling_price');
  const unit = text(formData, 'unit') || 'Piece';
  const low_stock_threshold = num(formData, 'low_stock_threshold');

  if (!id || !name) return { ok: false, message: 'Product name is required.' };
  if ([purchase_price, selling_price, low_stock_threshold].some((n) => !Number.isFinite(n) || n < 0)) {
    return { ok: false, message: 'Prices and low-stock threshold must be valid numbers 0 or higher.' };
  }

  const { error } = await supabase.from('products').update({
    category_id,
    name,
    purchase_price,
    selling_price,
    unit,
    low_stock_threshold,
  }).eq('id', id).eq('store_id', store.id);

  if (error) return { ok: false, message: error.message };
  revalidatePath('/products');
  revalidatePath('/inventory');
  revalidatePath('/sales');
  return { ok: true, message: 'Product updated.' };
}

export async function toggleProductActiveAction(formData: FormData): Promise<void> {
  const { supabase, store } = await requireStore();
  const id = text(formData, 'id');
  const next = text(formData, 'next') === 'true';
  if (!id) return;
  await supabase.from('products').update({ is_active: next }).eq('id', id).eq('store_id', store.id);
  revalidatePath('/products');
  revalidatePath('/sales');
}
