"use client";

// কার্ট ব্রাউজারে (localStorage) রাখা হয় — ডাটাবেসে নয়।
// তাই পেজ রিফ্রেশ করলেও কার্ট হারায় না।
//
// কার্টের ডেটা React-এর বাইরে (এই মডিউল-লেভেল "store"-এ) রাখি আর
// useSyncExternalStore দিয়ে পড়ি — এটাই React 19-এ localStorage পড়ার নিরাপদ নিয়ম।
// CartProvider পুরো অ্যাপকে কার্টের তথ্য দেয়; useCart() দিয়ে যেকোনো কম্পোনেন্ট
// কার্ট পড়তে/বদলাতে পারে।

import {
  createContext,
  useContext,
  useSyncExternalStore,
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

// ── ছোট external store (localStorage-এর সাথে সিঙ্ক থাকে) ──────────────
const EMPTY: CartItem[] = [];

let cartItems: CartItem[] = EMPTY;
let cartLoaded = false; // ক্লায়েন্টে localStorage একবার পড়া হয়েছে কি না
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

// পেজ খুললে প্রথমবার localStorage থেকে আগের কার্ট পড়ি
function loadFromStorageOnce() {
  if (cartLoaded || typeof window === "undefined") return;
  cartLoaded = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    cartItems = saved ? JSON.parse(saved) : [];
  } catch {
    // ভুল ডেটা থাকলে খালি কার্ট দিয়ে শুরু করি
    cartItems = [];
  }
}

function setCartItems(next: CartItem[]) {
  cartItems = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage বন্ধ থাকলে (private mode ইত্যাদি) শুধু মেমোরিতেই থাকবে
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  loadFromStorageOnce(); // সাবস্ক্রাইব হওয়ার সময়ই একবার পড়ে নিই
  return () => {
    listeners.delete(listener);
  };
}

function getItemsSnapshot() {
  return cartItems;
}

function getLoadedSnapshot() {
  return cartLoaded;
}

function getServerSnapshot() {
  return EMPTY;
}

function getServerLoadedSnapshot() {
  return false;
}

// ── কার্টের কাজগুলো ────────────────────────────────────────────────
// কার্টে যোগ: আগে থাকলে পিস ১ বাড়ে, না থাকলে নতুন আইটেম যোগ হয়
function addToCart(item: Omit<CartItem, "quantity">) {
  const existing = cartItems.find((i) => i.id === item.id);
  if (existing) {
    setCartItems(
      cartItems.map((i) =>
        i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
      )
    );
  } else {
    setCartItems([...cartItems, { ...item, quantity: 1 }]);
  }
}

// পিস বদলানো: ০ বা কম হলে আইটেম বাদ যায়
function changeQuantity(id: string, quantity: number) {
  if (quantity <= 0) {
    setCartItems(cartItems.filter((i) => i.id !== id));
  } else {
    setCartItems(
      cartItems.map((i) => (i.id === id ? { ...i, quantity } : i))
    );
  }
}

function removeFromCart(id: string) {
  setCartItems(cartItems.filter((i) => i.id !== id));
}

function clearCartItems() {
  setCartItems([]);
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  // localStorage/store-এর সাথে React-কে সিঙ্ক রাখার হুক
  const items = useSyncExternalStore(
    subscribe,
    getItemsSnapshot,
    getServerSnapshot
  );
  const loaded = useSyncExternalStore(
    subscribe,
    getLoadedSnapshot,
    getServerLoadedSnapshot
  );

  // কার্টের কাজের ফাংশনগুলো মডিউল-লেভেলে একবারই তৈরি হয়, তাই এগুলো স্থির (stable)
  const addItem = addToCart;
  const setQuantity = changeQuantity;
  const removeItem = removeFromCart;
  const clearCart = clearCartItems;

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
