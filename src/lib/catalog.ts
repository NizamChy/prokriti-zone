// Product catalog for Prokriti Zone.
// Prices follow Falaq Food (falaqfood.com) where a matching product exists;
// the rest are placeholders to be confirmed by the business (see README).
// Since the products table exists, this list is only the seed (supabase/migrations)
// and the fallback when Supabase is not configured. Live data: src/lib/products.ts.

/** stock: packets left; missing or null = not counted (always available). */
export type Variant = { label: string; price: number; salePrice?: number; stock?: number | null };

export type Category = {
  slug: string;
  nameBn: string;
  nameEn: string;
  blurb: string;
  /** uploaded photo URL (admin) */
  image?: string;
  /** product slug whose bundled photo stands in when there is no image */
  cover?: string;
};

export type Slide = { id: string; image: string; title: string; text: string; ctaLabel: string; ctaHref: string };

export type Product = {
  slug: string;
  nameBn: string;
  nameEn: string;
  category: string;
  short: string;
  benefits: string[];
  usage: string;
  variants: Variant[];
  bestSeller?: boolean;
  isNew?: boolean;
  /** false = shown but cannot be ordered */
  inStock?: boolean;
  /** uploaded photo URL; falls back to /images/products/<slug>.jpg */
  image?: string;
  /** extra photos shown after the main one */
  gallery?: string[];
  /** picked by the admin for "আজকের অফার" */
  deal?: boolean;
};

/** Seed and fallback (no Supabase). Live data: getCategories() in src/lib/products.ts. */
export const seedCategories: Category[] = [
  { slug: "seeds", nameBn: "বীজ ও সিড", nameEn: "Seeds", blurb: "ফাইবার ও ওমেগা-৩ এর প্রাকৃতিক উৎস", cover: "chia-seed" },
  { slug: "superfood-powder", nameBn: "সুপারফুড পাউডার", nameEn: "Superfood Powder", blurb: "প্রতিদিনের পুষ্টি, এক চামচে", cover: "beetroot-powder" },
  { slug: "spice-powder", nameBn: "মসলা পাউডার", nameEn: "Spice Powder", blurb: "ভেজালমুক্ত ঘরোয়া মসলা", cover: "chili-powder" },
  { slug: "leafy-powder", nameBn: "শাক পাউডার", nameEn: "Leafy Green Powder", blurb: "সবুজ শাকের গুণ, সারা বছর", cover: "spinach-powder" },
  { slug: "nuts", nameBn: "বাদাম ও নাট", nameEn: "Nuts", blurb: "বাছাই করা প্রিমিয়াম বাদাম", cover: "cashew-nut" },
  { slug: "herbal-tea", nameBn: "হারবাল ও ফুলের চা", nameEn: "Herbal & Flower Tea", blurb: "ক্যাফেইনমুক্ত প্রশান্তির চা", cover: "butterfly-pea-tea" },
  { slug: "traditional-snacks", nameBn: "ঐতিহ্যবাহী নাস্তা", nameEn: "Traditional Snacks", blurb: "গ্রামের স্বাদ, ঘরে বানানো", cover: "narkel-naru" },
  { slug: "beauty", nameBn: "রূপচর্চা", nameEn: "Beauty", blurb: "প্রাকৃতিক রূপচর্চার উপকরণ", cover: "mehedi-powder" },
  { slug: "combo", nameBn: "কম্বো অফার", nameEn: "Combo Offers", blurb: "একসাথে কিনলে বেশি সাশ্রয়", cover: "pumpkin-sunflower-combo" },
];

// Shorthand helpers to keep the list readable.
const v = (label: string, price: number, salePrice?: number): Variant => ({ label, price, salePrice });

type P = Omit<Product, "benefits" | "usage"> & { benefits?: string[]; usage?: string };

