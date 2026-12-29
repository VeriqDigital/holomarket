'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkoutEnabled, dataMode, execute } from '@/lib/shopify/server';
import { createCartService, publicCart, validCheckoutUrl, type CartOperation } from '@/lib/shopify/cart';
import type { CartViewData } from '@/lib/shopify/types';
const key = 'holo-market-shopify-cart-v1';
export async function cartAction(operation: CartOperation): Promise<{
    cart: CartViewData | null;
    message: string;
    error?: boolean;
}> {
    if (dataMode() !== 'shopify')
        return { cart: null, message: 'Shopify mode is not enabled.', error: true };
    try {
        const jar = await cookies();
        const stored = jar.get(key)?.value;
        const id = stored && stored.length <= 1024 && stored.startsWith('gid://shopify/Cart/') ? stored : undefined;
        const result = await createCartService(execute)(id, operation);
        if (result.cart)
            jar.set(key, result.cart.id, { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 10 });
        else if (stored)
            jar.delete(key);
        return { cart: result.cart ? publicCart(result.cart, checkoutEnabled()) : null, message: result.message };
    }
    catch {
        return { cart: null, message: 'The cart could not be updated. Refresh it and check availability before trying again.', error: true };
    }
}
export async function checkoutAction() {
    if (!checkoutEnabled())
        return;
    const jar = await cookies();
    const id = jar.get(key)?.value;
    if (!id || id.length > 1024 || !id.startsWith('gid://shopify/Cart/'))
        return;
    const { cart } = await createCartService(execute)(id, { action: 'get' });
    if (cart?.totalQuantity && validCheckoutUrl(cart.checkoutUrl))
        redirect(cart.checkoutUrl);
}
