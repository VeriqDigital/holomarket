'use client';
import { useId } from 'react';

export function ShopifyQuantity({ title, quantity, max, pending, onChange, canRequestMore, requestMore, onRequestMore }: {
    title: string;
    quantity: number;
    max: number;
    pending: boolean;
    onChange: (quantity: number) => void;
    canRequestMore: boolean;
    requestMore: boolean;
    onRequestMore: () => void;
}) {
    const id = useId();
    return <div className="shopify-quantity">
        <label htmlFor={id}>Quantity<span className="sr-only"> for {title}</span></label>
        <input id={id} type="number" inputMode="numeric" min="1" max={Math.max(1, max)} step="1" value={quantity} disabled={pending || max === 0} onChange={e => onChange(Number(e.target.value))} aria-describedby={canRequestMore ? `${id}-note` : undefined}/>
        {canRequestMore && <><button type="button" className="text-link request-more" disabled={pending} aria-pressed={requestMore} onClick={onRequestMore}>{requestMore ? 'Use stock limit' : 'Request more'}</button><p id={`${id}-note`} className={requestMore ? 'stock-note' : 'sr-only'}>{requestMore ? 'Shopify will check the requested quantity.' : 'Need more? Ask Shopify to check availability.'}</p></>}
    </div>;
}
