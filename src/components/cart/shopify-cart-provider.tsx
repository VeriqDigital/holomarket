'use client';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { cartAction } from '@/app/cart/actions';
import type { CartOperation } from '@/lib/shopify/cart';
import type { CartViewData } from '@/lib/shopify/types';
type State = {
    cart: CartViewData | null;
    pending: boolean;
    message: string;
    change: (operation: CartOperation) => Promise<void>;
};
const Context = createContext<State | null>(null);
export function ShopifyCartProvider({ children }: {
    children: ReactNode;
}) {
    const [cart, setCart] = useState<CartViewData | null>(null);
    const [pending, setPending] = useState(true);
    const [message, setMessage] = useState('Loading cart…');
    const locked = useRef(false);
    async function change(operation: CartOperation) {
        if (locked.current)
            return;
        locked.current = true;
        setPending(true);
        try {
            const result = await cartAction(operation);
            if (!result.error)
                setCart(result.cart);
            setMessage(result.message);
        }
        catch {
            setMessage('The cart is unavailable. Please refresh and try again.');
        }
        finally {
            locked.current = false;
            setPending(false);
        }
    }
    useEffect(() => {
        const initial = window.setTimeout(() => { void change({ action: 'get' }); }, 0);
        const refresh = () => { void change({ action: 'get' }); };
        window.addEventListener('focus', refresh);
        return () => { window.clearTimeout(initial); window.removeEventListener('focus', refresh); };
    }, []);
    return <Context.Provider value={{ cart, pending, message, change }}>{children}</Context.Provider>;
}
export function useShopifyCart() { const value = useContext(Context); if (!value)
    throw new Error('ShopifyCartProvider required'); return value; }
export function useOptionalShopifyCart() { return useContext(Context); }
