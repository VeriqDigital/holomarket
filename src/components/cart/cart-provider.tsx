"use client";
import Link from "next/link";
import { useOptionalShopifyCart } from './shopify-cart-provider';

import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  CART_KEY,
  EMPTY_CART,
  addToCart,
  cartTotals,
  parseCart,
  serializeCart,
  updateQuantity,
  type CartLine,
} from "@/lib/cart/model";

type Snapshot = { lines: readonly CartLine[]; warning: string };
const serverSnapshot: Snapshot = { lines: EMPTY_CART, warning: "" };
function createCartStore() {
  let snapshot = serverSnapshot;
  let initialized = false;
  const listeners = new Set<() => void>();
  function emit() {
    listeners.forEach((listener) => listener());
  }
  function load() {
    try {
      snapshot = {
        lines: parseCart(localStorage.getItem(CART_KEY)),
        warning: "",
      };
    } catch {
      snapshot = {
        ...snapshot,
        warning:
          "Local storage is unavailable. This cart will last for this visit only.",
      };
    }
  }
  function change(id: string, quantity: number, add = false) {
    const lines = add
      ? addToCart(snapshot.lines, id, quantity)
      : updateQuantity(snapshot.lines, id, quantity);
    snapshot = { ...snapshot, lines };
    try {
      localStorage.setItem(CART_KEY, serializeCart(lines));
    } catch {
      snapshot = {
        ...snapshot,
        warning:
          "Your cart could not be saved. It will last for this visit only.",
      };
    }
    emit();
  }
  return {
    getSnapshot: () => {
      if (!initialized && typeof window !== "undefined") {
        initialized = true;
        load();
      }
      return snapshot;
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      const sync = (event: StorageEvent) => {
        if (event.key === CART_KEY || event.key === null) {
          load();
          emit();
        }
      };
      window.addEventListener("storage", sync);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", sync);
      };
    },
    change,
  };
}
const CartContext = createContext<ReturnType<typeof createCartStore> | null>(
  null,
);
export function CartProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createCartStore);
  return <CartContext.Provider value={store}>{children}</CartContext.Provider>;
}
export function useCart() {
  const store = useContext(CartContext);
  if (!store) throw new Error("CartProvider is required");
  const snapshot = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => serverSnapshot,
  );
  return { ...snapshot, ...cartTotals(snapshot.lines), change: store.change };
}
export function CartLink() {
  const live = useOptionalShopifyCart();
  return live ? <CartLinkContent count={live.cart?.totalQuantity ?? 0} /> : <MockCartLink />;
}
function MockCartLink() {
  const { count } = useCart();
  return <CartLinkContent count={count} />;
}
function CartLinkContent({ count }: { count: number }) {
  return (
    <Link
      className="cart-link"
      href="/cart"
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
    >
      <svg
        aria-hidden="true"
        width="23"
        height="23"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <path
          d="M2 3h3l3 12h11l3-9H6M9 20h.01M18 20h.01"
          strokeLinecap="round"
        />
      </svg>
      <span aria-hidden="true">{count}</span>
    </Link>
  );
}
