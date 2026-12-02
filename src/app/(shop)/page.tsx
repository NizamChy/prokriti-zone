import Image from "next/image";
import Link from "next/link";
import {
  Award,
  FlaskConical,
  HeartHandshake,
  Leaf,
  PackageCheck,
  ShieldCheck,
  Sprout,
  Truck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { DealSection } from "@/components/deal-section";
import { HeroSlider } from "@/components/hero-slider";
import { ProductCard } from "@/components/product-card";
import { bestDiscount, categoryImage, isInStock, seedSlides } from "@/lib/catalog";
import { getCategories, getProducts, getSlides } from "@/lib/products";

const steps: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Sprout, title: "সংগ্রহ", text: "বিশ্বস্ত কৃষক ও উৎপাদকের কাছ থেকে সরাসরি কাঁচামাল আনি" },
  { Icon: FlaskConical, title: "বাছাই ও পরিষ্কার", text: "ধুলা, ভাঙা দানা ও ভেজাল হাতে বেছে আলাদা করি" },
  { Icon: PackageCheck, title: "প্যাকেট", text: "বায়ুরোধী প্যাকেটে ভরে তারিখসহ সিল করি" },
  { Icon: Truck, title: "ডেলিভারি", text: "ফোনে কনফার্ম করে কুরিয়ারে আপনার ঠিকানায় পাঠাই" },
];

const reasonsLeft: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Leaf, title: "১০০% প্রাকৃতিক", text: "কোনো প্রিজারভেটিভ, কৃত্রিম রং বা ফ্লেভার মেশানো হয় না।" },
  { Icon: ShieldCheck, title: "ভেজালমুক্ত", text: "প্রতিটি ব্যাচ পাঠানোর আগে আমরা নিজেরা দেখে নিই।" },
  { Icon: Award, title: "বাছাই করা মান", text: "বড় দানা ও তাজা স্টক, পুরনো মাল নয়।" },
];

const reasonsRight: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: Wallet, title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে দেখে তারপর টাকা দিন।" },
  { Icon: Truck, title: "সারাদেশে ডেলিভারি", text: "ঢাকায় ১-২ দিন, ঢাকার বাইরে ২-৪ দিনে।" },
  { Icon: HeartHandshake, title: "সহজ রিটার্ন", text: "ভুল বা ক্ষতিগ্রস্ত পণ্য ডেলিভারির সময়েই ফেরত দিন।" },
];

const faqs = [
  { q: "কিভাবে অর্ডার করব?", a: "পণ্য কার্টে যোগ করে চেকআউটে নাম, ফোন নম্বর ও ঠিকানা দিন। আমাদের প্রতিনিধি ফোন করে অর্ডার নিশ্চিত করবেন।" },
  { q: "ডেলিভারি চার্জ কত?", a: "ঢাকার ভিতরে ৳৬০, ঢাকার আশেপাশে (সাব ঢাকা) ৳৭০ এবং ঢাকার বাইরে ৳১০০।" },
  { q: "পেমেন্ট কিভাবে করব?", a: "এখন আমরা ক্যাশ অন ডেলিভারি নিচ্ছি। পণ্য হাতে পেয়ে ডেলিভারিম্যানকে টাকা দিন।" },
  { q: "পণ্যে সমস্যা থাকলে কী করব?", a: "ডেলিভারির সময়ই পণ্য দেখে নিন। পরে সমস্যা পেলে ২৪ ঘণ্টার মধ্যে ছবিসহ আমাদের জানান।" },
];

function Reason({ Icon, title, text, align }: { Icon: LucideIcon; title: string; text: string; align: "left" | "right" }) {
  return (
    <div className={`flex gap-4 ${align === "right" ? "lg:flex-row-reverse lg:text-right" : ""}`}>
      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-dark ring-1 ring-gold-light">
        <Icon size={24} strokeWidth={1.8} />
      </span>
      <div>
        <h3 className="text-lg font-bold">{title}</h3>
        <span className={`mt-2 block h-0.5 w-12 bg-gold-gradient ${align === "right" ? "lg:ml-auto" : ""}`} />
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{text}</p>
      </div>
    </div>
  );
}

