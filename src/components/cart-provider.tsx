"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { effectivePrice, isInStock, maxQty, productImage, variantAvailable } from "@/lib/catalog";
import type { CartProduct } from "@/lib/products";

export type CartItem = { slug: string; label: string; qty: number };

/** max: most packets this line can have (stock left, capped at 50). */
export type CartLine = CartItem & { max: number; nameBn: string; image: string; unitPrice: number; lineTotal: number };

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  subtotal: number;
  ready: boolean;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  /** increments on every add, used to replay the cart badge animation */
  bumpKey: number;
  add: (slug: string, label: string, qty?: number) => void;
  setQty: (slug: string, label: string, qty: number) => void;
  remove: (slug: string, label: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "pz-cart-v1";

export function CartProvider({ children, products }: { children: React.ReactNode; products: CartProduct[] }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bumpKey, setBumpKey] = useState(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // storage unavailable: start with an empty cart
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore write failures (private mode etc.)
    }
  }, [items, ready]);

  const add = useCallback((slug: string, label: string, qty = 1) => {
    setItems((prev) => {
      const found = prev.find((i) => i.slug === slug && i.label === label);
      if (found) return prev.map((i) => (i === found ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { slug, label, qty }];
    });
    setBumpKey((k) => k + 1);
  }, []);

  const setQty = useCallback((slug: string, label: string, qty: number) => {
    setItems((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.slug === slug && i.label === label))
        : prev.map((i) => (i.slug === slug && i.label === label ? { ...i, qty } : i)),
    );
  }, []);

  const remove = useCallback((slug: string, label: string) => {
    setItems((prev) => prev.filter((i) => !(i.slug === slug && i.label === label)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const lines: CartLine[] = items.flatMap((item) => {
      // Lines whose product was removed, hidden or sold out drop out of the cart.
      const product = products.find((p) => p.slug === item.slug);
      const variant = product?.variants.find((v) => v.label === item.label);
      if (!product || !variant || !isInStock(product) || !variantAvailable(variant)) return [];
      const unitPrice = effectivePrice(variant);
      // Never more than what is left in stock.
      const max = maxQty(variant);
      const qty = Math.min(item.qty, max);
      return [{ ...item, qty, max, nameBn: product.nameBn, image: productImage(product), unitPrice, lineTotal: unitPrice * qty }];
    });
    return {
      items,
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: lines.reduce((n, l) => n + l.lineTotal, 0),
      ready,
      drawerOpen,
      setDrawerOpen,
      bumpKey,
      add,
      setQty,
      remove,
      clear,
    };
  }, [items, products, ready, drawerOpen, bumpKey, add, setQty, remove, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
