import Image from "next/image";
import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { categories, products, productsIn, toBn } from "@/lib/catalog";

const features = [
  { icon: "🌿", title: "১০০% প্রাকৃতিক", text: "কোনো প্রিজারভেটিভ, কৃত্রিম রং বা ভেজাল নেই" },
  { icon: "💵", title: "ক্যাশ অন ডেলিভারি", text: "পণ্য হাতে পেয়ে টাকা পরিশোধ করুন" },
  { icon: "🚚", title: "সারাদেশে ডেলিভারি", text: "ঢাকায় ১-২ দিন, ঢাকার বাইরে ২-৪ দিন" },
  { icon: "🔄", title: "সহজ রিটার্ন", text: "পণ্যে সমস্যা থাকলে পরিবর্তন বা ফেরত" },
];

const reviews = [
  { name: "সাবরিনা আক্তার", place: "মিরপুর, ঢাকা", text: "চিয়া সিড আর পামকিন সিড দুটোই খুব ফ্রেশ ছিল। প্যাকেজিংও সুন্দর।" },
  { name: "রাশেদ হাসান", place: "চট্টগ্রাম", text: "অপরাজিতা চা প্রথমবার খেলাম, রং আর স্বাদ দুটোই চমৎকার। ডেলিভারিও দ্রুত।" },
  { name: "নুসরাত জাহান", place: "সিলেট", text: "বিটরুট পাউডার বাচ্চার জন্য নিয়েছিলাম, স্মুদিতে মিশিয়ে দিই। খুব কাজের।" },
];

const faqs = [
  { q: "কিভাবে অর্ডার করব?", a: "পণ্য কার্টে যোগ করে চেকআউট পেজে নাম, ফোন নম্বর ও ঠিকানা দিন। আমাদের প্রতিনিধি ফোন করে অর্ডার নিশ্চিত করবেন।" },
  { q: "ডেলিভারি চার্জ কত?", a: "ঢাকার ভিতরে ৳৬০, ঢাকার আশেপাশে (সাব ঢাকা) ৳৭০ এবং ঢাকার বাইরে ৳১০০।" },
  { q: "পেমেন্ট কিভাবে করব?", a: "এখন আমরা ক্যাশ অন ডেলিভারি নিচ্ছি। পণ্য হাতে পেয়ে ডেলিভারিম্যানকে টাকা দিন।" },
  { q: "পণ্যে সমস্যা থাকলে কী করব?", a: "ডেলিভারির সময়ই পণ্য দেখে নিন। কোনো সমস্যা থাকলে ২৪ ঘণ্টার মধ্যে আমাদের জানান।" },
];

function SectionHead({ title, sub, href }: { title: string; sub?: string; href?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        <h2 className="section-title">{title}</h2>
        {sub && <p className="mt-1 text-muted">{sub}</p>}
      </div>
      {href && (
        <Link href={href} className="shrink-0 font-semibold text-gold-dark hover:underline">
          সব দেখুন →
        </Link>
      )}
    </div>
  );
}

