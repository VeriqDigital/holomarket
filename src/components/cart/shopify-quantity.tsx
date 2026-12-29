'use client';
import { useId } from 'react';

export function ShopifyQuantity({ title, quantity, max, pending, onChange }: {
    title: string;
    quantity: number;
    max: number;
    pending: boolean;
    onChange: (quantity: number) => void;
}) {
    const id = useId();
    return <div className="shopify-quantity">
        <label htmlFor={id}>Quantity<span className="sr-only"> for {title}</span></label>
        <input id={id} type="number" inputMode="numeric" min="1" max={Math.max(1, max)} step="1" value={quantity} disabled={pending || max === 0} onChange={e => onChange(Number(e.target.value))}/>
    </div>;
}
