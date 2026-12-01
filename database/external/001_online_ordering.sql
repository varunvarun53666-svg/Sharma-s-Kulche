-- Sharma's Kulche online ordering — Stage 1 setup for the owner's external Supabase project.
-- Paste this whole file into Supabase SQL Editor and run it once. Safe to re-run.
-- Money is stored as integer paise. Prices, menu and branch details are DRAFTS editable later.

create extension if not exists pgcrypto;

create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  phone text not null,
  online_ordering_enabled boolean not null default false,
  accepting_orders boolean not null default true,
  opens_at time not null,
  closes_at time not null,
  telegram_chat_id text,
  notification_email text,
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  description text not null default '',
  price_paise integer not null check (price_paise > 0),
  veg boolean not null default true,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (category_id, name)
);

create table if not exists public.branch_item_availability (
  branch_id uuid not null references public.branches(id) on delete cascade,
  item_id uuid not null references public.menu_items(id) on delete cascade,
  available boolean not null default true,
  primary key (branch_id, item_id)
);

create table if not exists public.delivery_settings (
  id boolean primary key default true check (id),
  radius_km numeric(6,2) not null default 10,
  free_delivery_min_order_paise integer not null default 30000,
  fee_below_min_paise integer not null default 4000,
  beyond_base_fee_paise integer not null default 10000,
  beyond_per_extra_km_paise integer not null default 1000,
  beyond_subsidy_paise integer not null default 5000,
  max_delivery_km numeric(6,2) not null default 15,
  estimated_delivery_minutes_text text not null default '40-50 min',
  auto_book_rider boolean not null default false,
  updated_at timestamptz not null default now()
);

create sequence if not exists public.order_number_seq;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique default ('SK-' || lpad(nextval('public.order_number_seq')::text, 6, '0')),
  public_token uuid not null unique default gen_random_uuid(),
  branch_id uuid not null references public.branches(id),
  status text not null default 'pending_payment' check (status in ('pending_payment','expired','placed','accepted','preparing','ready','out_for_delivery','delivered','cancelled','refunded')),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address_text text not null,
  landmark text,
  lat double precision not null,
  lng double precision not null,
  distance_km numeric(6,2) not null,
  items_total_paise integer not null check (items_total_paise >= 0),
  delivery_fee_paise integer not null check (delivery_fee_paise >= 0),
  grand_total_paise integer not null check (grand_total_paise = items_total_paise + delivery_fee_paise),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded','partially_refunded')),
  notes text,
  prep_minutes integer,
  cancel_reason text,
  customer_user_id uuid,
  borzo_order_id text,
  rider_name text,
  rider_phone text,
  tracking_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists orders_branch_created_idx on public.orders (branch_id, created_at desc);
create index if not exists orders_phone_idx on public.orders (customer_phone);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  item_id uuid references public.menu_items(id) on delete set null,
  name_snapshot text not null,
  price_paise_snapshot integer not null check (price_paise_snapshot >= 0),
  qty integer not null check (qty between 1 and 50)
);
create index if not exists order_items_order_idx on public.order_items (order_id);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  amount_paise integer not null check (amount_paise > 0),
  status text not null default 'created',
  refund_id text,
  refunded_paise integer not null default 0,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  actor text not null default 'system',
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_idx on public.order_events (order_id, created_at);

create table if not exists public.staff (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','manager')),
  branch_id uuid references public.branches(id) on delete set null,
  created_at timestamptz not null default now(),
  check (role = 'owner' or branch_id is not null)
);

create table if not exists public.site_settings (
  id boolean primary key default true check (id),
  owner_email text not null default 'varunvarun53666@gmail.com',
  fssai_number text not null default '[FSSAI_NUMBER]',
  gstin text not null default '[GSTIN]',
  legal_business_name text not null default '[LEGAL_BUSINESS_NAME]',
  updated_at timestamptz not null default now()
);

create table if not exists public.order_rate_limits (
  key_hash text primary key,
  attempt_count integer not null default 0,
  window_started_at timestamptz not null default now()
);

-- Public-safe branch view: hides Telegram chat ids and alert emails.
create or replace view public.public_branches as
  select id, slug, name, address, lat, lng, phone, online_ordering_enabled, accepting_orders, opens_at, closes_at
  from public.branches;

