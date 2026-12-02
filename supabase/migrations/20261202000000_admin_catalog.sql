-- Admin-managed catalog: categories, hero slides, product galleries, deal picks
-- and per-variant stock counts. RLS stays on with no policies (server-only access).

-- ---------------------------------------------------------------- categories
create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 60),
  name_bn text not null check (char_length(name_bn) between 2 and 60),
  name_en text not null default '' check (char_length(name_en) <= 60),
  blurb text not null default '' check (char_length(blurb) <= 200),
  image_url text,
  -- product slug whose bundled photo stands in when there is no image_url
  cover text,
  sort integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger categories_touch_updated_at
before update on public.categories
for each row execute function public.touch_updated_at();

alter table public.categories enable row level security;

insert into public.categories (slug, name_bn, name_en, blurb, cover, sort) values
  ('seeds', 'বীজ ও সিড', 'Seeds', 'ফাইবার ও ওমেগা-৩ এর প্রাকৃতিক উৎস', 'chia-seed', 10),
  ('superfood-powder', 'সুপারফুড পাউডার', 'Superfood Powder', 'প্রতিদিনের পুষ্টি, এক চামচে', 'beetroot-powder', 20),
  ('spice-powder', 'মসলা পাউডার', 'Spice Powder', 'ভেজালমুক্ত ঘরোয়া মসলা', 'chili-powder', 30),
  ('leafy-powder', 'শাক পাউডার', 'Leafy Green Powder', 'সবুজ শাকের গুণ, সারা বছর', 'spinach-powder', 40),
  ('nuts', 'বাদাম ও নাট', 'Nuts', 'বাছাই করা প্রিমিয়াম বাদাম', 'cashew-nut', 50),
  ('herbal-tea', 'হারবাল ও ফুলের চা', 'Herbal & Flower Tea', 'ক্যাফেইনমুক্ত প্রশান্তির চা', 'butterfly-pea-tea', 60),
  ('traditional-snacks', 'ঐতিহ্যবাহী নাস্তা', 'Traditional Snacks', 'গ্রামের স্বাদ, ঘরে বানানো', 'narkel-naru', 70),
  ('beauty', 'রূপচর্চা', 'Beauty', 'প্রাকৃতিক রূপচর্চার উপকরণ', 'mehedi-powder', 80),
  ('combo', 'কম্বো অফার', 'Combo Offers', 'একসাথে কিনলে বেশি সাশ্রয়', 'pumpkin-sunflower-combo', 90)
on conflict (slug) do nothing;

-- A category with products cannot be deleted; renaming the slug is not offered.
alter table public.products
  add constraint products_category_fkey foreign key (category) references public.categories (slug);

