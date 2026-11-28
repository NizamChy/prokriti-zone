import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "আমাদের সম্পর্কে" };

export default function AboutPage() {
  return (
    <div className="container-pz max-w-3xl py-12">
      <h1 className="section-title">আমাদের সম্পর্কে</h1>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/85">
        <p>
          প্রকৃতি জোন শুরু হয়েছে একটি সহজ বিশ্বাস থেকে: প্রতিদিনের খাবার হোক খাঁটি, প্রাকৃতিক ও ভেজালমুক্ত। আমরা
          বাছাই করা সিড, সুপারফুড পাউডার, মসলা, বাদাম, হারবাল চা ও ঐতিহ্যবাহী নাস্তা সরাসরি আপনার ঘরে পৌঁছে দিই।
        </p>
        <p>
          প্রতিটি পণ্য আমরা নিজেরা যাচাই করি, স্বাস্থ্যসম্মতভাবে প্যাকেট করি এবং কোনো প্রিজারভেটিভ বা কৃত্রিম রং
          ব্যবহার করি না।
        </p>
      </div>
      <Link href="/shop" className="btn btn-gold mt-8">আমাদের পণ্য দেখুন</Link>
    </div>
  );
}
