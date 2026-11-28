-- Applied to Supabase project zobtzwpuciucgvyqvgvo on 2026-11-28.
-- Customer cart and wishlist ownership policies plus useful lookup indexes.
create index if not exists cart_user_id_idx on public.cart(user_id);
create index if not exists wishlist_user_id_idx on public.wishlist(user_id);
create index if not exists orders_user_created_idx on public.orders(user_id, created_at desc);
create index if not exists order_items_order_id_idx on public.order_items(order_id);
alter table public.cart enable row level security;
alter table public.wishlist enable row level security;
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.products enable row level security;
drop policy if exists cart_select on public.cart;
create policy cart_select on public.cart for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists cart_insert on public.cart;
create policy cart_insert on public.cart for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists cart_update on public.cart;
create policy cart_update on public.cart for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists cart_delete on public.cart;
create policy cart_delete on public.cart for delete to authenticated using ((select auth.uid()) = user_id);
drop policy if exists wishlist_select on public.wishlist;
create policy wishlist_select on public.wishlist for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists wishlist_insert on public.wishlist;
create policy wishlist_insert on public.wishlist for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists wishlist_update on public.wishlist;
create policy wishlist_update on public.wishlist for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
drop policy if exists wishlist_delete on public.wishlist;
create policy wishlist_delete on public.wishlist for delete to authenticated using ((select auth.uid()) = user_id);
revoke all on public.contact_messages from anon;
grant select on public.products, public.brands, public.categories to anon, authenticated;
grant select, insert, update, delete on public.cart, public.wishlist to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant usage, select on all sequences in schema public to authenticated;
-- Customers intentionally cannot directly update/delete orders or order_items.
-- Order placement is validated by the existing place_order RPC; admin status changes use admin RPCs.