const raw: P[] = [
  // বীজ ও সিড
  { slug: "chia-seed", nameBn: "চিয়া সিড", nameEn: "Chia Seed", category: "seeds", bestSeller: true,
    short: "ওমেগা-৩, ফাইবার ও প্রোটিনে ভরপুর প্রিমিয়াম চিয়া সিড।",
    benefits: ["হজমে সাহায্য করে", "দীর্ঘক্ষণ পেট ভরা রাখে", "ওমেগা-৩ ফ্যাটি অ্যাসিডের ভালো উৎস"],
    usage: "১ চামচ চিয়া সিড ১ গ্লাস পানিতে ১০-১৫ মিনিট ভিজিয়ে পান করুন। দই, স্মুদি বা ওটসের সাথেও খাওয়া যায়।",
    variants: [v("250g", 400, 350), v("500g", 750, 650), v("1kg", 1400, 1200)] },
  { slug: "seed-mix", nameBn: "সিড মিক্স", nameEn: "Seed Mix", category: "seeds", bestSeller: true,
    short: "চিয়া, পামকিন, সূর্যমুখী ও তিসির স্বাস্থ্যকর মিশ্রণ।",
    variants: [v("250g", 480, 420), v("500g", 900, 750)] },
  { slug: "isabgol-husk", nameBn: "ইসবগুলের ভুসি", nameEn: "Psyllium Husk", category: "seeds",
    short: "কোষ্ঠকাঠিন্য দূর করতে প্রাকৃতিক ফাইবার।",
    variants: [v("100g", 250, 220), v("250g", 550, 480)] },
  { slug: "pumpkin-seed", nameBn: "পামকিন সিড", nameEn: "Pumpkin Seed", category: "seeds", bestSeller: true,
    short: "জিংক ও ম্যাগনেসিয়ামে সমৃদ্ধ মিষ্টিকুমড়ার বীজ।",
    variants: [v("250g", 400, 350), v("500g", 780, 650), v("1kg", 1500, 1200)] },
  { slug: "sunflower-seed", nameBn: "সূর্যমুখী বীজ", nameEn: "Sunflower Seed", category: "seeds",
    short: "ভিটামিন-ই সমৃদ্ধ খোসা ছাড়ানো সূর্যমুখী বীজ।",
    variants: [v("250g", 400, 350), v("500g", 750, 650)] },
  { slug: "tokma", nameBn: "তোকমা দানা", nameEn: "Basil Seed (Tokma)", category: "seeds",
    short: "শরবতে শরীর ঠান্ডা রাখার জন্য তোকমা দানা।",
    variants: [v("100g", 180, 150), v("250g", 400, 350)] },

  // সুপারফুড পাউডার
  { slug: "date-powder", nameBn: "খেজুর পাউডার", nameEn: "Date Powder", category: "superfood-powder",
    short: "চিনির প্রাকৃতিক বিকল্প, খেজুর থেকে তৈরি।",
    variants: [v("250g", 450, 400), v("500g", 850, 750)] },
  { slug: "beetroot-powder", nameBn: "বিটরুট পাউডার", nameEn: "Beetroot Powder", category: "superfood-powder", bestSeller: true,
    short: "রক্তস্বল্পতা ও এনার্জির জন্য স্প্রে-ড্রাইড বিটরুট।",
    variants: [v("100g", 300, 250), v("250g", 700, 580)] },
  { slug: "mushroom-powder", nameBn: "মাশরুম পাউডার", nameEn: "Mushroom Powder", category: "superfood-powder",
    short: "প্রোটিন ও রোগ প্রতিরোধে সহায়ক মাশরুম পাউডার।",
    variants: [v("100g", 350, 300), v("250g", 800, 700)] },
  { slug: "amla-powder", nameBn: "আমলকী পাউডার", nameEn: "Amla Powder", category: "superfood-powder",
    short: "ভিটামিন-সি এর প্রাকৃতিক ভাণ্ডার।",
    variants: [v("100g", 200, 170), v("250g", 450, 380)] },
  { slug: "tomato-powder", nameBn: "টমেটো পাউডার", nameEn: "Tomato Powder", category: "superfood-powder",
    short: "রান্না ও রূপচর্চায় ব্যবহারযোগ্য টমেটো পাউডার।",
    variants: [v("100g", 250, 220), v("250g", 580, 500)] },
  { slug: "ginseng-powder", nameBn: "জিনসেং পাউডার", nameEn: "Ginseng Powder", category: "superfood-powder", isNew: true,
    short: "শক্তি ও মনোযোগ বাড়াতে জিনসেং মূলের পাউডার।",
    variants: [v("100g", 550, 480), v("250g", 1250, 1100)] },
  { slug: "ashwagandha-powder", nameBn: "অশ্বগন্ধা পাউডার", nameEn: "Ashwagandha Powder", category: "superfood-powder", isNew: true,
    short: "মানসিক চাপ কমাতে আয়ুর্বেদিক অশ্বগন্ধা।",
    variants: [v("100g", 300, 260), v("250g", 700, 600)] },

  // মসলা পাউডার
  { slug: "garlic-powder", nameBn: "রসুন পাউডার", nameEn: "Garlic Powder", category: "spice-powder",
    short: "রান্নায় তাৎক্ষণিক রসুনের স্বাদ ও ঘ্রাণ।",
    variants: [v("100g", 180, 160), v("250g", 420, 380)] },
  { slug: "onion-powder", nameBn: "পেঁয়াজ পাউডার", nameEn: "Onion Powder", category: "spice-powder",
    short: "পেঁয়াজ কাটার ঝামেলা ছাড়াই সুস্বাদু রান্না।",
    variants: [v("100g", 160, 140), v("250g", 380, 340)] },
  { slug: "ginger-powder", nameBn: "আদা পাউডার", nameEn: "Ginger Powder", category: "spice-powder",
    short: "রান্না ও চায়ের জন্য শুকনো আদার গুঁড়া।",
    variants: [v("100g", 180, 160), v("250g", 420, 380)] },
  { slug: "chili-powder", nameBn: "মরিচ পাউডার", nameEn: "Chili Powder", category: "spice-powder", bestSeller: true,
    short: "ঝাল ও রঙে ভরপুর বাছাই করা মরিচের গুঁড়া।",
    variants: [v("250g", 250, 230), v("500g", 460)] },
  { slug: "coriander-powder", nameBn: "ধনিয়া পাউডার", nameEn: "Coriander Powder", category: "spice-powder",
    short: "ঘ্রাণে অনন্য খাঁটি ধনিয়ার গুঁড়া।",
    variants: [v("250g", 180, 170), v("500g", 330)] },
  { slug: "mint-powder", nameBn: "পুদিনা পাতার পাউডার", nameEn: "Mint Leaf Powder", category: "spice-powder",
    short: "চাটনি, শরবত ও রান্নায় সতেজ পুদিনার স্বাদ।",
    variants: [v("100g", 200, 180)] },
  { slug: "cinnamon-powder", nameBn: "দারুচিনি পাউডার", nameEn: "Cinnamon Powder", category: "spice-powder",
    short: "রক্তে শর্করা নিয়ন্ত্রণে সহায়ক দারুচিনি।",
    variants: [v("100g", 220, 200), v("250g", 520, 480)] },
  { slug: "chui-jhal-powder", nameBn: "চুইঝাল পাউডার", nameEn: "Chui Jhal Powder", category: "spice-powder", isNew: true,
    short: "খুলনার বিখ্যাত চুইঝালের অনন্য ঝাল ও ঘ্রাণ।",
    variants: [v("100g", 280, 250), v("250g", 650, 580)] },

  // শাক পাউডার
  { slug: "red-amaranth-powder", nameBn: "লালশাক পাউডার", nameEn: "Red Amaranth Powder", category: "leafy-powder",
    short: "আয়রন সমৃদ্ধ লালশাকের পাউডার।",
    variants: [v("100g", 220, 190)] },
  { slug: "spinach-powder", nameBn: "পালংশাক পাউডার", nameEn: "Spinach Powder", category: "leafy-powder",
    short: "স্মুদি, রুটি ও স্যুপে মেশানোর জন্য পালংশাক।",
    variants: [v("100g", 220, 190)] },
  { slug: "water-spinach-powder", nameBn: "কলমিশাক পাউডার", nameEn: "Water Spinach Powder", category: "leafy-powder",
    short: "ভিটামিন-এ সমৃদ্ধ কলমিশাকের পাউডার।",
    variants: [v("100g", 220, 190)] },
  { slug: "malabar-spinach-powder", nameBn: "পুঁইশাক পাউডার", nameEn: "Malabar Spinach Powder", category: "leafy-powder",
    short: "হজমবান্ধব পুঁইশাকের পাউডার।",
    variants: [v("100g", 220, 190)] },

  // বাদাম ও নাট
  { slug: "cashew-nut", nameBn: "কাজুবাদাম", nameEn: "Cashew Nut", category: "nuts", bestSeller: true,
    short: "বড় দানার রোস্টেড প্রিমিয়াম কাজুবাদাম।",
    variants: [v("250g", 750, 650), v("500g", 1500, 1200), v("1kg", 2600, 2200)] },
  { slug: "almond", nameBn: "কাঠবাদাম", nameEn: "Almond", category: "nuts", bestSeller: true,
    short: "মস্তিষ্ক ও ত্বকের জন্য প্রিমিয়াম কাঠবাদাম।",
    variants: [v("250g", 550, 500), v("500g", 1050, 950), v("1kg", 1950, 1750)] },
  { slug: "peanut", nameBn: "চিনাবাদাম", nameEn: "Peanut", category: "nuts",
    short: "ভাজা খোসাছাড়া দেশি চিনাবাদাম।",
    variants: [v("500g", 250, 220), v("1kg", 480, 420)] },
  { slug: "mixed-nuts", nameBn: "মিক্সড নাট", nameEn: "Mixed Nuts", category: "nuts",
    short: "কাজু, কাঠবাদাম, আখরোট ও কিসমিসের মিশ্রণ।",
    variants: [v("250g", 650, 550), v("500g", 1200, 1000)] },
  { slug: "walnut", nameBn: "আখরোট", nameEn: "Walnut", category: "nuts",
    short: "ওমেগা-৩ সমৃদ্ধ খোসাছাড়া আখরোট।",
    variants: [v("250g", 550, 480), v("500g", 1000, 900), v("1kg", 1900, 1700)] },

  // হারবাল ও ফুলের চা
  { slug: "rose-tea", nameBn: "গোলাপ ফুলের চা", nameEn: "Rose Tea", category: "herbal-tea",
    short: "মন ভালো করা সুগন্ধি গোলাপ পাপড়ির চা।", variants: [v("50g", 350, 300)] },
  { slug: "sunflower-tea", nameBn: "সূর্যমুখী ফুলের চা", nameEn: "Sunflower Tea", category: "herbal-tea",
    short: "হালকা স্বাদের সূর্যমুখী ফুলের চা।", variants: [v("50g", 350, 300)] },
  { slug: "butterfly-pea-tea", nameBn: "অপরাজিতা ফুলের চা", nameEn: "Butterfly Pea Tea", category: "herbal-tea", bestSeller: true,
    short: "নীল রঙের অ্যান্টিঅক্সিডেন্ট সমৃদ্ধ অপরাজিতা চা।", variants: [v("50g", 350, 300), v("100g", 650, 550)] },
  { slug: "roselle-tea", nameBn: "রোজেলা (লাল চুকাই) চা", nameEn: "Roselle Tea", category: "herbal-tea", bestSeller: true,
    short: "টক-মিষ্টি স্বাদের রোজেলা, রক্তচাপ নিয়ন্ত্রণে সহায়ক।", variants: [v("50g", 350, 300), v("100g", 1000, 650)] },
  { slug: "mint-tea", nameBn: "পুদিনা পাতার চা", nameEn: "Mint Tea", category: "herbal-tea",
    short: "সতেজ অনুভূতির পুদিনা চা।", variants: [v("50g", 250, 220)] },
  { slug: "jasmine-tea", nameBn: "জুঁই ফুলের চা", nameEn: "Jasmine Tea", category: "herbal-tea",
    short: "মিষ্টি ঘ্রাণের জুঁই ফুলের চা।", variants: [v("50g", 380, 330)] },
  { slug: "calendula-tea", nameBn: "ক্যালেন্ডুলা চা", nameEn: "Calendula Tea", category: "herbal-tea", isNew: true,
    short: "ত্বক ও হজমের জন্য ক্যালেন্ডুলা ফুলের চা।", variants: [v("50g", 380, 330)] },
  { slug: "ginger-tea", nameBn: "আদা চা", nameEn: "Ginger Tea", category: "herbal-tea",
    short: "সর্দি-কাশিতে আরামদায়ক আদা চা।", variants: [v("100g", 250, 220)] },
  { slug: "tulsi-tea", nameBn: "তুলসী চা", nameEn: "Tulsi Tea", category: "herbal-tea",
    short: "রোগ প্রতিরোধে তুলসী পাতার চা।", variants: [v("50g", 250, 220)] },
  { slug: "orange-tea", nameBn: "কমলার খোসার চা", nameEn: "Orange Peel Tea", category: "herbal-tea",
    short: "ভিটামিন-সি সমৃদ্ধ কমলার খোসার চা।", variants: [v("50g", 280, 250)] },
  { slug: "cardamom-tea", nameBn: "এলাচ চা", nameEn: "Cardamom Tea", category: "herbal-tea",
    short: "সুগন্ধি এলাচের চা।", variants: [v("100g", 350, 300)] },
  { slug: "clove-tea", nameBn: "লবঙ্গ চা", nameEn: "Clove Tea", category: "herbal-tea",
    short: "গলা ব্যথা ও হজমে লবঙ্গ চা।", variants: [v("100g", 350, 300)] },
  { slug: "ginger-turmeric-tea", nameBn: "আদা-হলুদ চা", nameEn: "Ginger Turmeric Tea", category: "herbal-tea", isNew: true,
    short: "প্রদাহ কমাতে আদা ও হলুদের মিশ্রণ।", variants: [v("100g", 300, 260)] },

  // ঐতিহ্যবাহী নাস্তা
  { slug: "muri-moa", nameBn: "মুড়ির মোয়া", nameEn: "Puffed Rice Moa", category: "traditional-snacks",
    short: "খেজুরের গুড়ে বানানো মচমচে মুড়ির মোয়া।", variants: [v("10 pcs", 200, 180)] },
  { slug: "til-naru", nameBn: "তিলের নাড়ু", nameEn: "Sesame Naru", category: "traditional-snacks",
    short: "গুড় ও তিলের ঐতিহ্যবাহী নাড়ু।", variants: [v("250g", 250, 220)] },
  { slug: "narkel-naru", nameBn: "নারকেলের নাড়ু", nameEn: "Coconut Naru", category: "traditional-snacks", bestSeller: true,
    short: "ঘরে বানানো নারকেল ও গুড়ের নাড়ু।", variants: [v("250g", 280, 250)] },

  // রূপচর্চা
  { slug: "mehedi-powder", nameBn: "মেহেদি পাউডার", nameEn: "Henna Powder", category: "beauty",
    short: "চুল ও হাতের জন্য খাঁটি মেহেদি পাতার গুঁড়া।",
    usage: "পরিমাণমতো পানি বা চা-পানির সাথে মিশিয়ে ২-৩ ঘণ্টা রেখে ব্যবহার করুন।",
    variants: [v("100g", 150, 120)] },

  // কম্বো
  { slug: "beetroot-mushroom-combo", nameBn: "বিটরুট + মাশরুম পাউডার কম্বো", nameEn: "Beetroot + Mushroom Combo", category: "combo",
    short: "এনার্জি ও প্রোটিনের জন্য সেরা জুটি।", variants: [v("100g + 100g", 650, 520)] },
  { slug: "amla-tomato-combo", nameBn: "আমলকী + টমেটো পাউডার কম্বো", nameEn: "Amla + Tomato Combo", category: "combo",
    short: "ভিটামিন-সি ও ত্বকের যত্নে।", variants: [v("100g + 100g", 450, 380)] },
  { slug: "pumpkin-sunflower-combo", nameBn: "পামকিন + সূর্যমুখী বীজ কম্বো", nameEn: "Pumpkin + Sunflower Combo", category: "combo",
    short: "দুই সুপার সিড, এক প্যাকেজে।", variants: [v("500g + 500g", 1200, 1050)] },
];

