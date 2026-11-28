import { CartDrawer } from "@/components/cart-drawer";
import { CartProvider } from "@/components/cart-provider";
import { FloatingCart } from "@/components/floating-cart";
import { FloatingContact } from "@/components/floating-contact";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getCartProducts } from "@/lib/products";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const products = await getCartProducts();
  return (
    <CartProvider products={products}>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingCart />
      <FloatingContact />
      <CartDrawer />
    </CartProvider>
  );
}
