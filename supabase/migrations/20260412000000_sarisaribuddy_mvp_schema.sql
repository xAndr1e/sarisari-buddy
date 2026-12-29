-- SariSariBuddy MVP schema (review before applying)
-- Creates core store/POS tables, RLS policies, and atomic RPC functions.
-- Safe to review in staging first. Uses IF NOT EXISTS / CREATE OR REPLACE where practical.

create extension if not exists pgcrypto;

-- ---------- updated_at helper ----------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------- profiles (ensure compatible with existing review migration) ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  avatar_url text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists avatar_url text;
alter table public.profiles add column if not exists email text;

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-create profile on new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.email
  )
  on conflict (id) do update
    set full_name = coalesce(excluded.full_name, public.profiles.full_name),
        email = coalesce(excluded.email, public.profiles.email),
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
-- ---------- stores ----------
create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  address text,
  currency text not null default 'PHP',
  timezone text not null default 'Asia/Manila',
  default_low_stock_threshold numeric(12,3) not null default 5,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stores_name_not_blank check (char_length(trim(name)) > 0),
  constraint stores_default_low_stock_nonnegative check (default_low_stock_threshold >= 0)
);

drop trigger if exists trg_stores_updated_at on public.stores;
create trigger trg_stores_updated_at
before update on public.stores
for each row execute function public.set_updated_at();

alter table public.stores enable row level security;

-- ---------- store members ----------
create table if not exists public.store_members (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  role text not null default 'owner',
  created_at timestamptz not null default now(),
  constraint store_members_role_check check (role in ('owner', 'admin', 'staff')),
  constraint store_members_unique unique (store_id, user_id)
);

create index if not exists store_members_user_id_idx on public.store_members (user_id);
create index if not exists store_members_store_id_idx on public.store_members (store_id);

alter table public.store_members enable row level security;
-- helper: is current user a member of store?
create or replace function public.is_store_member(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.store_members sm
    where sm.store_id = p_store_id
      and sm.user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_store_member(uuid) from public;
grant execute on function public.is_store_member(uuid) to authenticated;

create or replace function public.is_store_owner(p_store_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.store_members sm
    where sm.store_id = p_store_id
      and sm.user_id = (select auth.uid())
      and sm.role = 'owner'
  );
$$;

revoke all on function public.is_store_owner(uuid) from public;
grant execute on function public.is_store_owner(uuid) to authenticated;

-- store policies (member can read; owner can update)
drop policy if exists "stores_select_member" on public.stores;
create policy "stores_select_member"
  on public.stores for select
  to authenticated
  using ((select public.is_store_member(id)));

drop policy if exists "stores_insert_authenticated" on public.stores;
create policy "stores_insert_authenticated"
  on public.stores for insert
  to authenticated
  with check ((select auth.uid()) is not null);

drop policy if exists "stores_update_owner" on public.stores;
create policy "stores_update_owner"
  on public.stores for update
  to authenticated
  using ((select public.is_store_owner(id)))
  with check ((select public.is_store_owner(id)));

-- store_members policies
drop policy if exists "store_members_select_own_store" on public.store_members;
create policy "store_members_select_own_store"
  on public.store_members for select
  to authenticated
  using ((select public.is_store_member(store_id)));

drop policy if exists "store_members_insert_self_owner" on public.store_members;
create policy "store_members_insert_self_owner"
  on public.store_members for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and role = 'owner'
    and not exists (select 1 from public.store_members existing where existing.store_id = store_id)
  );

drop policy if exists "store_members_update_owner" on public.store_members;
create policy "store_members_update_owner"
  on public.store_members for update
  to authenticated
  using ((select public.is_store_owner(store_id)))
  with check ((select public.is_store_owner(store_id)));
-- ---------- categories ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint categories_name_not_blank check (char_length(trim(name)) > 0),
  constraint categories_store_name_unique unique (store_id, name)
);

create index if not exists categories_store_id_idx on public.categories (store_id);
drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at before update on public.categories
for each row execute function public.set_updated_at();

