export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const statusLabel: Record<OrderStatus, string> = {
  pending: "নতুন",
  confirmed: "কনফার্মড",
  shipped: "কুরিয়ারে পাঠানো",
  delivered: "ডেলিভারি হয়েছে",
  cancelled: "বাতিল",
};

/** Tailwind classes for the status pill. */
export const statusTone: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-sky-100 text-sky-800",
  shipped: "bg-indigo-100 text-indigo-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-zinc-200 text-zinc-700",
};

export const isOrderStatus = (s: unknown): s is OrderStatus =>
  typeof s === "string" && (ORDER_STATUSES as readonly string[]).includes(s);

export type OrderRow = {
  id: string;
  order_no: string;
  customer_name: string;
  phone: string;
  address: string;
  zone_id: string;
  zone_name: string;
  delivery_charge: number;
  subtotal: number;
  total: number;
  note: string | null;
  status: OrderStatus;
  admin_note: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItemRow = {
  id: number;
  order_id: string;
  product_slug: string;
  product_name: string;
  variant_label: string;
  unit_price: number;
  qty: number;
  line_total: number;
};

/** Normalise a Bangladeshi mobile number to 01XXXXXXXXX (accepts +880 / 880 / spaces / dashes / Bangla digits). */
export function normalisePhone(raw: string) {
  const ascii = raw.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  return ascii.replace(/[\s-]/g, "").replace(/^\+?88/, "");
}
export const BD_PHONE = /^01[3-9]\d{8}$/;

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat("bn-BD", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" }).format(new Date(iso));
