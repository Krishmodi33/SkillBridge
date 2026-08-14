"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { CART_EVENT, STORAGE_KEY, addItem, clearCart, getCart, isInCart, removeItem } from "@/lib/cart";

const CartContext = createContext(null);

function subscribe(callback) {
  window.addEventListener(CART_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(CART_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// useSyncExternalStore's snapshot must be reference-stable when nothing
// changed, but getCart() re-parses JSON on every call -- cache it here and
// only produce a new array when the underlying storage actually changed.
let cachedRaw;
let cachedItems = [];
function getSnapshot() {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = getCart();
  }
  return cachedItems;
}
// Must be the same reference on every call, same as cachedItems above --
// a fresh [] literal here caused the same "getServerSnapshot should be
// cached" infinite-loop warning this file already works around for getSnapshot.
const EMPTY_ITEMS = [];
function getServerSnapshot() {
  return EMPTY_ITEMS;
}

/** Thin React Context over lib/cart.js's localStorage helpers. Purely
 * client-side ephemeral UI state (not session data), so this doesn't need
 * to go through the server-auth pattern the rest of the app uses.
 * useSyncExternalStore rather than an effect+setState -- localStorage is
 * exactly the kind of external store it's for, and it's what already keeps
 * the server/client snapshot split hydration-safe elsewhere (see
 * AdminSidebar's theme toggle). */
export function CartProvider({ children }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const add = useCallback((course) => addItem(course), []);
  const remove = useCallback((slug) => removeItem(slug), []);
  const clear = useCallback(() => clearCart(), []);

  const value = {
    items,
    count: items.length,
    add,
    remove,
    clear,
    has: (slug) => isInCart(slug),
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a <CartProvider>.");
  return ctx;
}
