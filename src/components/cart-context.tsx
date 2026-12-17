"use client";

// কার্ট ব্রাউজারে (localStorage) রাখা হয় — ডাটাবেসে নয়।
// তাই পেজ রিফ্রেশ করলেও কার্ট হারায় না।
// CartProvider পুরো অ্যাপকে কার্টের তথ্য দেয়; useCart() দিয়ে যেকোনো কম্পোনেন্ট কার্ট পড়তে/বদলাতে পারে।

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

// কার্টের এক আইটেম: কোন খাবার, কত পিস (দাম-নামও রাখি যাতে কার্ট পেজে দেখানো সহজ হয়)
export type CartItem = {
  id: string;
  name: string;
  price: number; // টাকা
  imageUrl: string | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  loaded: boolean; // localStorage থেকে পড়া শেষ হয়েছে কি না
  addItem: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "restaurant_cart";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // ১) পেজ খুললে localStorage থেকে আগের কার্ট পড়ি
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setItems(JSON.parse(saved));
    } catch {
      // ভুল ডেটা থাকলে কিছু না করে খালি কার্ট দিয়ে শুরু করি
    }
    setLoaded(true);
  }, []);

  // ২) কার্ট বদলালে localStorage-এ সেভ করি (প্রথম লোড শেষ হওয়ার পরে)
  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, loaded]);

  // কার্টে যোগ: আগে থাকলে পিস ১ বাড়ে, না থাকলে নতুন আইটেম যোগ হয়
  function addItem(item: Omit<CartItem, "quantity">) {
    setItems((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  }

  // পিস বদলানো: ০ বা কম হলে আইটেম বাদ যায়
  function setQuantity(id: string, quantity: number) {
    setItems((prev) =>
      quantity <= 0
        ? prev.filter((i) => i.id !== id)
        : prev.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  }

  function removeItem(id: string) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loaded,
        addItem,
        setQuantity,
        removeItem,
        clearCart,
        totalItems,
        totalPrice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// কম্পোনেন্টে কার্ট ব্যবহার করার হুক
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart শুধু CartProvider-এর ভেতরে ব্যবহার করতে হবে");
  }
  return ctx;
}
