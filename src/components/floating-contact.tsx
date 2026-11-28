import { Phone } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa6";
import { site } from "@/lib/site";

export function FloatingContact() {
  return (
    <div className="fixed bottom-24 right-4 z-30 sm:bottom-6 flex flex-col gap-3 sm:right-6">
      <a
        href={`https://wa.me/${site.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp এ মেসেজ করুন"
        className="grid h-13 w-13 place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
      >
        <FaWhatsapp size={26} />
      </a>
      <a
        href={`tel:${site.hotline}`}
        aria-label="কল করুন"
        className="grid h-13 w-13 place-items-center rounded-full bg-forest text-white shadow-lift transition hover:scale-105"
      >
        <Phone size={22} />
      </a>
    </div>
  );
}
