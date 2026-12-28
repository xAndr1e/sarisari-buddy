import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { Profile, Store } from '@/types/domain';
import type { User } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

type AppSupabase = SupabaseClient;

export async function getAuthedUser(): Promise<{ supabase: AppSupabase; user: User }> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect('/login');
  return { supabase, user: data.user };
}

export async function getCurrentProfile(): Promise<{ supabase: AppSupabase; user: User; profile: Profile }> {
  const { supabase, user } = await getAuthedUser();

  const baseProfile = {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined) ?? null,
    avatar_url: null as string | null,
    email: user.email ?? null,
  };

  const { data } = await supabase
    .from('profiles')
    .select('id, full_name, avatar_url, email')
    .eq('id', user.id)
    .maybeSingle();

  if (!data) {
    // Best-effort idempotent profile creation for users created before migration/trigger.
    await supabase.from('profiles').upsert({
      id: user.id,
      full_name: baseProfile.full_name,
      email: baseProfile.email,
    }, { onConflict: 'id' });
  }

  const profile: Profile = {
    id: user.id,
    full_name: (data?.full_name as string | null) ?? baseProfile.full_name,
    avatar_url: (data?.avatar_url as string | null) ?? null,
    email: (data?.email as string | null) ?? baseProfile.email,
  };
  return { supabase, user, profile };
}

export async function getCurrentStore(): Promise<{ supabase: AppSupabase; user: User; profile: Profile; store: Store | null; membershipRole: string | null; }> {
  const { supabase, user, profile } = await getCurrentProfile();
  const { data: membership } = await supabase
    .from('store_members')
    .select('role, store_id')
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (!membership?.store_id) {
    return { supabase, user, profile, store: null, membershipRole: null };
  }

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('id', membership.store_id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile,
    store: (store as Store | null) ?? null,
    membershipRole: (membership.role as string | null) ?? null,
  };
}

export async function requireStore() {
  const ctx = await getCurrentStore();
  if (!ctx.store) redirect('/onboarding');
  return { ...ctx, store: ctx.store as Store };
}
