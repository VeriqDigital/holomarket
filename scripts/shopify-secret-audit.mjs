// Never print private values or page contents. Run against a local Shopify preview.
import { readdir, readFile } from 'node:fs/promises';
const token = process.env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN;
if (!token) throw new Error('Server-only token required for boundary audit');
const port = process.env.QA_PORT || '3202';
if (!/^\d{4,5}$/.test(port)) throw new Error('Invalid local QA port');
let files = 0;
async function scan(path) {
    for (const entry of await readdir(path, { withFileTypes: true })) {
        const child = `${path}/${entry.name}`;
        if (entry.isDirectory()) await scan(child);
        else { files++; if ((await readFile(child)).includes(Buffer.from(token))) throw new Error('Credential boundary audit failed'); }
    }
}
try {
    await scan('.next/static');
    for (const path of ['/', '/shop', '/collections/singles', '/products/mightyena-ex-deoxys-12-107', '/cart']) {
        const response = await fetch(`http://localhost:${port}${path}`, { signal: AbortSignal.timeout(30000) });
        const content = await response.text();
        if (!response.ok || content.includes(token) || /extended_data/.test(content)) throw new Error('Credential boundary audit failed');
        if (response.headers.get('x-robots-tag') !== 'noindex, nofollow') throw new Error('Launch protection audit failed');
    }
    console.log(JSON.stringify({ credentialAbsent: true, privateFieldAbsent: true, noindex: true, staticFilesScanned: files, pagesScanned: 5 }));
} catch { console.error('Local credential boundary audit failed.'); process.exitCode = 1; }