const defaultBenefits = ["১০০% প্রাকৃতিক উপাদান", "কোনো প্রিজারভেটিভ বা কৃত্রিম রং নেই", "স্বাস্থ্যসম্মতভাবে প্যাকেটজাত"];
const defaultUsage = "প্যাকেটের নির্দেশনা অনুযায়ী পরিমাণমতো ব্যবহার করুন। ঠান্ডা ও শুকনো স্থানে মুখবন্ধ অবস্থায় সংরক্ষণ করুন।";

export const seedProducts: Product[] = raw.map((p) => ({
  ...p,
  benefits: p.benefits ?? defaultBenefits,
  usage: p.usage ?? defaultUsage,
}));

/** Seed and fallback for the hero slider. Live data: getSlides() in src/lib/products.ts. */
export const seedSlides: Slide[] = [
  {
    id: "seed-1",
    image: "/images/site/hero-1.jpg",
    title: "প্রকৃতির খাঁটি স্বাদ, আপনার দোরগোড়ায়",
    text: "বাছাই করা সিড, বাদাম ও মসলা, ভেজাল ছাড়া",
    ctaLabel: "এখনই কিনুন",
    ctaHref: "/shop",
  },
  {
    id: "seed-2",
    image: "/images/site/hero-2.jpg",
    title: "এক কাপ ফুলের চায়ে দিনের প্রশান্তি",
    text: "অপরাজিতা, রোজেলা, গোলাপসহ ১৩ রকমের হারবাল চা",
    ctaLabel: "চা দেখুন",
    ctaHref: "/category/herbal-tea",
  },
  {
    id: "seed-3",
    image: "/images/site/section-bg.jpg",
    title: "কম্বোতে কিনুন, বেশি সাশ্রয় করুন",
    text: "জনপ্রিয় পণ্যগুলো একসাথে, কম দামে",
    ctaLabel: "কম্বো অফার দেখুন",
    ctaHref: "/category/combo",
  },
];

