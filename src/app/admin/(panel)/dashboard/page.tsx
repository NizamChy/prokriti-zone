import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus, PackageX, ReceiptText, Truck, TriangleAlert } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { listAllProducts } from "@/lib/admin-products";
import { isCounted, isInStock, LOW_STOCK, taka, toBn } from "@/lib/catalog";
import { fromRow } from "@/lib/product-row";
import { serviceClient } from "@/lib/supabase/service";

export const metadata: Metadata = { title: "ড্যাশবোর্ড" };

type Stats = {
  orders: number;
  revenue: number;
  delivered_revenue: number;
  items: number;
  cancelled: number;
  customers: number;
  prev_orders: number;
  prev_revenue: number;
  daily: { day: string; orders: number; revenue: number }[];
  top: { slug: string; name: string; qty: number; revenue: number }[];
  zones: { name: string; orders: number; revenue: number }[];
  open: Partial<Record<"pending" | "confirmed" | "shipped", number>>;
};

const RANGES = [
  { key: "today", label: "আজ", days: 1 },
  { key: "7", label: "৭ দিন", days: 7 },
  { key: "30", label: "৩০ দিন", days: 30 },
  { key: "90", label: "৯০ দিন", days: 90 },
] as const;

/** Today's date in Dhaka as YYYY-MM-DD. */
const dhakaToday = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date());

