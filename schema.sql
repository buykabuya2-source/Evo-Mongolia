-- EVO Furniture database schema. Run this in Supabase SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('admin','customer'))
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null check (category in ('Ор','Шкаф','Буйдан','Ширээ','Сандал')),
  price bigint not null check (price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  description text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone text not null,
  address text not null,
  total bigint not null default 0,
  status text not null default 'Шинэ',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price bigint not null check (unit_price >= 0)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create policy "Anyone can view active products" on public.products for select using (active = true or public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin()) with check (public.is_admin());
create policy "Admins view orders" on public.orders for select using (public.is_admin());
create policy "Admins update orders" on public.orders for update using (public.is_admin()) with check (public.is_admin());
create policy "Admins view order items" on public.order_items for select using (public.is_admin());
create policy "Admins manage profiles" on public.profiles for select using (id = auth.uid() or public.is_admin());

-- Public checkout. Validates stock and prices in the database, then decrements stock atomically.
create or replace function public.place_order(order_data jsonb)
returns uuid language plpgsql security definer set search_path = public
as $$
declare
  new_order_id uuid;
  line jsonb;
  p public.products%rowtype;
  qty integer;
  grand_total bigint := 0;
begin
  if coalesce(trim(order_data->>'customer_name'),'') = '' or
     coalesce(trim(order_data->>'phone'),'') = '' or
     coalesce(trim(order_data->>'address'),'') = '' then
    raise exception 'Нэр, утас, хаягаа бүрэн оруулна уу.';
  end if;

  for line in select * from jsonb_array_elements(order_data->'items') loop
    qty := (line->>'quantity')::integer;
    if qty < 1 then raise exception 'Тоо ширхэг буруу байна.'; end if;
    select * into p from public.products where id = (line->>'product_id')::uuid and active = true for update;
    if not found then raise exception 'Бараа олдсонгүй.'; end if;
    if p.stock < qty then raise exception '% барааны үлдэгдэл хүрэлцэхгүй.', p.name; end if;
    grand_total := grand_total + p.price * qty;
  end loop;

  if grand_total <= 0 then raise exception 'Сагс хоосон байна.'; end if;

  insert into public.orders(customer_name,phone,address,total)
  values(trim(order_data->>'customer_name'),trim(order_data->>'phone'),trim(order_data->>'address'),grand_total)
  returning id into new_order_id;

  for line in select * from jsonb_array_elements(order_data->'items') loop
    qty := (line->>'quantity')::integer;
    select * into p from public.products where id = (line->>'product_id')::uuid for update;
    update public.products set stock = stock - qty where id = p.id;
    insert into public.order_items(order_id,product_id,product_name,quantity,unit_price)
    values(new_order_id,p.id,p.name,qty,p.price);
  end loop;
  return new_order_id;
end; $$;

grant execute on function public.place_order(jsonb) to anon, authenticated;
