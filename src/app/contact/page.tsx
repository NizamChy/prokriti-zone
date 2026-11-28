import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "যোগাযোগ" };

export default function ContactPage() {
  const items = [
    { Icon: Phone, label: "হটলাইন", value: site.hotline, href: `tel:${site.hotline}` },
    { Icon: FaWhatsapp, label: "WhatsApp", value: site.whatsapp, href: `https://wa.me/${site.whatsapp}` },
    { Icon: Mail, label: "ইমেইল", value: site.email, href: `mailto:${site.email}` },
    { Icon: MapPin, label: "ঠিকানা", value: site.address },
  ];
  return (
    <div className="container-pz max-w-3xl py-12">
      <h1 className="section-title">যোগাযোগ করুন</h1>
      <p className="mt-3 text-muted">প্রশ্ন বা অর্ডারের জন্য প্রতিদিন সকাল ৯টা থেকে রাত ৯টা পর্যন্ত আমাদের পাবেন।</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map(({ Icon, label, value, href }) => (
          <a key={label} href={href} className="flex items-center gap-4 rounded-lg border border-line bg-white p-5 transition hover:border-gold hover:shadow-soft">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-dark">
              <Icon size={22} />
            </span>
            <span>
              <span className="block font-semibold">{label}</span>
              <span className="font-en text-muted">{value}</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
