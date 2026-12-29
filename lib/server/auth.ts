import { cache } from 'react';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Profile, Store } from '@/types/domain';
import type { SupabaseClient } from '@supabase/supabase-js';

type AppSupabase = SupabaseClient;

// Minimal user shape derived from verified JWT claims (id, email, metadata).
export type AuthUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

export async function getAuthedUser(): Promise<{ supabase: AppSupabase; user: AuthUser }> {
  // Supabase JWT expiry validation uses Date.now() internally; opt into request-time
  // rendering so Cache Components never tries to prerender a dynamic session.
  await connection();
  const supabase = await createClient();
  // getClaims() verifies the JWT locally with cached signing keys, avoiding a
  // network call to the Auth server on every navigation. RLS still enforces
  // store-level authorization using the same JWT.
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) redirect('/login');

  const user: AuthUser = {
    id: claims.sub,
    email: typeof claims.email === 'string' ? claims.email : undefined,
    user_metadata:
      claims.user_metadata && typeof claims.user_metadata === 'object'
        ? (claims.user_metadata as Record<string, unknown>)
        : undefined,
  };
  return { supabase, user };
}

export async function getCurrentProfile(): Promise<{ supabase: AppSupabase; user: AuthUser; profile: Profile }> {
  const { supabase, user } = await getAuthedUser();

  const baseProfile = {
    id: user.id,
    full_name: (typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : null),
    avatar_url: null as string | null,
    email: user.email ?? null,
  };

  const { data, error: profileError } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, email')
    .eq('id', user.id)
    .maybeSingle();

  if (profileError && process.env.NODE_ENV !== 'production') {
    console.error('[auth] Failed to read profile:', profileError.message);
  }

  if (!data) {
    // Best-effort idempotent profile creation for users created before migration/trigger.
    const { error: upsertError } = await supabase.from('profiles').upsert({
      id: user.id,
      full_name: baseProfile.full_name,
      email: baseProfile.email,
    }, { onConflict: 'id' });
    if (upsertError && process.env.NODE_ENV !== 'production') {
      console.error('[auth] Failed to create profile:', upsertError.message);
    }
  }

  const profile: Profile = {
    id: user.id,
    full_name: (data?.full_name as string | null) ?? baseProfile.full_name,
    avatar_url: (data?.avatar_url as string | null) ?? null,
    email: (data?.email as string | null) ?? baseProfile.email,
  };
  return { supabase, user, profile };
}

// Dedupe auth/profile/store lookups across layout, page, and identity slots in one request.
export const getCurrentStore = cache(async (): Promise<{ supabase: AppSupabase; user: AuthUser; profile: Profile; store: Store | null; membershipRole: string | null; }> => {
  const { supabase, user, profile } = await getCurrentProfile();
  const { data: membership, error: membershipError } = await supabase
    .from('store_members')
    .select('role, store_id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (membershipError && process.env.NODE_ENV !== 'production') {
    console.error('[auth] Failed to read store membership:', membershipError.message);
  }

  if (!membership?.store_id) {
    return { supabase, user, profile, store: null, membershipRole: null };
  }

  const { data: store, error: storeError } = await supabase
    .from('stores')
    .select('*')
    .eq('id', membership.store_id)
    .maybeSingle();

  if (storeError && process.env.NODE_ENV !== 'production') {
    console.error('[auth] Failed to read store:', storeError.message);
  }

  return {
    supabase,
    user,
    profile,
    store: (store as Store | null) ?? null,
    membershipRole: (membership.role as string | null) ?? null,
  };
});

export async function requireStore() {
  const ctx = await getCurrentStore();
  if (!ctx.store) redirect('/onboarding');
  return { ...ctx, store: ctx.store as Store };
}
