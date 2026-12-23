-- Run once in a NEW Supabase project. Never put service-role keys in GitHub.
begin;
create schema if not exists mahfino_private;
revoke all on schema mahfino_private from public;
grant usage on schema mahfino_private to authenticated;
create table public.store_admins (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.products (
  id text primary key, name text not null, category text not null, description text not null,
  price integer not null check(price>0), original_price integer not null check(original_price>=price),
  images text[] not null check(cardinality(images)>0), sizes jsonb not null check(jsonb_typeof(sizes)='object'),
  active boolean not null default false, created_at timestamptz not null default now()
);
create table public.orders (
  id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  customer jsonb not null, items jsonb not null, subtotal integer not null,
  shipping integer not null, total integer not null, status text not null default 'pending'
  check(status in ('pending','confirmed','shipped','delivered','cancelled'))
);
alter table public.store_admins enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
revoke all on public.store_admins, public.products, public.orders from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.orders to authenticated;
grant update(status) on public.orders to authenticated;
create function mahfino_private.is_store_admin() returns boolean language sql security definer stable set search_path='' as $$
 select exists(select 1 from public.store_admins where user_id=auth.uid());
$$;
revoke all on function mahfino_private.is_store_admin() from public, anon, authenticated;
grant execute on function mahfino_private.is_store_admin() to authenticated;
create function public.is_store_admin() returns boolean language sql security invoker stable set search_path='' as $$
 select mahfino_private.is_store_admin();
$$;
revoke all on function public.is_store_admin() from public, anon, authenticated;
grant execute on function public.is_store_admin() to authenticated;
grant select,update on public.products to service_role;
grant select,insert on public.orders to service_role;
create index orders_created_at_idx on public.orders(created_at desc);
create policy "public active catalog" on public.products for select to anon using(active);
create policy "signed in active catalog" on public.products for select to authenticated using(active or public.is_store_admin());
create policy "admin insert catalog" on public.products for insert to authenticated with check(public.is_store_admin());
create policy "admin update catalog" on public.products for update to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create policy "admin delete catalog" on public.products for delete to authenticated using(public.is_store_admin());
create policy "admin see orders" on public.orders for select to authenticated using(public.is_store_admin());
create policy "admin update order status" on public.orders for update to authenticated using(public.is_store_admin()) with check(public.is_store_admin());
create function public.place_order(customer jsonb, requested jsonb) returns uuid language plpgsql security invoker set search_path='' as $$
declare x record; p public.products%rowtype; stock integer; total_price integer:=0; shipping_fee integer; details jsonb:='[]'::jsonb; result_id uuid; 
begin
 if jsonb_typeof(customer) is distinct from 'object' or jsonb_typeof(requested) is distinct from 'array' then raise exception 'Invalid order'; end if;
 if jsonb_array_length(requested)<1 or jsonb_array_length(requested)>30 then raise exception 'Invalid item count'; end if;
 if length(trim(coalesce(customer->>'name',''))) not between 1 and 100 or length(trim(coalesce(customer->>'phone',''))) not between 10 and 20 or length(trim(coalesce(customer->>'city',''))) not between 1 and 80 or length(trim(coalesce(customer->>'address',''))) not between 1 and 500 then raise exception 'Invalid delivery details'; end if;
 if (customer->>'phone') !~ '^[+0-9 ()-]{10,20}$' then raise exception 'Invalid phone'; end if;
 if exists(select 1 from jsonb_array_elements(requested) e where jsonb_typeof(e->'qty') is distinct from 'number' or coalesce(e->>'qty','') !~ '^[1-9][0-9]?$' or length(coalesce(e->>'id','')) not between 1 and 100 or length(coalesce(e->>'size','')) not between 1 and 40) then raise exception 'Invalid line'; end if;
 for x in select e->>'id' as id,e->>'size' as size,sum((e->>'qty')::int)::int as qty from jsonb_array_elements(requested) e group by 1,2 order by 1,2 loop
   if x.qty<1 or x.qty>10 then raise exception 'Invalid quantity'; end if;
   select * into p from public.products where id=x.id and active for update;
   if not found or not (p.sizes ? x.size) then raise exception 'Product or size unavailable'; end if;
   stock:=(p.sizes->>x.size)::integer;
   if stock is null or stock<x.qty then raise exception 'Insufficient stock'; end if;
   update public.products set sizes=jsonb_set(sizes,array[x.size],to_jsonb(stock-x.qty)) where id=p.id;
   total_price:=total_price+p.price*x.qty;
   details:=details||jsonb_build_array(jsonb_build_object('id',p.id,'name',p.name,'size',x.size,'qty',x.qty,'unit_price',p.price));
 end loop;
 shipping_fee:=case when total_price>=4000 then 0 else 250 end;
 insert into public.orders(customer,items,subtotal,shipping,total) values(jsonb_build_object('name',customer->>'name','phone',customer->>'phone','city',customer->>'city','address',customer->>'address'),details,total_price,shipping_fee,total_price+shipping_fee) returning id into result_id;
 return result_id;
end;$$;
revoke all on function public.place_order(jsonb,jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb,jsonb) to service_role;
insert into public.products(id,name,category,description,price,original_price,images,sizes,active) values
('MHF-V001','Emerald Floral Hand-Embroidered Velvet 2-Piece Set','Festive set','A deep emerald micro-velvet frock with floral hand-beaded embroidery, puff sleeves, ruffled collar and matching trousers.',2500,5000,array['images/studio-flatlay.jpg','images/insta-editorial.jpg','images/boutique-hanger.jpg','images/detail-closeup.jpg'],'{"1–2 Y":0,"3–4 Y":0,"5–6 Y":0,"7–8 Y":0,"9–10 Y":0}',false);
commit;
-- After creating admin in Authentication > Users, run separately:
-- insert into public.store_admins(user_id) values ('ADMIN-USER-UUID');
-- Set stock using admin and activate the product. The public storefront uses
-- WhatsApp unless the verification gateway is configured.