alter table public.categories enable row level security;

drop policy if exists "categories_select_member" on public.categories;
create policy "categories_select_member" on public.categories for select to authenticated
using ((select public.is_store_member(store_id)));

drop policy if exists "categories_insert_member" on public.categories;
create policy "categories_insert_member" on public.categories for insert to authenticated
with check ((select public.is_store_member(store_id)));

drop policy if exists "categories_update_member" on public.categories;
create policy "categories_update_member" on public.categories for update to authenticated
using ((select public.is_store_member(store_id)))
with check ((select public.is_store_member(store_id)));

drop policy if exists "categories_delete_member" on public.categories;
create policy "categories_delete_member" on public.categories for delete to authenticated
using ((select public.is_store_member(store_id)));

-- ---------- products ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  image_url text,
  purchase_price numeric(12,2) not null default 0,
  selling_price numeric(12,2) not null default 0,
  stock_quantity numeric(12,3) not null default 0,
  unit text not null default 'Piece',
  low_stock_threshold numeric(12,3) not null default 5,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint products_name_not_blank check (char_length(trim(name)) > 0),
  constraint products_purchase_price_nonnegative check (purchase_price >= 0),
  constraint products_selling_price_nonnegative check (selling_price >= 0),
  constraint products_stock_nonnegative check (stock_quantity >= 0),
  constraint products_low_stock_nonnegative check (low_stock_threshold >= 0),
  constraint products_unit_not_blank check (char_length(trim(unit)) > 0),
  constraint products_store_name_unique unique (store_id, name)
);

create index if not exists products_store_id_idx on public.products (store_id);
create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_store_active_idx on public.products (store_id, is_active);
create index if not exists products_store_name_idx on public.products (store_id, name);

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at before update on public.products
for each row execute function public.set_updated_at();

alter table public.products enable row level security;

drop policy if exists "products_select_member" on public.products;
create policy "products_select_member" on public.products for select to authenticated
using ((select public.is_store_member(store_id)));

drop policy if exists "products_insert_member" on public.products;
create policy "products_insert_member" on public.products for insert to authenticated
with check ((select public.is_store_member(store_id)));

drop policy if exists "products_update_member" on public.products;
create policy "products_update_member" on public.products for update to authenticated
using ((select public.is_store_member(store_id)))
with check ((select public.is_store_member(store_id)));

drop policy if exists "products_delete_member" on public.products;
create policy "products_delete_member" on public.products for delete to authenticated
using ((select public.is_store_member(store_id)));
-- ---------- sales ----------
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete restrict,
  created_by uuid not null references public.profiles(id) on delete restrict,
  transaction_number text not null,
  total_amount numeric(12,2) not null default 0,
  cash_received numeric(12,2) not null default 0,
  change_amount numeric(12,2) not null default 0,
  status text not null default 'Completed',
  void_reason text,
  voided_by uuid references public.profiles(id) on delete restrict,
  voided_at timestamptz,
  client_request_id uuid,
  created_at timestamptz not null default now(),
  constraint sales_status_check check (status in ('Completed', 'Voided')),
  constraint sales_total_nonnegative check (total_amount >= 0),
  constraint sales_cash_nonnegative check (cash_received >= 0),
  constraint sales_change_nonnegative check (change_amount >= 0),
  constraint sales_cash_covers_total check (cash_received >= total_amount or status = 'Voided'),
  constraint sales_store_txn_unique unique (store_id, transaction_number),
  constraint sales_store_client_request_unique unique (store_id, client_request_id)
);

create index if not exists sales_store_id_created_at_idx on public.sales (store_id, created_at desc);
create index if not exists sales_store_status_idx on public.sales (store_id, status);
create index if not exists sales_created_by_idx on public.sales (created_by);

alter table public.sales enable row level security;

drop policy if exists "sales_select_member" on public.sales;
create policy "sales_select_member" on public.sales for select to authenticated
using ((select public.is_store_member(store_id)));

