import type { Metadata } from "next";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "চেকআউট" };

export default function CheckoutPage() {
  return (
    <div className="container-pz py-10">
      <h1 className="section-title">চেকআউট</h1>
      <p className="mt-1 text-muted">অর্ডার করতে নিচের তথ্যগুলো দিন। আমাদের প্রতিনিধি ফোন করে অর্ডার নিশ্চিত করবেন।</p>
      <CheckoutForm />
    </div>
  );
}