const shiftDay = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${iso}T00:00:00Z`));

/** A round number at or above n for the chart's top gridline. */
function niceMax(n: number) {
  if (n <= 0) return 100;
  const step = 10 ** Math.floor(Math.log10(n));
  return [1, 2, 2.5, 5, 10].map((m) => m * step).find((v) => v >= n)!;
}

function Change({ now, before, label }: { now: number; before: number; label: string }) {
  if (before === 0) return <p className="mt-1 text-xs text-muted">{now > 0 ? `আগের ${label}ে কিছু ছিল না` : " "}</p>;
  const pct = Math.round(((now - before) / before) * 100);
  const Icon = pct > 0 ? ArrowUpRight : pct < 0 ? ArrowDownRight : Minus;
  const tone = pct > 0 ? "text-emerald-700" : pct < 0 ? "text-red-700" : "text-muted";
  return (
    <p className={`mt-1 flex items-center gap-0.5 text-xs font-semibold ${tone}`}>
      <Icon className="size-3.5" />
      {pct > 0 ? "+" : pct < 0 ? "−" : ""}
      {toBn(Math.abs(pct))}% <span className="font-normal text-muted">আগের {label}ের চেয়ে</span>
    </p>
  );
}

function Tile({ label, value, children }: { label: string; value: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-white p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-en text-2xl font-bold">{value}</p>
      {children}
    </div>
  );
}

function SalesChart({ daily }: { daily: Stats["daily"] }) {
  const max = niceMax(Math.max(...daily.map((d) => d.revenue)));
  const ticks = [max, max / 2, 0];
  const labelAt = new Set([0, Math.floor((daily.length - 1) / 2), daily.length - 1]);
  return (
    <figure>
      <div className="flex gap-2">
        <div className="flex h-48 w-16 shrink-0 flex-col justify-between text-right font-en text-[11px] leading-none text-muted" aria-hidden>
          {ticks.map((t) => (
            <span key={t}>
              {taka(t)}
            </span>
          ))}
        </div>
        <div className="relative h-48 flex-1">
          {ticks.map((t, i) => (
            <div key={t} className="absolute inset-x-0 border-t border-line" style={{ top: `${(i / 2) * 100}%` }} aria-hidden />
          ))}
          <ol className="absolute inset-0 flex items-end gap-0.5">
            {daily.map((d) => (
              <li key={d.day} className="group relative flex h-full flex-1 items-end justify-center">
                <span
                  className="w-full max-w-6 rounded-t bg-gold transition-opacity group-hover:opacity-80"
                  style={{ height: d.revenue ? `max(2px, ${(d.revenue / max) * 100}%)` : 0 }}
                />
                <span className="sr-only">
                  {dayLabel(d.day)}: {taka(d.revenue)}, {toBn(d.orders)}টি অর্ডার
                </span>
                <span
                  className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-lg bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg group-hover:block"
                  aria-hidden
                >
                  <span className="block font-semibold">{dayLabel(d.day)}</span>
                  {taka(d.revenue)} · {toBn(d.orders)}টি অর্ডার
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="mt-1.5 flex pl-[4.5rem] text-[11px] text-muted" aria-hidden>
        {daily.map((d, i) => (
          <span key={d.day} className="flex-1 text-center whitespace-nowrap">
            {labelAt.has(i) ? dayLabel(d.day) : ""}
          </span>
        ))}
      </div>
    </figure>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin/dashboard">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const range = RANGES.find((r) => r.key === sp.range) ?? RANGES[2];
  const to = dhakaToday();
  const from = shiftDay(to, 1 - range.days);
  const periodLabel = range.days === 1 ? "দিন" : `${toBn(range.days)} দিন`;

  const [res, products] = await Promise.all([
    serviceClient().rpc("dashboard_stats", { p_from: from, p_to: to }),
    listAllProducts(),
  ]);
  if (res.error) throw new Error(res.error.message);
  const s = res.data as Stats;

  const active = products.filter((p) => p.active);
  const soldOut = active.filter((p) => !isInStock(fromRow(p))).length;
  const low = active.filter((p) => p.variants.some((v) => isCounted(v) && v.stock > 0 && v.stock <= LOW_STOCK)).length;
  const avg = s.orders ? Math.round(s.revenue / s.orders) : 0;
  const topMax = Math.max(1, ...s.top.map((t) => t.revenue));
  const zoneTotal = s.zones.reduce((n, z) => n + z.orders, 0);

  const todo = [
    { n: s.open.pending ?? 0, label: "নতুন অর্ডার কনফার্ম করতে হবে", href: "/admin?status=pending", Icon: ReceiptText, tone: "bg-amber-50 text-amber-900" },
    { n: s.open.confirmed ?? 0, label: "কনফার্মড, কুরিয়ারে পাঠাতে হবে", href: "/admin?status=confirmed", Icon: Truck, tone: "bg-sky-50 text-sky-900" },
    { n: soldOut + low, label: "পণ্যের স্টক কম বা শেষ", href: "/admin/products?stock=low", Icon: PackageX, tone: "bg-red-50 text-red-900" },
  ].filter((t) => t.n > 0);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">ড্যাশবোর্ড</h1>
          <p className="mt-1 text-sm text-muted">বাতিল অর্ডার বিক্রির হিসাবে ধরা হয়নি। বিক্রি ডেলিভারি চার্জসহ।</p>
        </div>
        <nav className="flex rounded-xl border border-line bg-white p-1" aria-label="সময়">
          {RANGES.map((r) => (
            <Link
              key={r.key}
              href={r.key === "30" ? "/admin/dashboard" : `/admin/dashboard?range=${r.key}`}
              aria-current={r.key === range.key ? "page" : undefined}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                r.key === range.key ? "bg-gold-gradient text-ink" : "text-muted hover:text-ink"
              }`}
            >
              {r.label}
            </Link>
          ))}
        </nav>
      </div>

      {todo.length > 0 && (
        <ul className="mt-6 grid gap-3 sm:grid-cols-3">
          {todo.map(({ n, label, href, Icon, tone }) => (
            <li key={href}>
              <Link href={href} className={`group flex items-center gap-3 rounded-2xl px-4 py-3 ${tone}`}>
                <Icon className="size-5 shrink-0" />
                <span className="min-w-0 flex-1 text-sm">
                  <span className="block text-xl font-bold">{toBn(n)}টি</span>
                  {label}
                </span>
                <ArrowRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="বিক্রি" value={taka(s.revenue)}>
          <Change now={s.revenue} before={s.prev_revenue} label={periodLabel} />
        </Tile>
        <Tile label="অর্ডার" value={toBn(s.orders)}>
          <Change now={s.orders} before={s.prev_orders} label={periodLabel} />
        </Tile>
        <Tile label="গড় অর্ডার" value={taka(avg)}>
          <p className="mt-1 text-xs text-muted">{toBn(s.items)}টি পণ্য বিক্রি</p>
        </Tile>
        <Tile label="ডেলিভারি হয়ে গেছে" value={taka(s.delivered_revenue)}>
          <p className="mt-1 text-xs text-muted">
            {toBn(s.customers)} জন গ্রাহক · বাতিল {toBn(s.cancelled)}টি
          </p>
        </Tile>
      </div>

      {s.daily.length > 1 && (
        <section className="mt-6 rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">দিনভিত্তিক বিক্রি</h2>
          <p className="mb-5 text-xs text-muted">বারের উপর মাউস রাখলে সেদিনের হিসাব দেখাবে</p>
          {s.revenue === 0 ? (
            <p className="py-10 text-center text-sm text-muted">এই সময়ে কোনো বিক্রি হয়নি।</p>
          ) : (
            <SalesChart daily={s.daily} />
          )}
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[3fr_2fr]">
        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">সবচেয়ে বেশি বিক্রি</h2>
          {s.top.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">এই সময়ে কোনো পণ্য বিক্রি হয়নি।</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs text-muted">
                <tr>
                  <th className="py-2 font-semibold">পণ্য</th>
                  <th className="py-2 text-right font-semibold">পিস</th>
                  <th className="py-2 text-right font-semibold">বিক্রি</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {s.top.map((t) => (
                  <tr key={t.slug}>
                    <td className="py-2.5 pr-3">
                      <Link href={`/admin/products/${t.slug}`} className="font-semibold hover:text-gold-dark">
                        {t.name}
                      </Link>
                      <span className="mt-1 block h-1 rounded-full bg-gold" style={{ width: `${(t.revenue / topMax) * 100}%` }} aria-hidden />
                    </td>
                    <td className="py-2.5 text-right font-en">{toBn(t.qty)}</td>
                    <td className="py-2.5 text-right font-en font-semibold">{taka(t.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="rounded-2xl border border-line bg-white p-5">
          <h2 className="font-bold">এলাকা অনুযায়ী অর্ডার</h2>
          {s.zones.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">এই সময়ে কোনো অর্ডার নেই।</p>
          ) : (
            <ul className="mt-4 space-y-4">
              {s.zones.map((z) => (
                <li key={z.name}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-semibold">{z.name}</span>
                    <span className="text-muted">
                      {toBn(z.orders)}টি · {toBn(Math.round((z.orders / zoneTotal) * 100))}%
                    </span>
                  </div>
                  <span className="mt-1.5 block h-1.5 rounded-full bg-gold" style={{ width: `${(z.orders / zoneTotal) * 100}%` }} aria-hidden />
                </li>
              ))}
            </ul>
          )}
          {(s.open.shipped ?? 0) > 0 && (
            <p className="mt-5 flex items-center gap-2 rounded-xl bg-indigo-50 px-3 py-2 text-sm text-indigo-900">
              <Truck className="size-4 shrink-0" /> {toBn(s.open.shipped!)}টি অর্ডার এখন কুরিয়ারে আছে।
              <Link href="/admin?status=shipped" className="ml-auto font-semibold underline">দেখুন</Link>
            </p>
          )}
          {low > 0 && (
            <p className="mt-3 flex items-center gap-2 text-xs text-muted">
              <TriangleAlert className="size-3.5" /> স্টক কম মানে {toBn(LOW_STOCK)}টি বা তার কম বাকি।
            </p>
          )}
        </section>
      </div>
    </>
  );
}

export default function AdminDashboard({ searchParams }: PageProps<"/admin/dashboard">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}
