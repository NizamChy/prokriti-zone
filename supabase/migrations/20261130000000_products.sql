-- Products managed from /admin. Categories stay in code (src/lib/catalog.ts).
-- RLS is enabled with no policies: only the server (secret key) can read or write.

create table public.products (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 80),
  name_bn text not null check (char_length(name_bn) between 2 and 120),
  name_en text not null default '' check (char_length(name_en) <= 120),
  category text not null,
  short text not null default '' check (char_length(short) <= 300),
  benefits text[] not null default '{}',
  usage text not null default '' check (char_length(usage) <= 2000),
  -- [{ "label": "250g", "price": 400, "salePrice": 350 }]
  variants jsonb not null check (jsonb_typeof(variants) = 'array' and jsonb_array_length(variants) between 1 and 10),
  image_url text,
  best_seller boolean not null default false,
  is_new boolean not null default false,
  in_stock boolean not null default true,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category, sort);

create trigger products_touch_updated_at
before update on public.products
for each row execute function public.touch_updated_at();

alter table public.products enable row level security;

-- Public bucket for product photos (read by anyone, written only by the server).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
