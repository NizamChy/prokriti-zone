import { site } from "@/lib/site";

export function FloatingContact() {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
      <a
        href={`https://wa.me/${site.whatsapp}`}
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp এ মেসেজ করুন"
        className="grid h-13 w-13 place-items-center rounded-full bg-[#25D366] text-2xl text-white shadow-lg hover:scale-105"
      >
        💬
      </a>
      <a
        href={`tel:${site.hotline}`}
        aria-label="কল করুন"
        className="grid h-13 w-13 place-items-center rounded-full bg-gold text-2xl text-white shadow-lg hover:scale-105"
      >
        📞
      </a>
    </div>
  );
}