export default async function Home() {
  const [products, categories, slides] = await Promise.all([getProducts(), getCategories(), getSlides()]);
  // Admin picks win; with none picked, the biggest discounts rotate daily.
  const picked = products.filter((p) => p.deal && isInStock(p));
  const dealCandidates = picked.length
    ? picked
    : [...products].filter(isInStock).sort((a, b) => bestDiscount(b) - bestDiscount(a)).slice(0, 16);
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 8);
  const teas = products.filter((p) => p.category === "herbal-tea").slice(0, 4);

  return (
    <>
      {/* Hero + overlapping category strip (Figma: Group 69) */}
      <div className="container-pz pt-3">
        <HeroSlider slides={slides.length ? slides : seedSlides} />
        <nav
          aria-label="ক্যাটাগরি"
          className="relative z-10 mx-auto -mt-16 max-w-[1080px] rounded-lg bg-white px-2 py-6 shadow-soft sm:-mt-20 sm:px-6 sm:py-8"
        >
          <ul className="no-scrollbar flex snap-x gap-2 overflow-x-auto sm:justify-between">
            {categories.map((c) => (
              <li key={c.slug} className="snap-start">
                <Link href={`/category/${c.slug}`} className="group flex w-[92px] flex-col items-center gap-3 rounded-lg p-1 text-center sm:w-[104px]">
                  <span className="relative h-[72px] w-[72px] overflow-hidden rounded-full ring-2 ring-transparent transition group-hover:ring-gold sm:h-20 sm:w-20">
                    <Image src={categoryImage(c)} alt="" fill sizes="80px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                  </span>
                  <span className="text-[14px] font-medium leading-tight text-ink/80 group-hover:text-forest sm:text-[15px]">{c.nameBn}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {dealCandidates.length > 0 && <DealSection candidates={dealCandidates} />}

      {/* Best sellers */}
      <section className="container-pz mt-24" aria-labelledby="best-title">
        <div className="mx-auto max-w-xl text-center">
          <h2 id="best-title" className="section-title">সবচেয়ে বেশি বিক্রি হওয়া</h2>
          <p className="mt-3 text-muted">আমাদের গ্রাহকরা বারবার যে পণ্যগুলো অর্ডার করেন</p>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {bestSellers.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
        <div className="mt-10 text-center">
          <Link href="/shop" className="btn btn-gold px-8">সব পণ্য দেখুন</Link>
        </div>
      </section>

      {/* Dark photo band (Figma: Group 60) */}
      <section className="container-pz mt-24" aria-labelledby="process-title">
        <div className="relative overflow-hidden rounded-lg bg-ink">
          <Image src="/images/site/section-bg.jpg" alt="" fill sizes="1240px" className="object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/55 to-black/80" />
          <div className="relative px-6 py-16 text-center text-white sm:px-12 sm:py-20">
            <h2 id="process-title" className="section-title text-white">মাঠ থেকে আপনার রান্নাঘরে</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/75">প্রতিটি প্যাকেট চারটি ধাপ পার হয়ে আপনার কাছে পৌঁছায়।</p>
            <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map(({ Icon, title, text }, i) => (
                <li key={title} className="flex flex-col items-center">
                  <span className="relative grid h-20 w-20 place-items-center rounded-full bg-white/10 ring-1 ring-white/25 backdrop-blur">
                    <Icon size={32} strokeWidth={1.6} className="text-gold-light" />
                    <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-gold-gradient font-en text-sm font-bold">
                      {i + 1}
                    </span>
                  </span>
                  <h3 className="mt-5 text-xl font-bold">{title}</h3>
                  <p className="mt-2 max-w-[240px] text-[15px] text-white/70">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Herbal tea row */}
      <section className="container-pz mt-24" aria-labelledby="tea-title">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="tea-title" className="section-title">হারবাল ও ফুলের চা</h2>
            <p className="mt-3 text-muted">ক্যাফেইন ছাড়া, প্রশান্তির চুমুক</p>
          </div>
          <Link href="/category/herbal-tea" className="shrink-0 font-bold text-gold-dark hover:underline">সব চা দেখুন</Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {teas.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      {/* Why choose us (Figma: Why Choose Us) */}
      <section className="container-pz mt-24" aria-labelledby="why-title">
        <div className="mx-auto max-w-xl text-center">
          <h2 id="why-title" className="section-title">কেন প্রকৃতি জোন</h2>
          <p className="mt-3 text-muted">খাবারের মান নিয়ে আমরা কোনো আপস করি না।</p>
        </div>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,460px)_1fr]">
          <div className="space-y-10">{reasonsLeft.map((r) => <Reason key={r.title} {...r} align="right" />)}</div>
          <div className="relative mx-auto aspect-square w-full max-w-[460px] overflow-hidden rounded-lg">
            <Image src="/images/site/why-us.jpg" alt="বাটিতে বাদাম ও বীজ" fill sizes="460px" className="object-cover" />
          </div>
          <div className="space-y-10">{reasonsRight.map((r) => <Reason key={r.title} {...r} align="left" />)}</div>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-pz mt-24 max-w-3xl" aria-labelledby="faq-title">
        <h2 id="faq-title" className="section-title text-center">সচরাচর জিজ্ঞাসা</h2>
        <div className="mt-8 divide-y divide-line rounded-lg border border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 font-semibold">
                {f.q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gold-50 text-gold-dark transition-transform duration-300 group-open:rotate-45">+</span>
              </summary>
              <p className="pb-5 leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
