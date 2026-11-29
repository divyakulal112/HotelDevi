create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role text not null default 'customer' check (role in ('customer', 'owner')),
  created_at timestamptz not null default now()
);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', ''), 'customer')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
  after insert on auth.users
  for each row execute procedure public.create_profile_for_new_user();

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'owner'
  );
$$;

create table if not exists public.menu_items (
  id text primary key,
  name text not null,
  category text not null,
  price integer not null check (price > 0),
  description text not null default '',
  image text not null default '',
  is_veg boolean not null default true,
  is_available boolean not null default true
);

insert into public.menu_items (id, name, category, price, is_veg) values
  ('item-1', 'Ghee Podi Thatte Idli', 'Breakfast', 75, true),
  ('item-2', 'Crispy Masala Dosa', 'Breakfast', 95, true),
  ('item-3', 'Medu Vada Combo (2 pcs)', 'Breakfast', 65, true),
  ('item-4', 'Ghee Paper Roast Dosa', 'Breakfast', 120, true),
  ('item-5', 'Ven Pongal with Ghee & Cashews', 'Breakfast', 85, true),
  ('item-6', 'Sri Devi Grand South Indian Thali', 'Meals', 195, true),
  ('item-7', 'Chettinad Special Chicken Biryani', 'Meals', 245, false),
  ('item-8', 'Sambar Rice & Crispy Potato Roast', 'Meals', 130, true),
  ('item-9', 'Curd Rice with Pomegranate Tadka', 'Meals', 95, true),
  ('item-10', 'Chettinad Kuzhi Paniyaram (6 pcs)', 'Snacks', 80, true),
  ('item-11', 'Golden Mysore Bonda (4 pcs)', 'Snacks', 70, true),
  ('item-12', 'Crispy Gobi 65 (Cauliflower)', 'Snacks', 110, true),
  ('item-13', 'Kumbakonam Degree Filter Coffee', 'Beverages', 35, true),
  ('item-14', 'Spiced Neer Mor (Buttermilk)', 'Beverages', 35, true),
  ('item-15', 'Madurai Special Jigarthanda', 'Beverages', 75, true),
  ('item-16', 'Madurai Flaky Parotta with Salna (2 pcs)', 'Specials', 115, true),
  ('item-17', 'Elaneer Payasam (Tender Coconut Kheer)', 'Specials', 95, true),
  ('item-18', 'Melt-in-Mouth Ghee Mysore Pak', 'Specials', 85, true)
on conflict (id) do update set
  name = excluded.name, category = excluded.category, price = excluded.price,
  is_veg = excluded.is_veg;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique,
  customer_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  customer_phone text not null,
  order_type text not null check (order_type in ('delivery', 'pickup')),
  delivery_address text not null default '',
  delivery_landmark text not null default '',
  time_slot text not null default '',
  note text not null default '',
  items jsonb not null,
  subtotal integer not null check (subtotal > 0),
  delivery_fee integer not null default 0,
  taxes integer not null default 0,
  packaging_fee integer not null default 15,
  total integer not null check (total > 0),
  order_status text not null default 'placed'
    check (order_status in ('placed','accepted','cooking','out_for_delivery','ready_for_pickup','completed','cancelled')),
  payment_method text not null check (payment_method in ('razorpay','phonepe','cash')),
  payment_status text not null check (payment_status in ('pending','paid','failed','cash_on_delivery','cash_on_pickup')),
  payment_provider text,
  gateway_order_id text,
  gateway_payment_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_customer_created_idx
  on public.orders (customer_id, created_at desc);

create table if not exists public.cart_items (
  customer_id uuid not null references auth.users(id) on delete cascade,
  item_id text not null references public.menu_items(id) on delete cascade,
  quantity integer not null check (quantity between 1 and 99),
  updated_at timestamptz not null default now(),
  primary key (customer_id, item_id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  display_name text not null,
  rating integer not null check (rating between 1 and 5),
  dish text not null default '',
  comment text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_webhook_events (
  provider text not null,
  event_id text not null,
  received_at timestamptz not null default now(),
  primary key (provider, event_id)
);

alter table public.profiles enable row level security;
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;
alter table public.cart_items enable row level security;
alter table public.reviews enable row level security;
alter table public.payment_webhook_events enable row level security;

-- Profiles RLS policies:
-- 1. Read: user can view own profile, owner can view all
drop policy if exists "Profiles readable by owner or self" on public.profiles;
create policy "Profiles readable by owner or self" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or (select public.is_owner()));

-- 2. Insert: authenticated users can insert their own customer profile
drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()) and role = 'customer');

-- 3. Update: users can update display name, cannot elevate own role to owner unless already owner
drop policy if exists "Customers cannot change profile roles" on public.profiles;
create policy "Users can update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and (role = 'customer' or (select public.is_owner())));

-- Menu items RLS policies:
create policy "Menu is public" on public.menu_items for select to anon, authenticated using (true);
create policy "Only owners manage menu" on public.menu_items
  for all to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));

-- Orders RLS policies:
drop policy if exists "Customers and owners read permitted orders" on public.orders;
create policy "Customers and owners read permitted orders" on public.orders
  for select to authenticated using (customer_id = (select auth.uid()) or (select public.is_owner()));

drop policy if exists "Customers can insert their own orders" on public.orders;
create policy "Customers can insert their own orders" on public.orders
  for insert to authenticated
  with check (
    customer_id = (select auth.uid())
    and (
      (payment_method = 'cash' and payment_status in ('pending', 'cash_on_delivery', 'cash_on_pickup'))
      or (payment_method = 'razorpay' and payment_status = 'pending')
    )
  );

-- Cart items RLS policies:
create policy "Customers manage only their own cart" on public.cart_items
  for all to authenticated using (customer_id = (select auth.uid()))
  with check (customer_id = (select auth.uid()));

-- Reviews RLS policies:
create policy "Customers read only their own reviews" on public.reviews
  for select to authenticated using (customer_id = (select auth.uid()) or (select public.is_owner()));
create policy "Customers create their own reviews" on public.reviews
  for insert to authenticated with check (
    customer_id = (select auth.uid())
    and (order_id is null or exists (
      select 1 from public.orders o where o.id = order_id and o.customer_id = (select auth.uid())
    ))
  );
create policy "Customers update own reviews" on public.reviews
  for update to authenticated using (customer_id = (select auth.uid()))
  with check (customer_id = (select auth.uid()));

revoke update, delete on public.orders from anon, authenticated;
revoke all on public.payment_webhook_events from anon, authenticated;
grant select on public.menu_items to anon, authenticated;
grant insert, update, delete on public.menu_items to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert on public.orders to authenticated;
grant select, insert, update, delete on public.cart_items to authenticated;
grant select, insert, update on public.reviews to authenticated;
