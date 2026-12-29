import type { CartViewData } from './types.ts';

export type CartState = {
    cart: CartViewData | null;
    phase: 'loading' | 'ready' | 'error';
    pending: boolean;
    message: string;
};
export const initialCartState: CartState = {
    cart: null, phase: 'loading', pending: true, message: 'Loading cart…',
};
type CartEvent = { type: 'start' }
    | { type: 'success'; cart: CartViewData | null; message: string }
    | { type: 'failure'; message: string };

export function cartStateReducer(state: CartState, event: CartEvent): CartState {
    switch (event.type) {
        case 'start':
            return { ...state, pending: true, phase: state.phase === 'error' && !state.cart ? 'loading' : state.phase };
        case 'success':
            return { cart: event.cart, phase: 'ready', pending: false, message: event.message };
        case 'failure':
            // A failed request says nothing about whether the cart is empty.
            return { ...state, phase: 'error', pending: false, message: event.message };
    }
}
