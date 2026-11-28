import Image from "next/image";
import Link from "next/link";
import { categories } from "@/lib/catalog";
import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="mt-20 bg-leaf-dark text-white/85">
      <div className="container-pz grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="inline-block rounded-2xl bg-white p-3">
            <Image src="/brand/logo.png" alt="প্রকৃতি জোন" width={140} height={93} className="h-16 w-auto" />
          </div>
          <p className="mt-4 text-sm leading-relaxed">
            {site.tagline}। ভেজালমুক্ত সিড, পাউডার, বাদাম ও হারবাল চা, সরাসরি আপনার ঘরে।
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gold">ক্যাটাগরি</h3>
          <ul className="space-y-2 text-sm">
            {categories.slice(0, 6).map((c) => (
              <li key={c.slug}>
                <Link href={`/category/${c.slug}`} className="hover:text-gold">{c.nameBn}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gold">সহায়তা</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:text-gold">আমাদের সম্পর্কে</Link></li>
            <li><Link href="/contact" className="hover:text-gold">যোগাযোগ</Link></li>
            <li><Link href="/track-order" className="hover:text-gold">অর্ডার ট্র্যাক</Link></li>
            <li><Link href="/policy/shipping" className="hover:text-gold">ডেলিভারি নীতি</Link></li>
            <li><Link href="/policy/return" className="hover:text-gold">রিটার্ন ও রিফান্ড</Link></li>
            <li><Link href="/policy/privacy" className="hover:text-gold">প্রাইভেসি পলিসি</Link></li>
            <li><Link href="/policy/terms" className="hover:text-gold">শর্তাবলী</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-semibold text-gold">যোগাযোগ</h3>
          <ul className="space-y-2 text-sm">
            <li>📞 <a href={`tel:${site.hotline}`}>{site.hotline}</a></li>
            <li>✉️ <a href={`mailto:${site.email}`}>{site.email}</a></li>
            <li>📍 {site.address}</li>
            <li><a href={site.facebook} target="_blank" rel="noreferrer" className="hover:text-gold">Facebook পেজ</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-white/60">
        © ২০২৬ {site.nameEn}. সর্বস্বত্ব সংরক্ষিত।
      </div>
    </footer>
  );
}
