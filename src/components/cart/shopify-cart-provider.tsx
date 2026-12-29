'use client';
import { createContext, useContext, useEffect, useRef, useReducer, type ReactNode } from 'react';
import { cartAction } from '@/app/cart/actions';
import type { CartOperation } from '@/lib/shopify/cart';
import { cartStateReducer, initialCartState, type CartState } from '@/lib/shopify/cart-state';
type State = CartState & {
    change: (operation: CartOperation) => Promise<void>;
};
const Context = createContext<State | null>(null);
export function ShopifyCartProvider({ children }: {
    children: ReactNode;
}) {
    const [state, dispatch] = useReducer(cartStateReducer, initialCartState);
    const locked = useRef(false);
    async function change(operation: CartOperation) {
        if (locked.current)
            return;
        locked.current = true;
        dispatch({ type: 'start' });
        try {
            const result = await cartAction(operation);
            dispatch(result.error
                ? { type: 'failure', message: result.message }
                : { type: 'success', cart: result.cart, message: result.message });
        }
        catch {
            dispatch({ type: 'failure', message: 'The cart is unavailable. Please refresh and try again.' });
        }
        finally {
            locked.current = false;
        }
    }
    useEffect(() => {
        const initial = window.setTimeout(() => { void change({ action: 'get' }); }, 0);
        const refresh = () => { void change({ action: 'get' }); };
        window.addEventListener('focus', refresh);
        return () => { window.clearTimeout(initial); window.removeEventListener('focus', refresh); };
    }, []);
    return <Context.Provider value={{ ...state, change }}>{children}</Context.Provider>;
}
export function useShopifyCart() { const value = useContext(Context); if (!value)
    throw new Error('ShopifyCartProvider required'); return value; }
export function useOptionalShopifyCart() { return useContext(Context); }
