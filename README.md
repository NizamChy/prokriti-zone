# Prokriti Zone (প্রকৃতি জোন)

Bangla-first organic food e-commerce site: seeds, superfood powders, spices, leafy powders, nuts, herbal teas and traditional snacks. Cash on Delivery across Bangladesh.

## Stack

- Next.js 16 (App Router, Cache Components) + TypeScript
- Tailwind CSS v4, golden + leaf-green theme (`src/app/globals.css`)
- Fonts: Hind Siliguri (Bangla) + Poppins (Latin)
- Planned: Supabase (orders, products, admin auth), Telegram order alerts, Netlify/Cloudflare hosting

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
```

Copy `.env.example` to `.env.local` and fill in the Telegram values to get order alerts. Without them, orders are only logged to the server console.

## Structure

| Path | What |
| --- | --- |
| `src/lib/catalog.ts` | Categories, 50 products, weight variants, prices (seed data until Supabase) |
| `src/lib/site.ts` | Hotline, WhatsApp, delivery zones (Inside Dhaka ৳60, Sub Dhaka ৳70, Outside ৳100) |
| `src/components/cart-provider.tsx` | Cart state, saved in localStorage |
| `src/app/checkout/actions.ts` | Server action: validates, re-prices on the server, notifies Telegram |
| `src/app/*` | Home, shop + search, category, product, cart, checkout, order success, track order, about, contact, policies |

## Before launch (TODO)

- [ ] Real hotline / WhatsApp / Facebook in `src/lib/site.ts`
- [ ] Transparent / SVG logo in `public/brand/`
- [ ] Real product photos (cards currently show category icons)
- [ ] Confirm placeholder prices (products not sold by Falaq Food)
- [ ] Replace the sample reviews on the home page with real ones
- [ ] Supabase: persist orders, admin panel at `/admin`, order tracking
- [ ] Apply the Figma layout once the Figma file is connected
- [ ] Buy `prokritizone.com` and deploy
