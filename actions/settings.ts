'use server';

import { revalidatePath } from 'next/cache';
import { requireStore } from '@/lib/server/auth';

export type SettingsState = { ok: boolean; message: string };
export const initialSettingsState: SettingsState = { ok: false, message: '' };

function text(formData: FormData, key: string) {
  const v = formData.get(key);
  return typeof v === 'string' ? v.trim() : '';
}

export async function updateStoreSettingsAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const { supabase, store } = await requireStore();
  const name = text(formData, 'name');
  const address = text(formData, 'address');
  const logo_url = text(formData, 'logo_url');
  const currency = text(formData, 'currency') || 'PHP';
  const timezone = text(formData, 'timezone') || 'Asia/Manila';
  const default_low_stock_threshold = Number(text(formData, 'default_low_stock_threshold'));

  if (!name) return { ok: false, message: 'Store name is required.' };
  if (!Number.isFinite(default_low_stock_threshold) || default_low_stock_threshold < 0) {
    return { ok: false, message: 'Default low-stock threshold must be 0 or higher.' };
  }

  const { error } = await supabase.from('stores').update({
    name,
    address: address || null,
    logo_url: logo_url || null,
    currency,
    timezone,
    default_low_stock_threshold,
  }).eq('id', store.id);

  if (error) return { ok: false, message: error.message || 'Could not save settings.' };
  revalidatePath('/settings');
  revalidatePath('/dashboard');
  revalidatePath('/sales');
  return { ok: true, message: 'Store settings saved.' };
}

export async function updateProfileAction(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  const { supabase, user } = await requireStore();
  const full_name = text(formData, 'full_name');

  const { error } = await supabase.from('profiles').upsert({
    id: user.id,
    full_name: full_name || null,
    email: user.email ?? null,
  }, { onConflict: 'id' });

  if (error) return { ok: false, message: error.message || 'Could not save profile.' };
  revalidatePath('/settings');
  revalidatePath('/dashboard');
  return { ok: true, message: 'Profile saved.' };
}