-- Role helpers (security definer avoids recursive RLS checks).
create or replace function public.is_owner(_uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = _uid and role = 'owner')
$$;
create or replace function public.can_access_branch(_uid uuid, _branch uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff where user_id = _uid and (role = 'owner' or branch_id = _branch))
$$;
create or replace function public.consume_order_rate_limit(p_key_hash text, p_limit integer, p_window_seconds integer)
returns boolean language plpgsql security definer set search_path = public as $$
declare allowed boolean;
begin
  insert into public.order_rate_limits as r (key_hash, attempt_count, window_started_at)
  values (p_key_hash, 1, now())
  on conflict (key_hash) do update set
    attempt_count = case when r.window_started_at < now() - make_interval(secs => p_window_seconds) then 1 else r.attempt_count + 1 end,
    window_started_at = case when r.window_started_at < now() - make_interval(secs => p_window_seconds) then now() else r.window_started_at end
  returning attempt_count <= p_limit into allowed;
  return allowed;
end $$;
revoke all on function public.consume_order_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_order_rate_limit(text, integer, integer) to service_role;
grant execute on function public.is_owner(uuid), public.can_access_branch(uuid, uuid) to authenticated, service_role;

-- Grants (Data API needs explicit grants; RLS then narrows rows).
grant usage on schema public to anon, authenticated, service_role;
grant select on public.categories, public.menu_items, public.branch_item_availability, public.public_branches, public.delivery_settings to anon, authenticated;
grant select on public.site_settings to anon, authenticated;
grant select, update on public.branches to authenticated;
grant select, insert, update, delete on public.categories, public.menu_items, public.branch_item_availability to authenticated;
grant select, update on public.delivery_settings, public.site_settings to authenticated;
grant select, update on public.orders, public.payments to authenticated;
grant select, insert on public.order_items, public.order_events to authenticated;
grant select on public.staff to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on sequence public.order_number_seq to service_role;

alter table public.branches enable row level security;
alter table public.categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.branch_item_availability enable row level security;
alter table public.delivery_settings enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.order_events enable row level security;
alter table public.staff enable row level security;
alter table public.site_settings enable row level security;
alter table public.order_rate_limits enable row level security;

do $$ declare p record; begin
  for p in select policyname, tablename from pg_policies where schemaname = 'public' and policyname like 'sk_%' loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

-- Public menu and branch information.
create policy sk_public_branches_read on public.branches for select to anon, authenticated using (true);
create policy sk_public_categories_read on public.categories for select to anon, authenticated using (is_active or public.is_owner(auth.uid()));
create policy sk_public_items_read on public.menu_items for select to anon, authenticated using (is_active or public.is_owner(auth.uid()));
create policy sk_public_availability_read on public.branch_item_availability for select to anon, authenticated using (true);
create policy sk_public_delivery_read on public.delivery_settings for select to anon, authenticated using (true);
create policy sk_public_site_read on public.site_settings for select to anon, authenticated using (true);
-- Raw branch rows contain alert destinations, so anon reads only public_branches columns.
revoke select on public.branches from anon;

-- Owner management.
create policy sk_owner_branches_update on public.branches for update to authenticated using (public.can_access_branch(auth.uid(), id)) with check (public.can_access_branch(auth.uid(), id));
create policy sk_owner_categories_write on public.categories for all to authenticated using (public.is_owner(auth.uid())) with check (public.is_owner(auth.uid()));
create policy sk_owner_items_write on public.menu_items for all to authenticated using (public.is_owner(auth.uid())) with check (public.is_owner(auth.uid()));
create policy sk_staff_availability_write on public.branch_item_availability for all to authenticated using (public.can_access_branch(auth.uid(), branch_id)) with check (public.can_access_branch(auth.uid(), branch_id));
create policy sk_owner_delivery_update on public.delivery_settings for update to authenticated using (public.is_owner(auth.uid())) with check (public.is_owner(auth.uid()));
create policy sk_owner_site_update on public.site_settings for update to authenticated using (public.is_owner(auth.uid())) with check (public.is_owner(auth.uid()));

