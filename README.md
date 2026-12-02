# Prokriti Zone (প্রকৃতি জোন)

Bangla-first organic food shop: seeds, superfood powders, spices, leafy powders, nuts, herbal teas and traditional snacks, with Cash on Delivery across Bangladesh.

**Live site:** https://prokriti-zone.netlify.app

| Page | Link |
| --- | --- |
| Shop | https://prokriti-zone.netlify.app/shop |
| Order tracking | https://prokriti-zone.netlify.app/track-order |
| Admin panel | https://prokriti-zone.netlify.app/admin |
| Photo credits | https://prokriti-zone.netlify.app/credits |

Hosting: [Netlify](https://app.netlify.com/projects/prokriti-zone) · Database: [Supabase](https://supabase.com/dashboard/project/nhfoadsezmmdvhztxbjf)

## Features

- **Storefront:** 9 categories, 50 products with weight variants and sale prices, search, a hero slider, daily deals with a countdown, and the product page with benefits and usage.
- **Cart and checkout:** a slide-in cart and Cash on Delivery checkout with three delivery zones (inside Dhaka ৳60, sub Dhaka ৳70, outside Dhaka ৳100). The server re-prices every order.
- **Orders:** orders are saved to Supabase and get a number like `PZ2611291234`. Customers track them with the order number plus their phone.
- **Admin (`/admin`):** login is restricted to an email allowlist.
  - Dashboard (`/admin/dashboard`): sales, orders, average order and change against the previous period for today / 7 / 30 / 90 days, a daily sales chart, best sellers, orders by delivery zone, and shortcuts to new orders, orders to ship and low stock.
  - Orders: list with status tabs, search and paging, plus an order detail page with status and note updates. Cancelling an order puts its stock back; reopening it takes the stock out again.
  - Products: add, edit and delete products, with prices, a main photo and up to 5 extra photos, plus visibility and stock switches. Each weight can have a stock count (blank = not counted): orders take it down atomically, a sold-out weight can't be ordered, and the list flags low stock (5 or fewer).
  - Categories: add, edit, hide, reorder and delete (only empty) categories with their photo.
  - Home page: manage the hero slider slides and pick the "আজকের অফার" products (with none picked, the biggest discounts show).
  - Changes show on the site immediately.
- **Security:** row-level security is on with no public access. All database work runs on the server with the secret key.

## Stack

- Next.js 16 (App Router, Cache Components, server actions) + TypeScript
- Tailwind CSS v4 with a golden and forest-green theme (`src/app/globals.css`), layout based on the Fruit Burst Figma file
- Supabase: Postgres, Auth and Storage (`supabase/migrations`)
- Icons from lucide-react, brand logos from react-icons; fonts Hind Siliguri (Bangla) and Lato

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase keys and ADMIN_EMAILS
npm run dev                  # http://localhost:3000
npm run build                # production build
```

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase project and public key |
| `SUPABASE_SECRET_KEY` | Server-only key for orders and products |
| `ADMIN_EMAILS` | Comma-separated emails allowed into `/admin` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Optional new-order alerts |

Without the Supabase keys the shop still runs from the seed catalog, but orders are not saved.

Database changes live in `supabase/migrations`. Apply them with `npx supabase@latest db push --remote`.

## Deploy

Netlify builds and deploys every push to `master` (settings in `netlify.toml`). Don't deploy with `netlify deploy --build` from Windows: the Next.js plugin's middleware bundling fails there, so push to GitHub instead.

## Structure

| Path | What |
| --- | --- |
| `src/app/(shop)/` | Storefront pages (home, shop, category, product, cart, checkout, track order, policies) |
| `src/app/admin/` | Admin login, orders, products, categories and home page |
| `src/lib/products.ts` | Cached product, category and slide loaders (`"use cache"`, invalidated from admin) |
| `src/lib/catalog.ts` | Types, price and stock helpers, and the seed catalog |
| `src/lib/site.ts` | Hotline, WhatsApp, delivery zones |
| `src/proxy.ts` | Keeps the admin session fresh on `/admin` routes |
| `supabase/migrations/` | Tables, RPC, storage bucket and product seed |

## Before launch

- [ ] Real admin email (replace the demo admin)
- [ ] Real hotline / WhatsApp / Facebook in `src/lib/site.ts`
- [ ] Transparent or SVG logo in `public/brand/`
- [ ] Own product photos (current ones are free-licence photos credited at `/credits`)
- [ ] Confirm placeholder prices
- [ ] Telegram order alerts
- [ ] Buy `prokritizone.com` and connect it on Netlify
- [ ] Later: bKash / SSLCommerz, courier API
