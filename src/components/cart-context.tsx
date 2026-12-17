"use client";

// The cart is stored in the browser (localStorage), not in the database,
// so it survives a page refresh.
//
// Cart data lives outside React (in a module-level store) and is read with
// useSyncExternalStore — the safe way to read localStorage in React 19.
// CartProvider gives the cart to the whole app; any component can read or
// change it with useCart().

import {
  createContext,
  useContext,
  useSyncExternalStore,
} from "react";

// One cart item: which dish and how many (we also keep name/price for the cart page)
export type CartItem = {
  id: string;
  name: string;
  price: number; // in taka
  imageUrl: string | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  loaded: boolean; // whether localStorage has been read yet
  addItem: (item: Omit<CartItem, "quantity">) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
};

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "restaurant_cart";

// ── Tiny external store (kept in sync with localStorage) ──────────────
const EMPTY: CartItem[] = [];

let cartItems: CartItem[] = EMPTY;
let cartLoaded = false; // whether localStorage has been read once on the client
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

// Read the saved cart from localStorage the first time the page opens
function loadFromStorageOnce() {
  if (cartLoaded || typeof window === "undefined") return;
  cartLoaded = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    cartItems = saved ? JSON.parse(saved) : [];
  } catch {
    // If the saved data is broken, start with an empty cart
    cartItems = [];
  }
}

function setCartItems(next: CartItem[]) {
  cartItems = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // If localStorage is unavailable (private mode etc.), keep it in memory only
  }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  loadFromStorageOnce(); // read once, when subscribed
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

// ── Cart actions ───────────────────────────────────────────────────
// Add to cart: increase quantity by 1 if it exists, otherwise add a new item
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

// Change quantity: remove the item if it reaches 0 or less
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
  // Keep React in sync with localStorage/store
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

  // Cart action functions are created once at module level, so they are stable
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

// Hook to use the cart in components
export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return ctx;
}
