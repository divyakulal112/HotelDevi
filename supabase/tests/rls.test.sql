begin;

create extension if not exists pgtap with schema extensions;
set local search_path = public, extensions;

select plan(5);

insert into auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at, created_at, updated_at
) values
  ('10000000-0000-4000-8000-000000000001', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'a@example.test', '', now(), now(), now()),
  ('20000000-0000-4000-8000-000000000002', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'b@example.test', '', now(), now(), now()),
  ('30000000-0000-4000-8000-000000000003', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'owner@example.test', '', now(), now(), now());

update public.profiles set role = 'owner'
where id = '30000000-0000-4000-8000-000000000003';

insert into public.orders (
  order_code, customer_id, customer_name, customer_phone, order_type, items,
  subtotal, total, payment_method, payment_status
) values
  ('SDH-TEST-A', '10000000-0000-4000-8000-000000000001', 'Customer A', '9876543210', 'pickup', '[]', 100, 120, 'cash', 'cash_on_pickup'),
  ('SDH-TEST-B', '20000000-0000-4000-8000-000000000002', 'Customer B', '9876543211', 'pickup', '[]', 200, 230, 'cash', 'cash_on_pickup');

insert into public.cart_items (customer_id, item_id, quantity) values
  ('10000000-0000-4000-8000-000000000001', 'item-1', 1),
  ('20000000-0000-4000-8000-000000000002', 'item-2', 2);

set local role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '10000000-0000-4000-8000-000000000001', true); end $$;
select is((select count(*)::integer from public.orders), 1, 'customer A sees only their order');
select is((select count(*)::integer from public.orders where order_code = 'SDH-TEST-B'), 0, 'customer A cannot fetch customer B order by ID');
select is((select count(*)::integer from public.cart_items), 1, 'customer A sees only their cart');

reset role;
set local role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '30000000-0000-4000-8000-000000000003', true); end $$;
select is((select count(*)::integer from public.orders), 2, 'owner can see all customer orders');

reset role;
set local role authenticated;
do $$ begin perform set_config('request.jwt.claim.sub', '20000000-0000-4000-8000-000000000002', true); end $$;
select is((select count(*)::integer from public.orders where customer_id = '10000000-0000-4000-8000-000000000001'), 0, 'customer B cannot fetch customer A order');

select * from finish();
rollback;
