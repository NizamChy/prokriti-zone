import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaWhatsapp, FaYoutube } from "react-icons/fa6";
import { site } from "@/lib/site";

const links = [
  { href: "/", label: "হোম" },
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: "/shop", label: "সব পণ্য" },
  { href: "/track-order", label: "অর্ডার ট্র্যাক" },
  { href: "/contact", label: "যোগাযোগ" },
];

const policies = [
  { href: "/policy/shipping", label: "ডেলিভারি নীতি" },
  { href: "/policy/return", label: "রিটার্ন ও রিফান্ড" },
  { href: "/policy/privacy", label: "প্রাইভেসি পলিসি" },
  { href: "/policy/terms", label: "শর্তাবলী" },
  { href: "/credits", label: "ছবির কৃতজ্ঞতা" },
];

const socials = [
  { href: site.facebook, label: "Facebook", Icon: FaFacebookF },
  { href: `https://wa.me/${site.whatsapp}`, label: "WhatsApp", Icon: FaWhatsapp },
  { href: "https://youtube.com/", label: "YouTube", Icon: FaYoutube },
  { href: "https://instagram.com/", label: "Instagram", Icon: FaInstagram },
];

export function Footer() {
  return (
    <footer className="mt-24 bg-[#141a15] text-white/80">
      <div className="container-pz flex flex-col items-center py-16 text-center">
        <Link href="/" className="transition-transform hover:scale-[1.03]">
          <Image src="/brand/logo-light.png" alt="প্রকৃতি জোন" width={230} height={180} className="h-24 w-auto" />
        </Link>
        <p className="mt-5 max-w-md text-white/65">{site.tagline}। ভেজালমুক্ত সিড, পাউডার, বাদাম ও হারবাল চা।</p>

        <nav className="mt-8 flex flex-wrap justify-center gap-x-8 gap-y-3 text-[15px] font-medium text-white" aria-label="ফুটার মেনু">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-gold-light">{l.label}</Link>
          ))}
        </nav>

        <div className="mt-8 flex gap-3">
          {socials.map(({ href, label, Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={label}
              className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white transition hover:-translate-y-0.5 hover:bg-gold-gradient"
            >
              <Icon size={18} />
            </a>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-white/70">
          <a href={`tel:${site.hotline}`} className="flex items-center gap-2 hover:text-white"><Phone size={15} /> <span className="font-en">{site.hotline}</span></a>
          <a href={`mailto:${site.email}`} className="flex items-center gap-2 hover:text-white"><Mail size={15} /> <span className="font-en">{site.email}</span></a>
          <span className="flex items-center gap-2"><MapPin size={15} /> {site.address}</span>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-pz flex flex-col items-center justify-between gap-3 py-5 pb-24 text-[13px] text-white/50 sm:flex-row sm:pb-5 sm:pr-24">
          <p>© ২০২৬ প্রকৃতি জোন। সর্বস্বত্ব সংরক্ষিত।</p>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-1" aria-label="নীতিমালা">
            {policies.map((p) => (
              <Link key={p.href} href={p.href} className="hover:text-white">{p.label}</Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
