"use client";
import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/catalog/model";
import { useCart } from "./cart-provider";

export function AddToCart({ product }: { product: Product }) {
  const { lines, change, warning } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const inCart = lines.find((line) => line.id === product.id)?.quantity ?? 0;
  const remaining = product.quantity - inCart;
  return (
    <div className="purchase-panel">
      {product.quantity > 1 && (
        <label className="quantity-label">
          Quantity
          <input
            type="number"
            min="1"
            max={Math.max(1, remaining)}
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(Number(event.target.value))}
          />
        </label>
      )}
      <button
        className="button button-primary"
        type="button"
        disabled={remaining < 1}
        onClick={() => {
          if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > remaining
          ) {
            setMessage(`Choose a quantity between 1 and ${remaining}.`);
            return;
          }
          change(product.id, quantity, true);
          setMessage(`Added ${quantity} × ${product.title} to your demo cart.`);
          setQuantity(1);
        }}
      >
        {product.quantity < 1
          ? "Sample unavailable"
          : remaining < 1
            ? "Stock limit reached"
            : "Add to Cart"}
      </button>
      <p className="stock-note">
        {product.quantity} available in demo inventory
        {inCart > 0 ? ` · ${inCart} in your cart` : ""}
      </p>
      <p role="status" aria-live="polite">
        {message}
      </p>
      {warning && <p className="demo-note">{warning}</p>}
      <Link className="text-link" href="/cart">
        View demo cart →
      </Link>
    </div>
  );
}