-- ---------------------------------------------------------------- hero slides
create table public.slides (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  title text not null check (char_length(title) between 2 and 120),
  text text not null default '' check (char_length(text) <= 200),
  cta_label text not null default '' check (char_length(cta_label) <= 40),
  cta_href text not null default '' check (char_length(cta_href) <= 200),
  sort integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger slides_touch_updated_at
before update on public.slides
for each row execute function public.touch_updated_at();

alter table public.slides enable row level security;

insert into public.slides (image_url, title, text, cta_label, cta_href, sort) values
  ('/images/site/hero-1.jpg', 'প্রকৃতির খাঁটি স্বাদ, আপনার দোরগোড়ায়', 'বাছাই করা সিড, বাদাম ও মসলা, ভেজাল ছাড়া', 'এখনই কিনুন', '/shop', 10),
  ('/images/site/hero-2.jpg', 'এক কাপ ফুলের চায়ে দিনের প্রশান্তি', 'অপরাজিতা, রোজেলা, গোলাপসহ ১৩ রকমের হারবাল চা', 'চা দেখুন', '/category/herbal-tea', 20),
  ('/images/site/section-bg.jpg', 'কম্বোতে কিনুন, বেশি সাশ্রয় করুন', 'জনপ্রিয় পণ্যগুলো একসাথে, কম দামে', 'কম্বো অফার দেখুন', '/category/combo', 30);

-- ---------------------------------------------------------------- products
-- gallery: extra photos shown after image_url. deal: picked for "আজকের অফার".
-- Stock lives inside each variant: { "label": "250g", "price": 400, "stock": 12 };
-- a variant without "stock" is not counted (always available).
alter table public.products
  add column gallery text[] not null default '{}' check (cardinality(gallery) <= 5),
  add column deal boolean not null default false;

-- ---------------------------------------------------------------- stock
-- Adds p_sign * qty of every item in an order back to (or takes it from) the
-- matching variant's stock. Variants without a stock count are left alone.
-- p_clamp keeps counts from going below zero instead of letting the caller see it.
create function public.adjust_stock(p_order uuid, p_sign integer, p_clamp boolean)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  it record;
  changed boolean := false;
begin
  for it in
    select product_slug, variant_label, sum(qty)::int as qty
    from public.order_items
    where order_id = p_order
    group by product_slug, variant_label
  loop
    update public.products p
    set variants = (
      select jsonb_agg(
        case
          when v->>'label' = it.variant_label and jsonb_typeof(v->'stock') = 'number' then
            jsonb_set(v, '{stock}', to_jsonb(
              case when p_clamp then greatest(0, (v->>'stock')::int + p_sign * it.qty)
                   else (v->>'stock')::int + p_sign * it.qty end))
          else v
        end
        order by ord)
      from jsonb_array_elements(p.variants) with ordinality as t(v, ord)
    )
    where p.slug = it.product_slug
      and exists (
        select 1 from jsonb_array_elements(p.variants) v
        where v->>'label' = it.variant_label and jsonb_typeof(v->'stock') = 'number'
      );
    if found then
      changed := true;
    end if;
  end loop;
  return changed;
end;
$$;

revoke execute on function public.adjust_stock(uuid, integer, boolean) from public, anon, authenticated;
grant execute on function public.adjust_stock(uuid, integer, boolean) to service_role;

-- place_order now also takes the items out of stock, atomically. If any counted
-- variant would go below zero the whole order is rolled back with
-- 'out_of_stock:<slug>:<label>'.
create or replace function public.place_order(p_order jsonb, p_items jsonb)
returns table (id uuid, order_no text)
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_no text;
  v_short record;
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

  perform public.adjust_stock(v_id, -1, false);

  select p.slug, v->>'label' as label into v_short
  from public.products p, jsonb_array_elements(p.variants) v
  where p.slug in (select product_slug from public.order_items where order_id = v_id)
    and jsonb_typeof(v->'stock') = 'number' and (v->>'stock')::int < 0
  limit 1;
  if found then
    raise exception 'out_of_stock:%:%', v_short.slug, v_short.label;
  end if;

  return query select v_id, v_no;
end;
$$;

revoke execute on function public.place_order(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(jsonb, jsonb) to service_role;

-- Status change from the admin panel. Cancelling puts the items back in stock;
-- reopening a cancelled order takes them out again (never below zero).
-- Returns true when any stock count changed.
create function public.set_order_status(p_id uuid, p_status public.order_status, p_note text)
returns boolean
language plpgsql
set search_path = ''
as $$
declare
  v_old public.order_status;
  v_changed boolean := false;
begin
  select status into v_old from public.orders where id = p_id for update;
  if not found then
    raise exception 'order_not_found';
  end if;

  update public.orders set status = p_status, admin_note = nullif(p_note, '') where id = p_id;

  if v_old <> 'cancelled' and p_status = 'cancelled' then
    v_changed := public.adjust_stock(p_id, 1, false);
  elsif v_old = 'cancelled' and p_status <> 'cancelled' then
    v_changed := public.adjust_stock(p_id, -1, true);
  end if;
  return v_changed;
end;
$$;

revoke execute on function public.set_order_status(uuid, public.order_status, text) from public, anon, authenticated;
grant execute on function public.set_order_status(uuid, public.order_status, text) to service_role;
