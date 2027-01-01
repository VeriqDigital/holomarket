import type { Category } from '../catalog/model.ts';
import type { Execute } from './catalog.ts';
import { createReadCache } from './cache.ts';
import { safeImageUrl } from './mapping.ts';
import { imageFields } from './queries.ts';
import type { ShopifyImage } from './types.ts';

export type HomepageContent = {
    eyebrow?: string;
    headline?: string;
    description?: string;
    cta?: { label: string; href: string };
    heroImage?: ShopifyImage;
    categoryImages?: Partial<Record<Category, ShopifyImage>>;
};

const handle = { type: 'homepage_content', handle: 'homepage' };
const imageReference = 'type reference { __typename ... on MediaImage { image { ' + imageFields + ' } } }';
export const homepageQuery = `query HomepageContent($handle: MetaobjectHandleInput!) {
    metaobject(handle: $handle) {
        type handle
        eyebrow: field(key: "hero_eyebrow") { type value }
        headline: field(key: "hero_headline") { type value }
        description: field(key: "hero_description") { type value }
        ctaLabel: field(key: "hero_cta_label") { type value }
        ctaDestination: field(key: "hero_cta_destination") { type value }
        heroImage: field(key: "hero_image") { ${imageReference} }
        singlesImage: field(key: "singles_image") { ${imageReference} }
        slabsImage: field(key: "slabs_image") { ${imageReference} }
        sealedImage: field(key: "sealed_image") { ${imageReference} }
    }
}`;

type Field = { type?: unknown; value?: unknown; reference?: { __typename?: unknown; image?: Partial<ShopifyImage> } };
type Entry = {
    type?: unknown;
    handle?: unknown;
    eyebrow?: Field;
    headline?: Field;
    description?: Field;
    ctaLabel?: Field;
    ctaDestination?: Field;
    heroImage?: Field;
    singlesImage?: Field;
    slabsImage?: Field;
    sealedImage?: Field;
};

function plainText(value: unknown, limit: number, multiline = false) {
    if (typeof value !== 'string' || value.length > limit || !value.isWellFormed()) return undefined;
    const text = value.trim();
    if (!text || /[<>\x00-\x09\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(text)) return undefined;
    if (!multiline && /[\r\n\u2028\u2029]/.test(value)) return undefined;
    return text;
}

function fieldText(field: Field | undefined, limit: number, multiline = false) {
    const type = multiline ? 'multi_line_text_field' : 'single_line_text_field';
    return field?.type === type ? plainText(field.value, limit, multiline) : undefined;
}

function destination(value?: string) {
    if (!value) return undefined;
    if (/^\/(?:shop|collections\/(?:singles|sealed|graded)|sell(?:\/(?:submit|manual))?|products\/[a-z0-9][a-z0-9-]{0,254})$/.test(value)) return value;
    if (/^\/?#(?:catalog|sell|visit)$/.test(value)) return value;
    return undefined;
}

function image(field?: Field): ShopifyImage | undefined {
    if (field?.type !== 'file_reference' || field.reference?.__typename !== 'MediaImage') return undefined;
    const media = field.reference.image;
    if (!media || typeof media.url !== 'string' || media.url.length > 2048) return undefined;
    const url = safeImageUrl(media.url);
    if (!url || !url.startsWith('https://cdn.shopify.com/') || /[\s\\]/.test(media.url)) return undefined;
    const path = new URL(url).pathname;
    if (!/\.(?:jpe?g|png|webp|avif)$/i.test(path)) return undefined;
    const dimension = (n: unknown) => typeof n === 'number' && Number.isInteger(n) && n > 0 && n <= 100000 ? n : null;
    return { url, altText: plainText(media.altText, 200) ?? null, width: dimension(media.width), height: dimension(media.height) };
}

export function mapHomepage(entry?: Entry | null): HomepageContent {
    if (entry?.type !== handle.type || entry.handle !== handle.handle) return {};
    const label = fieldText(entry.ctaLabel, 32);
    const href = destination(fieldText(entry.ctaDestination, 264));
    return {
        eyebrow: fieldText(entry.eyebrow, 48),
        headline: fieldText(entry.headline, 80),
        description: fieldText(entry.description, 300, true),
        cta: label && href ? { label, href } : undefined,
        heroImage: image(entry.heroImage),
        categoryImages: {
            singles: image(entry.singlesImage),
            graded: image(entry.slabsImage),
            sealed: image(entry.sealedImage),
        },
    };
}

export function createHomepage(execute: Execute, now = Date.now) {
    const read = createReadCache<HomepageContent>(60_000, 1, now);
    return () => read(handle.handle, async () => {
        const data = await execute<{ metaobject?: Entry | null }>(homepageQuery, { handle }, { fresh: true });
        return mapHomepage(data.metaobject);
    });
}
