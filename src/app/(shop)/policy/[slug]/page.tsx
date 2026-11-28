import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { deliveryZones } from "@/lib/site";

// Draft policy text; review with the business before launch.
const policies: Record<string, { title: string; body: string[] }> = {
  shipping: {
    title: "ডেলিভারি নীতি",
    body: [
      ...deliveryZones.map((z) => `${z.nameBn}: ডেলিভারি চার্জ ৳${z.charge}।`),
      "ঢাকার ভিতরে সাধারণত ১-২ দিন এবং ঢাকার বাইরে ২-৪ কর্মদিবসের মধ্যে ডেলিভারি দেওয়া হয়।",
      "অর্ডার দেওয়ার পর আমাদের প্রতিনিধি ফোন করে অর্ডার নিশ্চিত করবেন, তারপর পণ্য পাঠানো হবে।",
    ],
  },
  return: {
    title: "রিটার্ন ও রিফান্ড নীতি",
    body: [
      "ডেলিভারির সময় পণ্য দেখে নিন। ক্ষতিগ্রস্ত বা ভুল পণ্য হলে তখনই ফেরত দিতে পারবেন।",
      "পরে কোনো সমস্যা পেলে ডেলিভারির ২৪ ঘণ্টার মধ্যে ছবিসহ আমাদের জানান।",
      "খাদ্যপণ্যের প্যাকেট খোলা হলে স্বাস্থ্যগত কারণে তা ফেরত নেওয়া সম্ভব নয়।",
    ],
  },
  privacy: {
    title: "প্রাইভেসি পলিসি",
    body: [
      "অর্ডার প্রক্রিয়ার জন্য আমরা শুধু আপনার নাম, ফোন নম্বর ও ঠিকানা সংগ্রহ করি।",
      "এই তথ্য শুধু ডেলিভারি ও গ্রাহকসেবার কাজে ব্যবহার হয় এবং কুরিয়ার ছাড়া কোনো তৃতীয় পক্ষকে দেওয়া হয় না।",
    ],
  },
  terms: {
    title: "শর্তাবলী",
    body: [
      "ওয়েবসাইটের দাম ও অফার পূর্ব ঘোষণা ছাড়াই পরিবর্তন হতে পারে।",
      "স্টক শেষ হলে অর্ডার বাতিল হতে পারে; সেক্ষেত্রে আমরা ফোনে জানিয়ে দেব।",
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(policies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/policy/[slug]">): Promise<Metadata> {
  const p = policies[(await params).slug];
  return p ? { title: p.title } : {};
}

async function PolicyPageContent({ params }: { params: PageProps<"/policy/[slug]">["params"] }) {
  const policy = policies[(await params).slug];
  if (!policy) notFound();
  return (
    <div className="container-pz max-w-3xl py-12">
      <h1 className="section-title">{policy.title}</h1>
      <ul className="mt-6 space-y-3 text-lg leading-relaxed text-ink/85">
        {policy.body.map((line) => (
          <li key={line} className="flex gap-2"><span className="text-gold">•</span>{line}</li>
        ))}
      </ul>
    </div>
  );
}

// params are read inside <Suspense> so navigation shows the skeleton instantly.
export default function PolicyPage({ params }: PageProps<"/policy/[slug]">) {
  return (
    <Suspense fallback={<div className="container-pz max-w-3xl animate-pulse py-12"><div className="h-10 w-1/2 rounded bg-sand" /><div className="mt-6 h-48 rounded bg-sand" /></div>}>
      <PolicyPageContent params={params} />
    </Suspense>
  );
}
