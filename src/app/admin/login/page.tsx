import type { Metadata } from "next";
import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "লগইন" };

export default function AdminLogin() {
  return (
    <main className="grid flex-1 place-items-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mx-auto w-fit rounded-2xl bg-white p-3 shadow-soft">
          <Image src="/brand/logo.png" alt="প্রকৃতি জোন" width={120} height={120} className="h-20 w-auto" priority />
        </div>
        <h1 className="mt-6 text-center text-2xl font-bold">অ্যাডমিন প্যানেল</h1>
        <p className="mt-1 text-center text-sm text-muted">অর্ডার দেখতে ও আপডেট করতে লগইন করুন</p>
        <LoginForm />
      </div>
    </main>
  );
}
