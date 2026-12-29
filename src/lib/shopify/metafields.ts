// Only the five merchandising definitions explicitly made public by the merchant.
// Never query unplugged.extended_data, or product-level condition/finish lists.
export const publicMetafields = ['set_name', 'card_game', 'card_number', 'language', 'sealed_product_type'].map(key => ({ namespace: 'unplugged', key }));
export const metafieldFields = `metafields(identifiers: ${JSON.stringify(publicMetafields).replace(/"(namespace|key)":/g, '$1:')}) { namespace key type value reference { ... on Metaobject { type handle name: field(key: "name") { value } officialName: field(key: "official_name") { value } } } }`;
export type PublicMetafield = {
    namespace: string;
    key: string;
    type: string;
    value: string;
    reference?: {
        type: string;
        handle: string;
        name: {
            value: string;
        } | null;
        officialName: {
            value: string;
        } | null;
    } | null;
};
export function readMerchandising(fields: (PublicMetafield | null)[] = []) {
    const field = (key: string) => fields.find(f => f?.namespace === 'unplugged' && f.key === key);
    const text = (key: string) => { const f = field(key); return f?.type === 'single_line_text_field' ? f.value : null; };
    const game = field('card_game');
    const sealed = field('sealed_product_type');
    return {
        set: text('set_name'), cardNumber: text('card_number'), language: text('language'),
        game: game?.type === 'metaobject_reference' && game.reference?.type === 'game' && game.reference.name?.value ? { id: game.reference.handle, name: game.reference.name.value } : null,
        sealedType: sealed?.type === 'metaobject_reference' && sealed.reference?.type === 'sealed_product_type' ? sealed.reference.name?.value ?? null : null,
    };
}