-- Staff order access: owners all branches; managers only their branch. Public has no policies here.
create policy sk_staff_orders_read on public.orders for select to authenticated using (public.can_access_branch(auth.uid(), branch_id));
create policy sk_staff_orders_update on public.orders for update to authenticated using (public.can_access_branch(auth.uid(), branch_id)) with check (public.can_access_branch(auth.uid(), branch_id));
create policy sk_staff_items_read on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_branch(auth.uid(), o.branch_id)));
create policy sk_staff_events_read on public.order_events for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_branch(auth.uid(), o.branch_id)));
create policy sk_staff_events_insert on public.order_events for insert to authenticated with check (exists (select 1 from public.orders o where o.id = order_id and public.can_access_branch(auth.uid(), o.branch_id)));
create policy sk_staff_payments_read on public.payments for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and public.can_access_branch(auth.uid(), o.branch_id)));
create policy sk_staff_self_read on public.staff for select to authenticated using (user_id = auth.uid() or public.is_owner(auth.uid()));

-- Draft seed data.
insert into public.delivery_settings (id) values (true) on conflict (id) do nothing;
insert into public.site_settings (id) values (true) on conflict (id) do nothing;

insert into public.branches (slug, name, address, lat, lng, phone, online_ordering_enabled, opens_at, closes_at) values
  ('kammanahalli', 'Kammanahalli', '[ADDRESS] Main Road, Kammanahalli, Bengaluru, Karnataka 560084', 13.0159, 77.6379, '+919110478212', true, '11:00', '23:00'),
  ('vv-puram', 'VV Puram', '[ADDRESS] VV Puram Food Street, Basavanagudi, Bengaluru, Karnataka 560004', 12.9496, 77.5735, '+919110478212', false, '16:00', '23:30'),
  ('bharathiya-city', 'Bharathiya City', '[ADDRESS] Bhartiya City Mall, Thanisandra Main Road, Bengaluru, Karnataka 560064', 13.0817, 77.6406, '+919110478212', true, '11:00', '22:30')
on conflict (slug) do nothing;

insert into public.categories (name, sort_order) values
  ('Chaat & Snacks', 10),
  ('Matar Kulcha', 20),
  ('Kulcha Combos', 30),
  ('Single Kulcha & Extras', 40),
  ('Beverages', 50),
  ('Vada Pav & Parathas', 60),
  ('Meals & Breakfast', 70)
on conflict (name) do nothing;

