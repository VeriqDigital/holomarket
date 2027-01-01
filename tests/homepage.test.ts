import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHomepage, homepageQuery, mapHomepage } from '../src/lib/shopify/homepage.ts';
import type { Execute } from '../src/lib/shopify/catalog.ts';
import { storefront, ShopifyError } from '../src/lib/shopify/transport.ts';

const handle = { type: 'homepage_content', handle: 'homepage' };
const text = (value: unknown) => ({ type: 'single_line_text_field', value });
const media = (url: string) => ({
    type: 'file_reference',
    reference: { __typename: 'MediaImage', image: { url, altText: 'Sample display', width: 1600, height: 900 } },
});
const imageUrl = 'https://cdn.shopify.com/s/files/1/123/files/image.jpg?v=10';
const entry = {
    ...handle,
    eyebrow: text('  New arrivals  '), headline: text('Build your collection.'),
    description: { type: 'multi_line_text_field', value: 'New singles\nNew sets' },
    ctaLabel: text('Shop singles'), ctaDestination: text('/collections/singles'),
    heroImage: media(imageUrl), singlesImage: media(imageUrl.replace('image', 'singles')),
    slabsImage: media(imageUrl.replace('image', 'slabs')), sealedImage: media(imageUrl.replace('image', 'sealed')),
};

