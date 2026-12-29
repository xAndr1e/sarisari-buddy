-- Fix store visibility after onboarding.
-- Additive, non-destructive: explicit privileges + simpler select policies so
-- a newly created owner can always read their membership and store.

grant usage on schema public to authenticated;

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.stores to authenticated;
grant select, insert, update, delete on public.store_members to authenticated;
grant select, insert, update, delete on public.categories to authenticated;
grant select, insert, update, delete on public.products to authenticated;
grant select, insert, update, delete on public.sales to authenticated;
grant select, insert, update, delete on public.sale_items to authenticated;
grant select, insert, update, delete on public.inventory_logs to authenticated;
grant select, insert, update, delete on public.daily_closings to authenticated;

-- A user can always read their own membership rows; this avoids relying on a
-- security-definer helper (and avoids recursion with the stores policy).
drop policy if exists "store_members_select_own_store" on public.store_members;
create policy "store_members_select_own_store"
  on public.store_members for select to authenticated
  using (user_id = (select auth.uid()));

-- A store is readable if the current user has a membership row for it.
-- The subquery on store_members uses the policy above, so there is no recursion.
drop policy if exists "stores_select_member" on public.stores;
create policy "stores_select_member"
  on public.stores for select to authenticated
  using (
    exists (
      select 1
      from public.store_members sm
      where sm.store_id = stores.id
        and sm.user_id = (select auth.uid())
    )
  );

-- Ensure PostgREST picks up new/replaced policies and grants immediately.
notify pgrst, 'reload schema';
