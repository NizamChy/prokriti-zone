import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { FloatingCart } from "@/components/floating-cart";
import { FloatingContact } from "@/components/floating-contact";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getCartProducts, getCategories } from "@/lib/products";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const [products, categories] = await Promise.all([getCartProducts(), getCategories()]);
  return (
    <CartProvider products={products}>
      <Header categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingCart />
      <FloatingContact />
      <CartDrawer />
    </CartProvider>
  );
}