test('one read-only query selects the nine named fields and only media image references', async () => {
    const read: Execute = async <T>(query: string, variables?: Record<string, unknown>, options?: { fresh?: boolean }) => {
        assert.equal(query, homepageQuery);
        assert.match(query, /^query HomepageContent/);
        assert.deepEqual(variables, { handle });
        assert.deepEqual(options, { fresh: true });
        assert.deepEqual([...query.matchAll(/field\(key: "([^"]+)"\)/g)].map(match => match[1]), [
            'hero_eyebrow', 'hero_headline', 'hero_description', 'hero_cta_label', 'hero_cta_destination',
            'hero_image', 'singles_image', 'slabs_image', 'sealed_image',
        ]);
        assert.equal(query.match(/on MediaImage/g)?.length, 4);
        assert.doesNotMatch(query, /mutation|collection\(|products\(|metafields|extended_data/);
        return { metaobject: entry } as T;
    };
    const result = await createHomepage(read)();
    assert.equal(result.eyebrow, 'New arrivals');
    assert.equal(result.headline, 'Build your collection.');
    assert.equal(result.description, 'New singles\nNew sets');
    assert.deepEqual(result.cta, { label: 'Shop singles', href: '/collections/singles' });
    assert.deepEqual(result.heroImage, entry.heroImage.reference.image);
    assert.deepEqual(result.categoryImages, {
        singles: entry.singlesImage.reference.image,
        graded: entry.slabsImage.reference.image,
        sealed: entry.sealedImage.reference.image,
    });
});

test('missing, unpublished or mismatched entries expose no merchant content', () => {
    for (const value of [null, undefined, {}, { ...entry, type: 'other' }, { ...entry, handle: 'draft' }]) {
        assert.deepEqual(mapHomepage(value), {});
    }
    const partial = mapHomepage({ ...handle, eyebrow: entry.eyebrow, ctaLabel: entry.ctaLabel, slabsImage: entry.slabsImage });
    assert.equal(partial.eyebrow, 'New arrivals');
    assert.equal(partial.cta, undefined);
    assert.equal(partial.heroImage, undefined);
    assert.equal(partial.categoryImages?.graded?.url, entry.slabsImage.reference.image.url);
    assert.equal(partial.categoryImages?.singles, undefined);
});

test('text is bounded, plain and field-specific; a CTA is only replaced as a pair', () => {
    for (const value of [null, {}, 5, '', ' \t ', '<b>sale</b>', '\u202etest', 'a\nb', 'a'.repeat(81), '\ud800']) {
        const result = mapHomepage({ ...entry, headline: text(value) });
        assert.equal(result.headline, undefined);
        assert.equal(result.eyebrow, 'New arrivals');
    }
    assert.equal(mapHomepage({ ...entry, description: text('wrong type') }).description, undefined);
    assert.equal(mapHomepage({ ...entry, ctaLabel: text('x'.repeat(33)) }).cta, undefined);
    for (const href of ['/shop', '/products/one-card', '/collections/graded', '/sell/manual', '/#visit', '#catalog']) {
        assert.equal(mapHomepage({ ...entry, ctaDestination: text(href) }).cta?.href, href);
    }
    for (const href of ['javascript:alert(1)', 'https://example.com', '//evil.example', '/\\evil.example', 'data:text/html,x',
        '/shop?redirect=//evil.example', '/products/../shop', '/products/%2f%2fevil', '/cart', '/checkout', '/admin', '/api/seller', '/collections/slabs', '#unknown']) {
        assert.equal(mapHomepage({ ...entry, ctaDestination: text(href) }).cta, undefined);
    }
});

test('only trusted Shopify raster images resolve; malformed references cannot disrupt other images', () => {
    for (const url of ['http://cdn.shopify.com/a.jpg', 'https://cdn.shopify.com.evil.test/a.jpg', 'https://user@cdn.shopify.com/a.jpg',
        'https://cdn.shopify.com:8080/a.jpg', 'https://cdn.shopify.com/a.svg', 'https://cdn.shopify.com/a.pdf', 'javascript:alert(1)']) {
        const result = mapHomepage({ ...entry, heroImage: media(url) });
        assert.equal(result.heroImage, undefined);
        assert.ok(result.categoryImages?.sealed);
    }
    for (const field of [{ type: 'file_reference', reference: null }, { type: 'file_reference', reference: { __typename: 'Video' } },
        { ...media(imageUrl), type: 'url' }, { type: 'file_reference', reference: { __typename: 'MediaImage', image: null } }]) {
        assert.equal(mapHomepage({ ...entry, heroImage: field as typeof entry.heroImage }).heroImage, undefined);
    }
    const badMetadata = media(imageUrl);
    badMetadata.reference.image.width = -1;
    badMetadata.reference.image.altText = '<script>';
    const image = mapHomepage({ ...entry, heroImage: badMetadata }).heroImage;
    assert.equal(image?.width, null);
    assert.equal(image?.altText, null);
});

test('single-flight cache refreshes after 60 seconds, drops expired data on failure and recovers after five seconds', async () => {
    let time = 0;
    let calls = 0;
    const read: Execute = async <T>() => {
        calls++;
        if (calls === 2) throw new ShopifyError('graphql');
        return { metaobject: calls === 1 ? entry : null } as T;
    };
    const homepage = createHomepage(read, () => time);
    const [one, two] = await Promise.all([homepage(), homepage()]);
    assert.equal(one, two);
    assert.equal(calls, 1);
    time = 59999;
    assert.equal((await homepage()).headline, one.headline);
    time = 60000;
    await assert.rejects(homepage(), ShopifyError);
    await assert.rejects(homepage());
    assert.equal(calls, 2);
    time += 5000;
    assert.deepEqual(await homepage(), {});
    assert.equal(calls, 3);
});

test('Storefront permission and network failures remain sanitized and cannot expose credentials', async () => {
    const config = { domain: 'ja9gnx-wq.myshopify.com', token: 'synthetic-private', version: '2026-10' };
    for (const fetcher of [
        async () => Response.json({ errors: [{ message: 'synthetic-private' }], data: { metaobject: entry } }),
        async () => { throw new Error('synthetic-private'); },
    ]) {
        const read: Execute = <T>(query: string, variables?: Record<string, unknown>) =>
            storefront<T>(config, query, variables, { fresh: true, fetcher, wait: async () => {} });
        await assert.rejects(createHomepage(read)(), (error: Error) => error instanceof ShopifyError && !error.message.includes(config.token));
    }
});
