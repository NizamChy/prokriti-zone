import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "যোগাযোগ" };

export default function ContactPage() {
  const items = [
    { icon: "📞", label: "হটলাইন", value: site.hotline, href: `tel:${site.hotline}` },
    { icon: "💬", label: "WhatsApp", value: site.whatsapp, href: `https://wa.me/${site.whatsapp}` },
    { icon: "✉️", label: "ইমেইল", value: site.email, href: `mailto:${site.email}` },
    { icon: "📍", label: "ঠিকানা", value: site.address },
  ];
  return (
    <div className="container-pz max-w-3xl py-12">
      <h1 className="section-title">যোগাযোগ করুন</h1>
      <p className="mt-2 text-muted">যেকোনো প্রশ্ন বা অর্ডারের জন্য প্রতিদিন সকাল ৯টা থেকে রাত ৯টা পর্যন্ত আমাদের পাবেন।</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((i) => (
          <a key={i.label} href={i.href} className="rounded-2xl border border-gold-light bg-white p-6 hover:border-gold">
            <p className="text-3xl">{i.icon}</p>
            <p className="mt-2 font-semibold text-leaf-dark">{i.label}</p>
            <p className="text-muted">{i.value}</p>
          </a>
        ))}
      </div>
    </div>
  );
}