insert into public.menu_items (category_id, name, price_paise, sort_order)
select c.id, v.name, v.price_paise, v.sort_order from (values
  ('Chaat & Snacks', 'Aloo Tikki Chaat + Jal Jeera', 22800, 10),
  ('Chaat & Snacks', 'Jal Jeera + Dahi Aloo Tikki Chaat', 22800, 20),
  ('Chaat & Snacks', 'Dahi Aloo Tikki Chaat', 15900, 30),
  ('Chaat & Snacks', 'Aloo Tikki Chaat', 15900, 40),
  ('Chaat & Snacks', 'Banarsi Tamatar Chaat', 15900, 50),
  ('Chaat & Snacks', 'Dahi Papdi Chaat', 15900, 60),
  ('Chaat & Snacks', 'Chaat Platter', 30000, 70),
  ('Chaat & Snacks', 'Dahi Bhalle Chaat', 15900, 80),
  ('Chaat & Snacks', 'Papdi Chaat', 15900, 90),
  ('Chaat & Snacks', 'Sev Puri', 15900, 100),
  ('Chaat & Snacks', 'Only Aloo Tikki', 8900, 110),
  ('Chaat & Snacks', 'Masala Puri', 12900, 120),
  ('Chaat & Snacks', 'Dahi Puri [6 Pieces]', 12000, 130),
  ('Matar Kulcha', 'Matar Kulcha', 21900, 10),
  ('Matar Kulcha', 'Special Paneer & Cheese Matar Kulche', 29000, 20),
  ('Matar Kulcha', 'Paneer Matar Kulcha', 26000, 30),
  ('Matar Kulcha', 'Cheese Matar Kulcha', 28000, 40),
  ('Matar Kulcha', 'Wheat Matar Kulche', 22900, 50),
  ('Matar Kulcha', 'Paneer Wheat Matar Kulche', 28000, 60),
  ('Matar Kulcha', 'Cheese Wheat Matar Kulche', 30000, 70),
  ('Matar Kulcha', 'Special Wheat Paneer Cheese Matar Kulcha', 31000, 80),
  ('Matar Kulcha', 'Matar Kulche With Aloo Tikki', 34900, 90),
  ('Kulcha Combos', '1pc Cheese Wheat Kulcha + Aloo Tikki + Lassi', 36900, 10),
  ('Kulcha Combos', '1pc Cheese Kulcha + Aloo Tikki + Lassi', 36900, 20),
  ('Kulcha Combos', '1pc Paneer Wheat Kulcha + Aloo Tikki + Lassi', 35900, 30),
  ('Kulcha Combos', '1pc Paneer Kulcha + Aloo Tikki + Lassi', 35900, 40),
  ('Kulcha Combos', '1pc Wheat Matar Kulcha + Aloo Tikki + Lassi', 34900, 50),
  ('Kulcha Combos', '1pc Matar Kulcha + 1pc Aloo Tikki + Lassi', 34900, 60),
  ('Kulcha Combos', 'Extra Chhole + 1 Special Wheat Cheese Paneer Kulcha', 17800, 70),
  ('Kulcha Combos', 'Extra Chhole + 1 Paneer Wheat Kulcha', 16800, 80),
  ('Single Kulcha & Extras', '1 Special Wheat Cheese Paneer Kulcha', 9900, 10),
  ('Single Kulcha & Extras', '1 Special Cheese Paneer Kulcha', 9900, 20),
  ('Single Kulcha & Extras', '1 Paneer Kulcha', 8900, 30),
  ('Single Kulcha & Extras', '1 Cheese Kulcha', 8900, 40),
  ('Single Kulcha & Extras', '1 Cheese Wheat Kulcha', 8900, 50),
  ('Single Kulcha & Extras', '1 Paneer Wheat Kulcha', 8900, 60),
  ('Single Kulcha & Extras', '1 Wheat Kulcha', 7900, 70),
  ('Single Kulcha & Extras', 'Extra Chhole', 7900, 80),
  ('Beverages', 'Dry Fruit Lassi', 17900, 10),
  ('Beverages', 'Lassi', 15900, 20),
  ('Beverages', 'Rooh Afza Lassi', 16900, 30),
  ('Beverages', 'Mango Mastani Lassi', 16900, 40),
  ('Beverages', 'Jal Jeera', 6900, 50),
  ('Beverages', 'Boondi Butter Milk', 6900, 60),
  ('Beverages', 'Water Bottle', 2500, 70),
  ('Vada Pav & Parathas', 'Cheese Vada Pav', 11900, 10),
  ('Vada Pav & Parathas', 'Plain Vada Pav', 8900, 20),
  ('Vada Pav & Parathas', 'Aloo Pyaz Paratha', 16000, 30),
  ('Vada Pav & Parathas', 'Paneer Cheese Palak Paratha', 18900, 40),
  ('Vada Pav & Parathas', 'Mix Veg Paratha', 18000, 50),
  ('Meals & Breakfast', 'Kadhi Chawal', 24900, 10),
  ('Meals & Breakfast', 'Rajma Chawal', 24900, 20),
  ('Meals & Breakfast', 'Bedmi Puri & Jalebi', 9900, 30),
  ('Meals & Breakfast', 'Bedmi Puri And Sabji', 17900, 40),
  ('Meals & Breakfast', 'Bedmi Puri Sabji', 18900, 50),
  ('Meals & Breakfast', 'Bedmi Puri', 9900, 60),
  ('Meals & Breakfast', 'Indori Poha', 9900, 70)
) as v(category, name, price_paise, sort_order)
join public.categories c on c.name = v.category
on conflict (category_id, name) do nothing;

insert into public.branch_item_availability (branch_id, item_id, available)
select b.id, m.id, true from public.branches b cross join public.menu_items m
on conflict (branch_id, item_id) do nothing;

-- To enable VV Puram online ordering later:
-- update public.branches set online_ordering_enabled = true where slug = 'vv-puram';
