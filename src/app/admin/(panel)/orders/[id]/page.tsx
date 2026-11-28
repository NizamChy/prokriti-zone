import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { requireAdmin } from "@/lib/admin-auth";
import { productImage, taka, toBn } from "@/lib/catalog";
import { formatDate, statusLabel, statusTone, type OrderItemRow, type OrderRow } from "@/lib/orders";
import { serviceClient } from "@/lib/supabase/service";
import { StatusForm } from "./status-form";

export const metadata: Metadata = { title: "অর্ডারের বিস্তারিত" };

async function OrderDetail({ params }: { params: PageProps<"/admin/orders/[id]">["params"] }) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data, error } = await serviceClient().from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const order = data as OrderRow & { order_items: OrderItemRow[] };
  const items = [...order.order_items].sort((a, b) => a.id - b.id);
  const { data: photos } = await serviceClient()
    .from("products")
    .select("slug, image_url")
    .in("slug", items.map((i) => i.product_slug));
  const photoOf = (slug: string) => productImage({ slug, image: photos?.find((p) => p.slug === slug)?.image_url });
  const wa = `https://wa.me/88${order.phone}`;

  return (
    <>
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="size-4" /> সব অর্ডার
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-en text-2xl font-bold">{order.order_no}</h1>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${statusTone[order.status]}`}>{statusLabel[order.status]}</span>
      </div>
      <p className="mt-1 text-sm text-muted">
        অর্ডার: {formatDate(order.created_at)}
        {order.updated_at !== order.created_at && <> · শেষ আপডেট: {formatDate(order.updated_at)}</>}
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-bold">পণ্য ({toBn(items.length)})</h2>
            <ul className="mt-3 divide-y divide-line">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoOf(it.product_slug)} alt="" className="size-14 shrink-0 rounded-lg border border-line object-cover" />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">{it.product_name}</div>
                    <div className="text-sm text-muted">
                      {it.variant_label} · <span className="font-en">{taka(it.unit_price)}</span> × {toBn(it.qty)}
                    </div>
                  </div>
                  <div className="font-en font-bold">{taka(it.line_total)}</div>
                </li>
              ))}
            </ul>
            <dl className="mt-2 space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between"><dt className="text-muted">সাবটোটাল</dt><dd className="font-en">{taka(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">ডেলিভারি ({order.zone_name})</dt><dd className="font-en">{taka(order.delivery_charge)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>মোট (COD)</dt><dd className="font-en text-gold-dark">{taka(order.total)}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-white p-5">
            <h2 className="font-bold">গ্রাহক</h2>
            <p className="mt-3 text-lg font-semibold">{order.customer_name}</p>
            <p className="mt-2 flex items-start gap-2 text-sm"><MapPin className="mt-0.5 size-4 shrink-0 text-muted" />{order.address}</p>
            {order.note && <p className="mt-3 rounded-lg bg-gold-50 px-3 py-2 text-sm"><b>গ্রাহকের নোট:</b> {order.note}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${order.phone}`} className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:border-gold">
                <Phone className="size-4" /> <span className="font-en">{order.phone}</span>
              </a>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2 text-sm font-semibold hover:border-[#25D366]">
                <FaWhatsapp className="size-4 text-[#25D366]" /> WhatsApp
              </a>
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <StatusForm id={order.id} status={order.status} adminNote={order.admin_note ?? ""} />
        </aside>
      </div>
    </>
  );
}

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-line/60" />}>
      <OrderDetail params={params} />
    </Suspense>
  );
}