drop policy if exists "sales_insert_member" on public.sales;
create policy "sales_insert_member" on public.sales for insert to authenticated
with check ((select public.is_store_member(store_id)) and created_by = (select auth.uid()));

drop policy if exists "sales_update_member" on public.sales;
create policy "sales_update_member" on public.sales for update to authenticated
using ((select public.is_store_member(store_id)))
with check ((select public.is_store_member(store_id)));

-- ---------- sale_items ----------
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid references public.products(id) on delete restrict,
  product_name text not null,
  quantity numeric(12,3) not null,
  unit_price numeric(12,2) not null,
  unit_cost numeric(12,2) not null default 0,
  subtotal numeric(12,2) not null,
  created_at timestamptz not null default now(),
  constraint sale_items_qty_positive check (quantity > 0),
  constraint sale_items_unit_price_nonnegative check (unit_price >= 0),
  constraint sale_items_unit_cost_nonnegative check (unit_cost >= 0),
  constraint sale_items_subtotal_nonnegative check (subtotal >= 0)
);

create index if not exists sale_items_sale_id_idx on public.sale_items (sale_id);
create index if not exists sale_items_product_id_idx on public.sale_items (product_id);

alter table public.sale_items enable row level security;

drop policy if exists "sale_items_select_member" on public.sale_items;
create policy "sale_items_select_member" on public.sale_items for select to authenticated
using (
  exists (
    select 1 from public.sales s
    where s.id = sale_id and (select public.is_store_member(s.store_id))
  )
);

drop policy if exists "sale_items_insert_member" on public.sale_items;
create policy "sale_items_insert_member" on public.sale_items for insert to authenticated
with check (
  exists (
    select 1 from public.sales s
    where s.id = sale_id and (select public.is_store_member(s.store_id))
  )
);
-- ---------- inventory logs ----------
create table if not exists public.inventory_logs (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  movement_type text not null,
  quantity_change numeric(12,3) not null,
  previous_quantity numeric(12,3) not null,
  resulting_quantity numeric(12,3) not null,
  reference_id uuid,
  notes text,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  constraint inventory_logs_type_check check (
    movement_type in ('Initial Stock', 'Restock', 'Sale', 'Manual Adjustment', 'Sale Void', 'Damaged Item')
  ),
  constraint inventory_logs_result_nonnegative check (resulting_quantity >= 0)
);

create index if not exists inventory_logs_store_created_idx on public.inventory_logs (store_id, created_at desc);
create index if not exists inventory_logs_product_created_idx on public.inventory_logs (product_id, created_at desc);
create index if not exists inventory_logs_store_type_idx on public.inventory_logs (store_id, movement_type);

alter table public.inventory_logs enable row level security;

drop policy if exists "inventory_logs_select_member" on public.inventory_logs;
create policy "inventory_logs_select_member" on public.inventory_logs for select to authenticated
using ((select public.is_store_member(store_id)));

drop policy if exists "inventory_logs_insert_member" on public.inventory_logs;
create policy "inventory_logs_insert_member" on public.inventory_logs for insert to authenticated
with check ((select public.is_store_member(store_id)) and created_by = (select auth.uid()));

-- ---------- daily closings ----------
create table if not exists public.daily_closings (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores(id) on delete cascade,
  business_date date not null,
  total_revenue numeric(12,2) not null default 0,
  estimated_gross_profit numeric(12,2) not null default 0,
  total_transactions integer not null default 0,
  total_items_sold numeric(12,3) not null default 0,
  closed_by uuid not null references public.profiles(id) on delete restrict,
  closed_at timestamptz not null default now(),
  notes text,
  constraint daily_closings_unique unique (store_id, business_date),
  constraint daily_closings_totals_nonnegative check (
    total_revenue >= 0 and total_transactions >= 0 and total_items_sold >= 0
  )
);

create index if not exists daily_closings_store_date_idx on public.daily_closings (store_id, business_date desc);

alter table public.daily_closings enable row level security;

drop policy if exists "daily_closings_select_member" on public.daily_closings;
create policy "daily_closings_select_member" on public.daily_closings for select to authenticated
using ((select public.is_store_member(store_id)));

