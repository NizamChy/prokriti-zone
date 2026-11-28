import type { Metadata, Viewport } from "next";
import { Hind_Siliguri, Lato } from "next/font/google";
import { CartDrawer } from "@/components/cart-drawer";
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
  display: "swap",
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | খাঁটি প্রাকৃতিক খাবার অনলাইনে`,
    template: `%s | ${site.name}`,
  },
  description:
    "চিয়া সিড, সুপারফুড পাউডার, মসলা, বাদাম ও হারবাল চা। ১০০% প্রাকৃতিক ও ভেজালমুক্ত, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।",
  icons: { icon: "/brand/logo.png" },
  openGraph: { siteName: site.nameEn, locale: "bn_BD", type: "website" },
};

export const viewport: Viewport = { themeColor: "#c8961e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="bn" className={`${bn.variable} ${lato.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingContact />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
