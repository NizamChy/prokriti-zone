import type { Metadata } from "next";
import { site } from "@/lib/site";
import { TrackForm } from "./track-form";

export const metadata: Metadata = { title: "অর্ডার ট্র্যাক" };

export default function TrackOrderPage() {
  return (
    <div className="container-pz max-w-xl py-12">
      <h1 className="section-title">অর্ডার ট্র্যাক করুন</h1>
      <p className="mt-2 text-muted">অর্ডার নম্বর আর যে মোবাইল নম্বর দিয়ে অর্ডার করেছেন সেটি দিন।</p>
      <TrackForm />
      <p className="mt-6 text-sm text-muted">
        কোনো প্রশ্ন থাকলে কল করুন <a href={`tel:${site.hotline}`} className="font-en font-semibold text-gold-dark">{site.hotline}</a>
      </p>
    </div>
  );
}