export default function Home() {
  const bestSellers = products.filter((p) => p.bestSeller).slice(0, 8);
  const combos = productsIn("combo");
  const teas = productsIn("herbal-tea").slice(0, 4);
  const nuts = productsIn("nuts").slice(0, 4);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-gold-50 via-cream to-gold-light/60">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-gold/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-leaf-light/15 blur-3xl" />
        <div className="container-pz relative grid items-center gap-10 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-block rounded-full bg-white/80 px-4 py-1.5 text-sm font-semibold text-leaf shadow-sm">
              🌿 ১০০% প্রাকৃতিক · ভেজালমুক্ত
            </span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-leaf-dark md:text-5xl">
              প্রকৃতির <span className="text-gold-dark">খাঁটি স্বাদ</span>,<br /> আপনার দোরগোড়ায়
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted">
              চিয়া সিড থেকে ফুলের চা — বাছাই করা স্বাস্থ্যকর খাবার, স্বাস্থ্যসম্মত প্যাকেটে। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn-gold">এখনই কিনুন</Link>
              <Link href="/category/combo" className="btn-outline">কম্বো অফার দেখুন</Link>
            </div>
            <div className="mt-8 flex gap-8 text-sm">
              <div><p className="text-2xl font-bold text-leaf-dark">{toBn(products.length)}+</p><p className="text-muted">প্রাকৃতিক পণ্য</p></div>
              <div><p className="text-2xl font-bold text-leaf-dark">৬৪</p><p className="text-muted">জেলায় ডেলিভারি</p></div>
              <div><p className="text-2xl font-bold text-leaf-dark">৳৬০</p><p className="text-muted">ঢাকায় ডেলিভারি</p></div>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute inset-6 rounded-full bg-gold/25 blur-2xl" />
            <div className="relative rounded-[2.5rem] bg-white p-8 shadow-xl">
              <Image src="/brand/logo.png" alt="প্রকৃতি জোন" width={480} height={320} priority className="w-full h-auto" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container-pz -mt-8 relative z-10">
        <div className="grid grid-cols-2 gap-4 rounded-3xl bg-white p-6 shadow-md md:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="flex items-start gap-3">
              <span className="text-3xl">{f.icon}</span>
              <div>
                <p className="font-semibold text-leaf-dark">{f.title}</p>
                <p className="text-sm text-muted">{f.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-pz mt-16">
        <SectionHead title="ক্যাটাগরি অনুযায়ী কিনুন" sub="আপনার প্রয়োজনের পণ্যটি খুঁজে নিন" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="group rounded-2xl border border-gold-light bg-white p-5 text-center transition hover:border-gold hover:shadow-md"
            >
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold-50 text-3xl transition group-hover:bg-gold-light">
                {c.icon}
              </span>
              <p className="mt-3 font-semibold text-leaf-dark">{c.nameBn}</p>
              <p className="mt-1 text-xs text-muted">{toBn(productsIn(c.slug).length)}টি পণ্য</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="container-pz mt-16">
        <SectionHead title="সবচেয়ে জনপ্রিয়" sub="গ্রাহকদের সবচেয়ে পছন্দের পণ্য" href="/shop" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {bestSellers.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      {/* Combo banner */}
      <section className="container-pz mt-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-leaf-dark p-8 text-white md:grid-cols-[1fr_2fr] md:p-12">
          <div>
            <p className="font-semibold text-gold">🎁 বিশেষ অফার</p>
            <h2 className="mt-2 text-3xl font-bold">কম্বোতে কিনুন, বেশি সাশ্রয় করুন</h2>
            <p className="mt-3 text-white/75">জনপ্রিয় পণ্যগুলো একসাথে, কম দামে।</p>
            <Link href="/category/combo" className="btn-gold mt-6">সব কম্বো দেখুন</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3 text-ink">
            {combos.map((p) => <ProductCard key={p.slug} product={p} />)}
          </div>
        </div>
      </section>

      {/* Category rows */}
      <section className="container-pz mt-16">
        <SectionHead title="হারবাল ও ফুলের চা" sub="ক্যাফেইনমুক্ত, প্রশান্তির চুমুক" href="/category/herbal-tea" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {teas.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      <section className="container-pz mt-16">
        <SectionHead title="বাদাম ও নাট" sub="প্রতিদিনের এনার্জির জন্য" href="/category/nuts" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {nuts.map((p) => <ProductCard key={p.slug} product={p} />)}
        </div>
      </section>

      {/* Reviews */}
      <section className="mt-20 bg-gold-50 py-16">
        <div className="container-pz">
          <SectionHead title="গ্রাহকরা যা বলছেন" />
          <div className="grid gap-5 md:grid-cols-3">
            {reviews.map((r) => (
              <figure key={r.name} className="rounded-2xl bg-white p-6 shadow-sm">
                <p className="text-gold">★★★★★</p>
                <blockquote className="mt-3 text-ink/90">“{r.text}”</blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold text-leaf-dark">{r.name}</span>
                  <span className="text-muted"> · {r.place}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted">* নমুনা রিভিউ — লঞ্চের পর আসল গ্রাহকের রিভিউ দিয়ে বদলানো হবে।</p>
        </div>
      </section>

      {/* FAQ */}
      <section className="container-pz mt-16 max-w-3xl">
        <SectionHead title="সচরাচর জিজ্ঞাসা" />
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-2xl border border-gold-light bg-white p-5 open:shadow-sm">
              <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-leaf-dark">
                {f.q}
                <span className="text-gold transition group-open:rotate-45">＋</span>
              </summary>
              <p className="mt-3 text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
