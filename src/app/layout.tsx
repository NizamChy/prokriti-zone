import type { Metadata } from "next";
import { Hind_Siliguri, Poppins } from "next/font/google";
import { CartProvider } from "@/components/cart-provider";
import { FloatingContact } from "@/components/floating-contact";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { site } from "@/lib/site";
import "./globals.css";

const bn = Hind_Siliguri({
  variable: "--font-bn",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

const en = Poppins({
  variable: "--font-en",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | ${site.nameEn} — খাঁটি প্রাকৃতিক খাবার`,
    template: `%s | ${site.name}`,
  },
  description:
    "চিয়া সিড, সুপারফুড পাউডার, মসলা, বাদাম ও হারবাল চা — ১০০% প্রাকৃতিক ও ভেজালমুক্ত। সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  icons: { icon: "/brand/logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${bn.variable} ${en.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingContact />
        </CartProvider>
      </body>
    </html>
  );
}