drop policy if exists "daily_closings_insert_member" on public.daily_closings;
create policy "daily_closings_insert_member" on public.daily_closings for insert to authenticated
with check ((select public.is_store_member(store_id)) and closed_by = (select auth.uid()));
-- ---------- onboarding / store creation ----------
create or replace function public.create_store_for_current_user(p_name text, p_address text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_store_id uuid;
  v_name text;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  v_name := trim(coalesce(p_name, ''));
  if v_name = '' then
    raise exception 'Store name is required';
  end if;

  -- Idempotency: if user already owns/member of a store, return first store.
  select sm.store_id into v_store_id
  from public.store_members sm
  where sm.user_id = v_uid
  order by sm.created_at asc
  limit 1;

  if v_store_id is not null then
    return v_store_id;
  end if;

  insert into public.stores (name, address)
  values (v_name, nullif(trim(coalesce(p_address, '')), ''))
  returning id into v_store_id;

  insert into public.store_members (store_id, user_id, role)
  values (v_store_id, v_uid, 'owner')
  on conflict (store_id, user_id) do nothing;

  return v_store_id;
end;
$$;

revoke all on function public.create_store_for_current_user(text, text) from public;
grant execute on function public.create_store_for_current_user(text, text) to authenticated;

-- Get current user's store (first membership). Returns null if none.
create or replace function public.get_my_store_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select sm.store_id
  from public.store_members sm
  where sm.user_id = auth.uid()
  order by sm.created_at asc
  limit 1;
$$;

revoke all on function public.get_my_store_id() from public;
grant execute on function public.get_my_store_id() to authenticated;
-- ---------- atomic sale creation ----------
-- p_items: [{product_id, quantity, unit_price}]
create or replace function public.create_sale_transaction(
  p_store_id uuid,
  p_cash_received numeric,
  p_client_request_id uuid default null,
  p_items jsonb default '[]'::jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_sale_id uuid;
  v_txn_no text;
  v_total numeric(12,2) := 0;
  v_change numeric(12,2) := 0;
  v_item jsonb;
  v_product record;
  v_qty numeric(12,3);
  v_price numeric(12,2);
  v_subtotal numeric(12,2);
  v_now_manila timestamp;
  v_date_key text;
  v_seq integer;
  v_existing_id uuid;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  if not exists (
    select 1 from public.store_members sm
    where sm.store_id = p_store_id and sm.user_id = v_uid
  ) then
    raise exception 'Not authorized for this store';
  end if;

  if p_client_request_id is not null then
    select s.id into v_existing_id
    from public.sales s
    where s.store_id = p_store_id and s.client_request_id = p_client_request_id
    limit 1;
    if v_existing_id is not null then
      return jsonb_build_object('sale_id', v_existing_id, 'duplicate', true);
    end if;
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Sale must contain at least one item';
  end if;

  if p_cash_received is null or p_cash_received < 0 then
    raise exception 'Cash received must be a valid non-negative amount';
  end if;

  -- lock products in deterministic order
  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    perform 1 from public.products p
    where p.id = (v_item->>'product_id')::uuid
      and p.store_id = p_store_id
    for update;
  end loop;

  -- compute total and validate
  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    v_qty := coalesce((v_item->>'quantity')::numeric, 0);
    v_price := coalesce((v_item->>'unit_price')::numeric, -1);
    if v_qty <= 0 then
      raise exception 'Quantity must be greater than zero';
    end if;
    if v_price < 0 then
      raise exception 'Selling price cannot be negative';
    end if;

    select p.* into v_product
    from public.products p
    where p.id = (v_item->>'product_id')::uuid
      and p.store_id = p_store_id;

    if not found then
      raise exception 'Product not found in this store';
    end if;
    if v_product.is_active is not true then
      raise exception 'Product "%" is not available for sale', v_product.name;
    end if;
    if v_product.stock_quantity < v_qty then
      raise exception 'Not enough stock for "%". Available: %', v_product.name, v_product.stock_quantity;
    end if;

    v_subtotal := round((v_qty * v_price)::numeric, 2);
    v_total := v_total + v_subtotal;
  end loop;

  if p_cash_received < v_total then
    raise exception 'Cash received is not enough for the total amount';
  end if;

  v_change := round((p_cash_received - v_total)::numeric, 2);
  v_now_manila := timezone('Asia/Manila', now());
  v_date_key := to_char(v_now_manila, 'YYYYMMDD');

  select count(*) + 1 into v_seq
  from public.sales s
  where s.store_id = p_store_id
    and timezone('Asia/Manila', s.created_at)::date = v_now_manila::date;

  v_txn_no := 'SSB-' || v_date_key || '-' || lpad(v_seq::text, 4, '0');

  insert into public.sales (
    store_id, created_by, transaction_number, total_amount, cash_received, change_amount, status, client_request_id
  ) values (
    p_store_id, v_uid, v_txn_no, v_total, p_cash_received, v_change, 'Completed', p_client_request_id
  ) returning id into v_sale_id;

  -- insert items, deduct stock, log inventory
  for v_item in
    select value from jsonb_array_elements(p_items)
  loop
    v_qty := (v_item->>'quantity')::numeric;
    v_price := (v_item->>'unit_price')::numeric;
    v_subtotal := round((v_qty * v_price)::numeric, 2);

    select p.* into v_product
    from public.products p
    where p.id = (v_item->>'product_id')::uuid
      and p.store_id = p_store_id
    for update;

    insert into public.sale_items (
      sale_id, product_id, product_name, quantity, unit_price, unit_cost, subtotal
    ) values (
      v_sale_id, v_product.id, v_product.name, v_qty, v_price, v_product.purchase_price, v_subtotal
    );

    update public.products
    set stock_quantity = v_product.stock_quantity - v_qty,
        updated_at = now()
    where id = v_product.id;

    insert into public.inventory_logs (
      store_id, product_id, movement_type, quantity_change, previous_quantity, resulting_quantity,
      reference_id, notes, created_by
    ) values (
      p_store_id, v_product.id, 'Sale', (v_qty * -1), v_product.stock_quantity, (v_product.stock_quantity - v_qty),
      v_sale_id, 'Sale ' || v_txn_no, v_uid
    );
  end loop;

  return jsonb_build_object(
    'sale_id', v_sale_id,
    'transaction_number', v_txn_no,
    'total_amount', v_total,
    'cash_received', p_cash_received,
    'change_amount', v_change,
    'duplicate', false
  );
end;
$$;

revoke all on function public.create_sale_transaction(uuid, numeric, uuid, jsonb) from public;
grant execute on function public.create_sale_transaction(uuid, numeric, uuid, jsonb) to authenticated;
-- ---------- atomic void sale ----------
create or replace function public.void_sale_transaction(
  p_sale_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_sale record;
  v_item record;
  v_product record;
  v_reason text;
begin
  v_uid := auth.uid();
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  v_reason := trim(coalesce(p_reason, ''));
  if v_reason = '' then
    raise exception 'Void reason is required';
  end if;

  select * into v_sale
  from public.sales s
  where s.id = p_sale_id
  for update;

  if not found then
    raise exception 'Transaction not found';
  end if;

  if not exists (
    select 1 from public.store_members sm
    where sm.store_id = v_sale.store_id and sm.user_id = v_uid
  ) then
    raise exception 'Not authorized for this store';
  end if;

  if v_sale.status = 'Voided' then
    raise exception 'This transaction has already been voided';
  end if;

  for v_item in
    select si.* from public.sale_items si where si.sale_id = v_sale.id
    order by si.id
  loop
    select p.* into v_product
    from public.products p
    where p.id = v_item.product_id
    for update;

    if not found then
      raise exception 'Product for sale item no longer exists';
    end if;

    update public.products
    set stock_quantity = v_product.stock_quantity + v_item.quantity,
        updated_at = now()
    where id = v_product.id;

    insert into public.inventory_logs (
      store_id, product_id, movement_type, quantity_change, previous_quantity, resulting_quantity,
      reference_id, notes, created_by
    ) values (
      v_sale.store_id, v_product.id, 'Sale Void', v_item.quantity, v_product.stock_quantity, (v_product.stock_quantity + v_item.quantity),
      v_sale.id, 'Voided sale ' || v_sale.transaction_number || ': ' || v_reason, v_uid
    );
  end loop;

  update public.sales
  set status = 'Voided',
      void_reason = v_reason,
      voided_by = v_uid,
      voided_at = now()
  where id = v_sale.id;

  return jsonb_build_object('sale_id', v_sale.id, 'status', 'Voided');
end;
$$;

revoke all on function public.void_sale_transaction(uuid, text) from public;
grant execute on function public.void_sale_transaction(uuid, text) to authenticated;
-- ---------- inventory adjustment (atomic) ----------
create or replace function public.apply_inventory_movement(
  p_store_id uuid,
  p_product_id uuid,
  p_movement_type text,
  p_quantity numeric,
  p_notes text default null,
  p_reference_id uuid default null,
  p_set_purchase_price numeric default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid;
  v_product record;
  v_prev numeric(12,3);
  v_new numeric(12,3);
  v_change numeric(12,3);
  v_reason text;
begin
  v_uid := auth.uid();
  if v_uid is null then raise exception 'Not authenticated'; end if;
  if not exists (select 1 from public.store_members sm where sm.store_id = p_store_id and sm.user_id = v_uid) then
    raise exception 'Not authorized for this store';
  end if;
  if p_quantity is null or p_quantity = 0 then
    raise exception 'Quantity must not be zero';
  end if;
  if p_movement_type not in ('Initial Stock','Restock','Manual Adjustment','Damaged Item') then
    raise exception 'Invalid movement type';
  end if;
  v_reason := nullif(trim(coalesce(p_notes,'')), '');
  if p_movement_type in ('Manual Adjustment','Damaged Item') and v_reason is null then
    raise exception 'A reason is required for manual adjustments';
  end if;

  select * into v_product
  from public.products p
  where p.id = p_product_id and p.store_id = p_store_id
  for update;

  if not found then raise exception 'Product not found in this store'; end if;

  v_prev := v_product.stock_quantity;
  if p_movement_type in ('Initial Stock','Restock') then
    if p_quantity < 0 then raise exception 'Quantity must be greater than zero'; end if;
    v_change := p_quantity;
    v_new := v_prev + p_quantity;
  elsif p_movement_type = 'Damaged Item' then
    if p_quantity < 0 then raise exception 'Quantity must be greater than zero'; end if;
    v_change := p_quantity * -1;
    v_new := v_prev - p_quantity;
  else
    -- Manual Adjustment: positive adds stock, negative removes stock.
    v_change := p_quantity;
    v_new := v_prev + p_quantity;
  end if;

  if v_new < 0 then
    raise exception 'Stock cannot become negative';
  end if;

  update public.products
  set stock_quantity = v_new,
      purchase_price = coalesce(p_set_purchase_price, purchase_price),
      updated_at = now()
  where id = v_product.id;

  insert into public.inventory_logs (
    store_id, product_id, movement_type, quantity_change, previous_quantity, resulting_quantity,
    reference_id, notes, created_by
  ) values (
    p_store_id, p_product_id, p_movement_type, v_change, v_prev, v_new, p_reference_id, v_reason, v_uid
  );

  return jsonb_build_object('product_id', p_product_id, 'previous_quantity', v_prev, 'resulting_quantity', v_new);
end;
$$;

revoke all on function public.apply_inventory_movement(uuid, uuid, text, numeric, text, uuid, numeric) from public;
grant execute on function public.apply_inventory_movement(uuid, uuid, text, numeric, text, uuid, numeric) to authenticated;


-- Reload PostgREST schema cache after creating tables/policies/RPCs.
notify pgrst, 'reload schema';