export const effectivePrice = (variant: Variant) => variant.salePrice ?? variant.price;
export const discountPercent = (variant: Variant) =>
  variant.salePrice ? Math.round((1 - variant.salePrice / variant.price) * 100) : 0;

const bnDigits = "০১২৩৪৫৬৭৮৯";
export const toBn = (n: number | string) => String(n).replace(/\d/g, (d) => bnDigits[Number(d)]);
export const taka = (n: number) => `৳${toBn(n.toLocaleString("en-IN"))}`;

export const productImage = (p: { slug: string; image?: string | null }) => p.image || `/images/products/${p.slug}.jpg`;
export const categoryImage = (c: Pick<Category, "image" | "cover">) =>
  c.image || (c.cover ? productImage({ slug: c.cover }) : "/images/site/section-bg.jpg");

/** Stock at or below this shows "মাত্র Xটি বাকি" and the admin's low-stock flag. */
export const LOW_STOCK = 5;
export const isCounted = (v: Variant): v is Variant & { stock: number } => typeof v.stock === "number";
export const variantAvailable = (v: Variant) => !isCounted(v) || v.stock > 0;
/** Orderable: switched on by the admin and at least one weight left. */
export const isInStock = (p: { inStock?: boolean; variants: Variant[] }) => p.inStock !== false && p.variants.some(variantAvailable);
/** Most packets of one variant that fit in a single order. */
export const maxQty = (v: Variant) => (isCounted(v) ? Math.min(50, Math.max(0, v.stock)) : 50);
export const firstAvailable = (p: { variants: Variant[] }) => p.variants.find(variantAvailable) ?? p.variants[0];

/** Lowest and highest selling price across a product's variants. */
export const priceRange = (p: Product) => {
  const prices = p.variants.map(effectivePrice);
  return { min: Math.min(...prices), max: Math.max(...prices) };
};
export const bestDiscount = (p: Product) => Math.max(...p.variants.map(discountPercent));
