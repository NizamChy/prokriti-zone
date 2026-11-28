import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "অর্ডার ট্র্যাক" };

export default function TrackOrderPage() {
  return (
    <div className="container-pz max-w-xl py-12">
      <h1 className="section-title">অর্ডার ট্র্যাক করুন</h1>
      <form className="mt-6 space-y-4 rounded-lg border border-line bg-white p-6">
        <input name="order" placeholder="অর্ডার নম্বর (যেমন PZ12345678)" className="w-full rounded-xl border-2 border-gold-light px-4 py-3 outline-none focus:border-gold" />
        <input name="phone" placeholder="মোবাইল নম্বর" className="w-full rounded-xl border-2 border-gold-light px-4 py-3 outline-none focus:border-gold" />
        <button type="button" disabled className="btn btn-gold w-full opacity-60">শীঘ্রই আসছে</button>
      </form>
      <p className="mt-4 text-sm text-muted">
        অনলাইন ট্র্যাকিং খুব শীঘ্রই চালু হবে। এখন অর্ডারের অবস্থা জানতে কল করুন {site.hotline}।
      </p>
    </div>
  );
}
