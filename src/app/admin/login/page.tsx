import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "লগইন" };

export default function AdminLogin() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <Image src="/brand/logo.png" alt="প্রকৃতি জোন" width={154} height={120} className="mx-auto h-24 w-auto" priority />
        <h1 className="mt-6 text-center text-2xl font-bold">অ্যাডমিন প্যানেল</h1>
        <p className="mt-1 text-center text-sm text-muted">অর্ডার দেখতে ও আপডেট করতে লগইন করুন</p>
        <LoginForm />
      </div>
    </main>
  );
}
