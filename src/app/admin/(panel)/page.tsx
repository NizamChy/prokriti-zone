import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Inbox, Search } from "lucide-react";
import { requireAdmin } from "@/lib/admin-auth";
import { taka, toBn } from "@/lib/catalog";
import { ORDER_STATUSES, formatDate, isOrderStatus, statusLabel, statusTone, type OrderRow } from "@/lib/orders";
import { serviceClient } from "@/lib/supabase/service";

export const metadata: Metadata = { title: "অর্ডার" };

const PAGE_SIZE = 30;

type Search = { status?: string; q?: string; page?: string };

function href(cur: Search, next: Search) {
  const p = new URLSearchParams();
  const merged = { ...cur, ...next };
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/admin?${s}` : "/admin";
}

async function Orders({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const sp = await searchParams;
  const status = isOrderStatus(sp.status) ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const page = Math.max(1, Math.floor(Number(sp.page)) || 1);
  const cur: Search = { status, q: q || undefined };

  const db = serviceClient();
  let list = db.from("orders").select("*", { count: "exact" }).order("created_at", { ascending: false });
  if (status) list = list.eq("status", status);
  // Strip characters that have meaning inside a PostgREST or() filter.
  const term = q.replace(/[,()%*\\]/g, " ").trim();
  if (term) list = list.or(`order_no.ilike.%${term}%,phone.ilike.%${term}%,customer_name.ilike.%${term}%`);
  list = list.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  const [res, ...counts] = await Promise.all([
    list,
    db.from("orders").select("id", { count: "exact", head: true }),
    ...ORDER_STATUSES.map((s) => db.from("orders").select("id", { count: "exact", head: true }).eq("status", s)),
  ]);
  if (res.error) throw new Error(res.error.message);
  const orders = (res.data ?? []) as OrderRow[];
  const total = res.count ?? 0;
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const tabs: { key?: string; label: string; count: number }[] = [
    { label: "সব", count: counts[0].count ?? 0 },
    ...ORDER_STATUSES.map((s, i) => ({ key: s, label: statusLabel[s], count: counts[i + 1].count ?? 0 })),
  ];

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-2xl font-bold">অর্ডার</h1>
        <Form action="/admin" className="relative w-full sm:w-72">
          {status && <input type="hidden" name="status" value={status} />}
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
          <input
            name="q"
            defaultValue={q}
            placeholder="অর্ডার নম্বর, ফোন বা নাম"
            className="w-full rounded-xl border border-line bg-white py-2.5 pr-3 pl-9 text-sm outline-none focus:border-gold"
          />
        </Form>
      </div>

      <nav className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1" aria-label="স্ট্যাটাস">
        {tabs.map((t) => {
          const active = t.key === status;
          return (
            <Link
              key={t.label}
              href={href(cur, { status: t.key, page: undefined })}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                active ? "border-gold bg-gold-gradient text-white" : "border-line bg-white hover:border-gold"
              }`}
            >
              {t.label}
              <span className={`rounded-full px-2 py-0.5 font-en text-xs ${active ? "bg-white/25" : "bg-sand"}`}>{t.count}</span>
            </Link>
          );
        })}
      </nav>

      {orders.length === 0 ? (
        <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-line bg-white py-16 text-center text-muted">
          <Inbox className="size-10" strokeWidth={1.5} />
          <p className="mt-3">{q ? "এই খোঁজে কোনো অর্ডার নেই।" : "এখনো কোনো অর্ডার আসেনি।"}</p>
        </div>
      ) : (
        <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-white">
          <table className="w-full text-sm">
            <thead className="hidden bg-sand/60 text-left text-xs text-muted md:table-header-group">
              <tr>
                <th className="px-4 py-3 font-semibold">অর্ডার</th>
                <th className="px-4 py-3 font-semibold">গ্রাহক</th>
                <th className="px-4 py-3 font-semibold">এলাকা</th>
                <th className="px-4 py-3 text-right font-semibold">মোট</th>
                <th className="px-4 py-3 font-semibold">স্ট্যাটাস</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="relative grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 px-4 py-3 transition-colors hover:bg-gold-50 md:table-row md:p-0">
                  <td className="md:px-4 md:py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-en font-bold text-gold-dark after:absolute after:inset-0">
                      {o.order_no}
                    </Link>
                    <div className="text-xs text-muted">{formatDate(o.created_at)}</div>
                  </td>
                  <td className="col-start-1 md:px-4 md:py-3">
                    <div className="font-semibold">{o.customer_name}</div>
                    <div className="font-en text-xs text-muted">{o.phone}</div>
                  </td>
                  <td className="hidden text-muted md:table-cell md:px-4 md:py-3">{o.zone_name}</td>
                  <td className="col-start-2 row-start-1 text-right font-en font-bold md:px-4 md:py-3">{taka(o.total)}</td>
                  <td className="col-start-2 row-start-2 text-right md:px-4 md:py-3 md:text-left">
                    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${statusTone[o.status]}`}>
                      {statusLabel[o.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="পেজ">
          {page > 1 ? (
            <Link href={href(cur, { page: String(page - 1) })} className="grid size-9 place-items-center rounded-lg border border-line bg-white hover:border-gold" aria-label="আগের পেজ">
              <ChevronLeft className="size-4" />
            </Link>
          ) : <span className="size-9" />}
          <span>
            পেজ {toBn(page)} / {toBn(pages)}
          </span>
          {page < pages ? (
            <Link href={href(cur, { page: String(page + 1) })} className="grid size-9 place-items-center rounded-lg border border-line bg-white hover:border-gold" aria-label="পরের পেজ">
              <ChevronRight className="size-4" />
            </Link>
          ) : <span className="size-9" />}
        </nav>
      )}
    </>
  );
}

function Skeleton() {
  return (
    <div className="animate-pulse">
      <div className="h-8 w-32 rounded bg-line" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 6 }, (_, i) => <div key={i} className="h-9 w-24 rounded-full bg-line" />)}
      </div>
      <div className="mt-6 h-80 rounded-2xl bg-line/60" />
    </div>
  );
}

export default function AdminOrders({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Orders searchParams={searchParams} />
    </Suspense>
  );
}
