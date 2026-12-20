"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getProductById, formatPrice } from "@/lib/catalog/mock";
import { useCart } from "./cart-provider";

export function CartView() {
  const { lines, count, subtotalCents, change, warning } = useCart();
  const [message, setMessage] = useState("");
  return (
    <>
      <p className="demo-note">
        <strong>Demo cart</strong> · Fictional items, prices and inventory. No
        purchases can be made.
      </p>
      <p role="status" className="cart-status" aria-live="polite">
        {message}
      </p>
      {warning && <p>{warning}</p>}
      {lines.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is waiting.</h2>
          <p>
            Explore the sample catalog and add something to try the shopping
            experience.
          </p>
          <Link className="button button-primary" href="/shop">
            Explore the shop →
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-lines">
            {lines.map((line) => {
              const product = getProductById(line.id)!;
              return (
                <article className="cart-line" key={line.id}>
                  <Link
                    href={`/shop/${product.handle}`}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={product.image}
                      alt=""
                      width={120}
                      height={140}
                    />
                  </Link>
                  <div className="cart-line-copy">
                    <h2>
                      <Link href={`/shop/${product.handle}`}>
                        {product.title}
                      </Link>
                    </h2>
                    <p>{formatPrice(product)} each · Demo price</p>
                    <p className="stock-note">Mock stock: {product.quantity}</p>
                    <button
                      className="text-link remove-button"
                      onClick={() => {
                        change(line.id, 0);
                        setMessage(
                          `Removed ${product.title} from your demo cart.`,
                        );
                      }}
                      aria-label={`Remove ${product.title}`}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="cart-line-quantity">
                    <label>
                      Quantity
                      <span className="sr-only"> for {product.title}</span>
                      <select
                        value={line.quantity}
                        onChange={(event) => {
                          change(line.id, Number(event.target.value));
                          setMessage(
                            `Updated ${product.title} to ${event.target.value}.`,
                          );
                        }}
                      >
                        {Array.from({ length: product.quantity }, (_, i) => (
                          <option key={i + 1} value={i + 1}>
                            {i + 1}
                          </option>
                        ))}
                      </select>
                    </label>
                    <strong>
                      {formatPrice({
                        priceCents: product.priceCents * line.quantity,
                        currency: "USD",
                      })}
                    </strong>
                  </div>
                </article>
              );
            })}
          </div>
          <aside className="cart-summary" aria-labelledby="summary-heading">
            <p className="eyebrow">Your selection</p>
            <h2 id="summary-heading">Cart summary</h2>
            <p>
              {count} {count === 1 ? "item" : "items"}
            </p>
            <div className="subtotal">
              <span>Subtotal</span>
              <strong>
                {formatPrice({ priceCents: subtotalCents, currency: "USD" })}
              </strong>
            </div>
            <p className="stock-note">
              Demo merchandise subtotal only. Shipping and taxes are not
              calculated.
            </p>
            <p className="checkout-note">
              Checkout is not yet available. This preview does not accept
              payments or create orders.
            </p>
            <Link className="button button-primary" href="/shop">
              Continue shopping →
            </Link>
          </aside>
        </div>
      )}
    </>
  );
}
