-- Orders placed on the storefront (Cash on Delivery).
-- RLS is enabled with no policies: only the server (secret key) can read or write.

create type public.order_status as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text not null unique,
  customer_name text not null check (char_length(customer_name) between 2 and 120),
  phone text not null check (phone ~ '^01[3-9][0-9]{8}$'),
  address text not null check (char_length(address) between 8 and 500),
  zone_id text not null,
  zone_name text not null,
  delivery_charge integer not null check (delivery_charge >= 0),
  subtotal integer not null check (subtotal >= 0),
  total integer not null check (total >= 0),
  note text check (char_length(note) <= 500),
  status public.order_status not null default 'pending',
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);
create index orders_phone_idx on public.orders (phone);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  variant_label text not null,
  unit_price integer not null check (unit_price >= 0),
  qty integer not null check (qty between 1 and 50),
  line_total integer not null check (line_total >= 0)
);

create index order_items_order_id_idx on public.order_items (order_id);

create function public.touch_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger orders_touch_updated_at
before update on public.orders
for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Insert an order and its items atomically; called only from the server.
create function public.place_order(p_order jsonb, p_items jsonb)
returns table (id uuid, order_no text)
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_no text;
begin
  insert into public.orders (
    order_no, customer_name, phone, address, zone_id, zone_name,
    delivery_charge, subtotal, total, note
  )
  values (
    p_order->>'order_no', p_order->>'customer_name', p_order->>'phone', p_order->>'address',
    p_order->>'zone_id', p_order->>'zone_name', (p_order->>'delivery_charge')::int,
    (p_order->>'subtotal')::int, (p_order->>'total')::int, nullif(p_order->>'note', '')
  )
  returning orders.id, orders.order_no into v_id, v_no;

  insert into public.order_items (order_id, product_slug, product_name, variant_label, unit_price, qty, line_total)
  select v_id, i->>'product_slug', i->>'product_name', i->>'variant_label',
         (i->>'unit_price')::int, (i->>'qty')::int, (i->>'line_total')::int
  from jsonb_array_elements(p_items) as i;

  return query select v_id, v_no;
end;
$$;

revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;
