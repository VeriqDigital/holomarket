import type { Execute } from './catalog.ts';
import type { CartViewData, ShopifyCart } from './types.ts';
import { cartQuery, cartCreate, cartAdd, cartUpdate, cartRemove } from './queries.ts';
export type CartOperation = {
    action: 'get';
} | {
    action: 'add';
    id: string;
    quantity: number;
} | {
    action: 'update';
    id: string;
    quantity: number;
} | {
    action: 'remove';
    id: string;
};
export function validateOperation(input: CartOperation) {
    if (!input || !['get', 'add', 'update', 'remove'].includes(input.action))
        throw new Error('Invalid cart action.');
    if (input.action === 'get')
        return;
    if (typeof input.id !== 'string' || input.id.length > 512 || !(input.action === 'add' ? /^gid:\/\/shopify\/ProductVariant\/\d+$/ : /^gid:\/\/shopify\/CartLine\//).test(input.id))
        throw new Error('Invalid merchandise or line identifier.');
    if (input.action !== 'remove' && (!Number.isSafeInteger(input.quantity) || input.quantity < 1 || input.quantity > 99))
        throw new Error('Choose a quantity between 1 and 99.');
}
export function validCheckoutUrl(value: string) {
    try {
        const url = new URL(value);
        return url.protocol === 'https:' && url.hostname === 'ja9gnx-wq.myshopify.com' && !url.username && !url.password && url.pathname.startsWith('/cart/');
    }
    catch {
        return false;
    }
}
export function publicCart(cart: ShopifyCart, enabled = false): CartViewData {
    if (cart.lines.pageInfo.hasNextPage)
        throw new Error('This cart is too large to display. Please contact the store.');
    // The cart capability ID and checkout URL never enter the browser snapshot.
    return { totalQuantity: cart.totalQuantity, cost: cart.cost, lines: cart.lines, checkoutEnabled: enabled && validCheckoutUrl(cart.checkoutUrl) };
}
export function createCartService(execute: Execute) {
    return async (id: string | undefined, operation: CartOperation): Promise<{
        cart: ShopifyCart | null;
        message: string;
    }> => {
        validateOperation(operation);
        let cart = id ? (await execute<{
            cart: ShopifyCart | null;
        }>(cartQuery, { id }, { mutation: true })).cart : null;
        if (operation.action === 'get')
            return { cart, message: id && !cart ? 'Your previous cart expired. Please add your items again.' : '' };
        if (!cart && operation.action !== 'add')
            return { cart: null, message: 'Your cart expired. Please add your items again.' };
        if (cart && cart.lines.nodes.length >= 99 && operation.action === 'add')
            throw new Error('Cart limit reached. Remove an item before adding another.');
        const document = !cart ? cartCreate : operation.action === 'add' ? cartAdd : operation.action === 'update' ? cartUpdate : cartRemove;
        const line = operation.action === 'add' ? { merchandiseId: operation.id, quantity: operation.quantity } : operation.action === 'update' ? { id: operation.id, quantity: operation.quantity } : null;
        const variables = !cart ? { input: { lines: [line] } } : operation.action === 'remove' ? { cartId: cart.id, lineIds: [operation.id] } : { cartId: cart.id, lines: [line] };
        const result = await execute<Record<string, {
            cart: ShopifyCart | null;
            userErrors: {
                code: string;
            }[];
            warnings?: {
                code: string;
            }[];
        }>>(document, variables, { mutation: true });
        const payload = Object.values(result)[0];
        if (!payload || payload.userErrors.length)
            throw new Error('Shopify could not update your cart. Refresh the cart and check item availability and quantities.');
        if (!payload.cart)
            throw new Error('Your cart is unavailable. Please refresh and try again.');
        cart = payload.cart;
        return { cart, message: payload.warnings?.length ? 'Shopify adjusted your cart. Review current quantities and prices.' : 'Cart updated. Review current quantities and prices.' };
    };
}
