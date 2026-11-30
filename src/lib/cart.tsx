import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const CART_KEY = "sharmas-order-cart";

export type CartItem = {
  id: string;
  name: string;
  pricePaise: number;
  qty: number;
  imageUrl?: string;
  veg: boolean;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotalPaise: number;
  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQuantity: (id: string, qty: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((value): CartItem[] => {
      if (!value || typeof value !== "object") return [];
      const item = value as Record<string, unknown>;
      if (
        typeof item["id"] !== "string" ||
        typeof item["name"] !== "string" ||
        typeof item["pricePaise"] !== "number" ||
        !Number.isInteger(item["pricePaise"]) ||
        typeof item["qty"] !== "number" ||
        !Number.isInteger(item["qty"]) ||
        item["qty"] < 1 ||
        typeof item["veg"] !== "boolean"
      ) return [];
      return [{
        id: item["id"],
        name: item["name"],
        pricePaise: item["pricePaise"],
        qty: Math.min(item["qty"], 99),
        veg: item["veg"],
        ...(typeof item["imageUrl"] === "string" ? { imageUrl: item["imageUrl"] } : {}),
      }];
    });
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restored, setRestored] = useState(false);

  useEffect(() => {
    setItems(readStoredCart());
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // Ordering still works for this visit when browser storage is unavailable.
    }
  }, [items, restored]);

  const value = useMemo<CartContextValue>(() => ({
    items,
    count: items.reduce((total, item) => total + item.qty, 0),
    subtotalPaise: items.reduce((total, item) => total + item.pricePaise * item.qty, 0),
    addItem: (item, qty = 1) => {
      const amount = Math.max(1, Math.min(99, Math.trunc(qty)));
      setItems((current) => {
        const existing = current.find((entry) => entry.id === item.id);
        if (!existing) return [...current, { ...item, qty: amount }];
        return current.map((entry) => entry.id === item.id ? { ...entry, qty: Math.min(99, entry.qty + amount) } : entry);
      });
    },
    setQuantity: (id, qty) => {
      const amount = Math.trunc(qty);
      setItems((current) => amount < 1
        ? current.filter((item) => item.id !== id)
        : current.map((item) => item.id === id ? { ...item, qty: Math.min(99, amount) } : item));
    },
    removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
    clearCart: () => setItems([]),
  }), [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}
