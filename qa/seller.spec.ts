import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";

declare global {
  interface Window {
    sellerStorageWrites: string[];
    sellerObjectUrls: { created: string[]; revoked: string[] };
  }
}
async function watchPrivacy(page: Page) {
  const sent: string[] = [];
  page.on("request", request => {
    if (!["GET", "HEAD"].includes(request.method()) || request.url().includes("demo%40example.com") || request.url().includes("DemoSellerContact")) sent.push(`${request.method()} ${request.url()}`);
  });
  await page.addInitScript(() => {
    window.sellerStorageWrites = [];
    window.sellerObjectUrls = { created: [], revoked: [] };
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) { window.sellerStorageWrites.push(key); return write.call(this, key, value); };
    const create = URL.createObjectURL.bind(URL), revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = blob => { const url = create(blob); window.sellerObjectUrls.created.push(url); return url; };
    URL.revokeObjectURL = url => { window.sellerObjectUrls.revoked.push(url); revoke(url); };
  });
  return async () => {
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => window.sellerStorageWrites)).toEqual([]);
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
    expect(await page.evaluate(() => Object.keys(sessionStorage))).toEqual([]);
  };
}
async function rawFields(page: Page, name = "Sample Fern") {
  await page.getByLabel("Card name", { exact: true }).fill(name);
  await page.getByLabel("Set name", { exact: true }).fill("Fictional Forest");
  await page.getByLabel("Card number", { exact: true }).fill("001/100");
  await page.getByRole("combobox", { name: "Condition (provisional)", exact: true }).selectOption("Not sure");
  await page.getByLabel("Quantity", { exact: true }).fill("2");
}
async function gradedFields(page: Page, company = "PSA") {
  await page.getByLabel("Card name", { exact: true }).fill("Sample Grove");
  await page.getByLabel("Set name", { exact: true }).fill("Fictional Forest");
  await page.getByLabel("Card number", { exact: true }).fill("002/100");
  await page.getByRole("combobox", { name: "Grading company", exact: true }).selectOption(company);
  if (company === "Other") await page.getByLabel("Other grading company", { exact: true }).fill("Demo Grading");
  await page.getByLabel("Grade", { exact: true }).fill(company === "Other" ? "Authentic" : "9.5");
  await page.getByLabel("Certification number", { exact: true }).fill("DEMO / label-A12");
}
async function contactFields(page: Page) {
  await page.getByLabel("First name", { exact: true }).fill("DemoSellerContact");
  await page.getByLabel("Last name", { exact: true }).fill("Preview");
  await page.getByLabel("Email address", { exact: true }).fill("demo@example.com");
}
async function nextReview(page: Page) { await page.getByRole("button", { name: "Continue to review cards", exact: false }).click(); }
async function nextContact(page: Page) { await page.getByRole("button", { name: "Continue to contact information", exact: false }).click(); }
async function nextFinal(page: Page) { await page.getByRole("button", { name: "Continue to final review", exact: false }).click(); }
async function demoImage(page: Page, type: "image/png" | "image/jpeg" | "image/webp" = "image/png") {
  const encoded = await page.evaluate(mime => {
    const canvas = document.createElement("canvas"); canvas.width = 180; canvas.height = 250;
    const context = canvas.getContext("2d")!;
    context.fillStyle = "#94d7b0"; context.fillRect(0, 0, 180, 250);
    context.fillStyle = "#101813"; context.fillRect(12, 12, 156, 226);
    context.fillStyle = "#94d7b0"; context.font = "18px sans-serif"; context.fillText("DEMO CARD", 30, 125);
    return canvas.toDataURL(mime).split(",")[1];
  }, type);
  return { name: `demo-card.${type === "image/jpeg" ? "jpg" : type.split("/")[1]}`, mimeType: type, buffer: Buffer.from(encoded, "base64") };
}
async function capture(page: Page, name: string, width: number) {
  await page.evaluate(() => document.fonts.ready);
  await page.locator("img").evaluateAll(images => images.forEach(img => img.setAttribute("loading", "eager")));
  for (const image of await page.locator("img").all()) await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name} overflow at ${width}`).toBe(true);
  await expect(page.locator("h1")).toHaveCount(1);
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations, `${name} axe at ${width}`).toEqual([]);
  mkdirSync("qa/artifacts", { recursive: true });
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: "instant" }));
  await page.screenshot({ path: `qa/artifacts/seller-${name}-${width}.png`, fullPage: true });
}

for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`seller journey at ${width}px: every step, temporary photos, privacy and accessibility`, async ({ page }) => {
    test.setTimeout(150_000);
    const verifyPrivacy = await watchPrivacy(page);
    const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize({ width, height: 950 });
    const response = await page.goto("/sell");
    expect(response?.status()).toBe(200); expect(response?.headers()["x-robots-tag"]).toBe("noindex, nofollow");
    await expect(page).toHaveTitle(/Seller Portal Preview/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
    await capture(page, "landing", width);
    await page.getByRole("link", { name: "Prepare a demo submission", exact: false }).first().click();
    await expect(page).toHaveURL(/\/sell\/submit$/);
    await page.goto("/sell/manual"); await expect(page).toHaveTitle(/Manual Card Prototype/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex, nofollow");
    await capture(page, "empty", width);
    await page.getByRole("button", { name: "Add a raw card", exact: false }).click();
    await rawFields(page); await page.getByLabel("Release year (optional)", { exact: true }).fill("2024");
    await page.getByLabel("Finish or variant (optional)", { exact: true }).fill("Holo");
    await page.getByLabel("Front card photo (optional)", { exact: true }).setInputFiles(await demoImage(page));
    await page.getByLabel("Back card photo (optional)", { exact: true }).setInputFiles(await demoImage(page, "image/jpeg"));
    await capture(page, "add", width);
    await page.getByRole("button", { name: "Save card", exact: true }).click();
    await page.getByRole("button", { name: "Add a graded card", exact: false }).click();
    await gradedFields(page); await capture(page, "graded-form", width);
    await page.getByRole("button", { name: "Save card", exact: true }).click();
    await nextReview(page); await expect(page.locator("#seller-step-heading")).toBeFocused();
    await capture(page, "review", width);
    await nextContact(page); await contactFields(page); await capture(page, "contact", width);
    await nextFinal(page); await capture(page, "final", width);
    await expect(page.locator(".seller-entry-count")).toHaveText("2 entries · 3 cards");
    await page.getByRole("button", { name: "Complete demo preview", exact: true }).click();
    await expect(page.getByText("No submission was received by Holo Market.", { exact: true })).toBeVisible();
    await capture(page, "complete", width);
    await verifyPrivacy(); expect(errors).toEqual([]);
  });
}

test("homepage, footer and mobile navigation lead to the dedicated seller portal", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sell").getByRole("link", { name: "Sell to Holo Market", exact: false }).click(); await expect(page).toHaveURL(/\/sell$/);
  await page.locator("footer").getByRole("link", { name: "Sell your cards", exact: true }).click(); await expect(page).toHaveURL(/\/sell$/);
  await page.setViewportSize({ width: 375, height: 812 }); await page.goto("/shop");
  await page.getByRole("button", { name: "Menu", exact: true }).click(); await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Sell your cards", exact: true }).click();
  await expect(page).toHaveURL(/\/sell$/); await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("raw-only preview, optional fields, backwards navigation and final edit preserve information", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await rawFields(page);
  await page.getByRole("button", { name: "Save card", exact: true }).click();
  const stableId = await page.locator(".seller-card-summary h3").getAttribute("id");
  await nextReview(page); await nextContact(page); await contactFields(page);
  await page.getByRole("button", { name: "Back to cards", exact: true }).click();
  await page.getByRole("button", { name: "Edit Sample Fern", exact: true }).click();
  await expect(page.getByLabel("Card name", { exact: true })).toHaveValue("Sample Fern");
  await page.getByLabel("Quantity", { exact: true }).fill("3"); await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.locator("#seller-step-heading")).toHaveText("Review cards"); await expect(page.locator(".seller-card-summary h3")).toHaveAttribute("id", stableId!);
  await nextContact(page); await expect(page.getByLabel("Email address", { exact: true })).toHaveValue("demo@example.com");
  await nextFinal(page); await page.getByRole("button", { name: "Edit Sample Fern", exact: true }).click();
  await page.getByLabel("Card name", { exact: true }).fill("Revised Sample Fern"); await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(page.locator("#seller-step-heading")).toHaveText("Final review"); await expect(page.locator(".seller-contact-review")).toContainText("demo@example.com");
  await page.getByRole("button", { name: "Edit contact information", exact: true }).click(); await expect(page.getByLabel("First name", { exact: true })).toHaveValue("DemoSellerContact"); await nextFinal(page);
  await page.getByRole("button", { name: "Complete demo preview", exact: true }).click(); await expect(page.getByText("No submission was received by Holo Market.", { exact: true })).toBeVisible();
  await verifyPrivacy(); await page.reload(); await expect(page.locator(".seller-entry-count")).toHaveText("0 entries · 0 cards");
});

test("graded-only preview supports Other and flexible unverified certification", async ({ page }) => {
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a graded card", exact: false }).click(); await gradedFields(page, "Other");
  await page.getByRole("button", { name: "Save card", exact: true }).click(); await nextReview(page); await nextContact(page); await contactFields(page); await nextFinal(page);
  await expect(page.locator(".seller-card-summary")).toContainText("Demo Grading"); await expect(page.locator(".seller-card-summary")).toContainText("DEMO / label-A12"); await expect(page.locator(".seller-card-summary")).toContainText("Authentic");
  await page.getByRole("button", { name: "Complete demo preview", exact: true }).click(); await expect(page.getByText("No submission was received by Holo Market.", { exact: true })).toBeVisible();
});

test("invalid inputs announce errors, focus fields and block progression", async ({ page }) => {
  await page.goto("/sell/manual"); await nextReview(page); await expect(page.getByRole("status")).toContainText("at least one card");
  await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await expect(page.getByLabel("Card name", { exact: true })).toBeFocused(); await expect(page.getByLabel("Card name", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await rawFields(page); await page.getByLabel("Quantity", { exact: true }).fill("1.5"); await page.getByLabel("Release year (optional)", { exact: true }).fill("24"); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await expect(page.locator("#releaseYear-error")).toBeVisible(); await expect(page.locator("#quantity-error")).toBeVisible();
  await page.getByLabel("Quantity", { exact: true }).fill("1"); await page.getByLabel("Release year (optional)", { exact: true }).fill(""); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await nextReview(page); await nextContact(page); await nextFinal(page); await expect(page.getByLabel("First name", { exact: true })).toBeFocused();
  await contactFields(page); await page.getByLabel("Email address", { exact: true }).fill("invalid"); await nextFinal(page); await expect(page.locator("#email-error")).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
});

test("image selection validates types/sizes, handles replacements/removal and releases object URLs", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await rawFields(page);
  const front = page.getByLabel("Front card photo (optional)", { exact: true });
  await front.setInputFiles({ name: "demo.gif", mimeType: "image/gif", buffer: Buffer.from("demo") }); await expect(page.locator("#front-error")).toContainText("JPEG, PNG or WebP");
  await front.setInputFiles({ name: "oversized.png", mimeType: "image/png", buffer: Buffer.alloc(10 * 1024 * 1024 + 1) }); await expect(page.locator("#front-error")).toContainText("10 MB");
  await front.setInputFiles(await demoImage(page)); await expect(page.getByRole("img", { name: /Front card photo, selected locally/ })).toBeVisible();
  await front.setInputFiles(await demoImage(page, "image/webp"));
  await page.getByRole("button", { name: "Remove front photo", exact: true }).click();
  await expect(page.getByRole("img", { name: /Front card photo, selected locally/ })).toHaveCount(0);
  await front.setInputFiles(await demoImage(page, "image/jpeg"));
  await page.getByRole("button", { name: "Save card", exact: true }).click(); await nextReview(page); await page.getByRole("button", { name: "Edit Sample Fern", exact: true }).click();
  await expect(page.getByRole("img", { name: /Front card photo, selected locally/ })).toBeVisible();
  await page.getByRole("button", { name: "Cancel changes", exact: true }).click();
  await page.getByRole("button", { name: "Remove Sample Fern", exact: true }).click(); await page.getByRole("button", { name: "Remove card", exact: true }).click();
  await expect.poll(() => page.evaluate(() => window.sellerObjectUrls.created.filter(url => !window.sellerObjectUrls.revoked.includes(url)))).toEqual([]);
  await verifyPrivacy();
});

test("corrupt photo replacement clears the previous file error before loading and revokes object URLs", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual");
  await page.getByRole("button", { name: "Add a raw card", exact: false }).click();
  const front = page.getByLabel("Front card photo (optional)", { exact: true });
  const preview = page.getByRole("img", { name: /Front card photo, selected locally/ });
  const failure = page.getByRole("alert").filter({ hasText: "This file could not be previewed." });

  await front.setInputFiles({ name: "corrupt.png", mimeType: "image/png", buffer: Buffer.from("not a decodable image") });
  await expect(failure).toBeVisible();
  expect(await preview.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth === 0)).toBe(true);
  const corruptUrl = await preview.getAttribute("src");
  expect(corruptUrl).toMatch(/^blob:/);
  const validFile = await demoImage(page);

  // Hold the new source assignment to observe replacement before a fast load can clear an old error.
  await preview.evaluate((img: HTMLImageElement) => {
    const source = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src")!;
    Object.defineProperty(img, "src", {
      configurable: true,
      get() { return source.get!.call(this); },
      set(value: string) { this.dataset.pendingPreviewUrl = value; },
    });
  });
  await front.setInputFiles(validFile);
  await expect(preview).toHaveAttribute("data-pending-preview-url", /^blob:/);
  await expect(failure).toHaveCount(0);
  expect(await preview.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(0);
  const validUrl = await preview.getAttribute("data-pending-preview-url");
  expect(validUrl).not.toBe(corruptUrl);
  await expect.poll(() => page.evaluate(url => window.sellerObjectUrls.revoked.includes(url!), corruptUrl)).toBe(true);

  await preview.evaluate((img: HTMLImageElement) => {
    const url = img.dataset.pendingPreviewUrl!;
    Reflect.deleteProperty(img, "src");
    delete img.dataset.pendingPreviewUrl;
    img.src = url;
  });
  await expect.poll(() => preview.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(failure).toHaveCount(0);
  expect(await page.evaluate(url => window.sellerObjectUrls.revoked.includes(url!), validUrl)).toBe(false);

  await page.getByRole("button", { name: "Remove front photo", exact: true }).click();
  await expect(preview).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.sellerObjectUrls.created.filter(url => !window.sellerObjectUrls.revoked.includes(url)))).toEqual([]);
  await verifyPrivacy();
});

test("clear confirmation supports keyboard, cancel, focus return and clears all draft/contact/photo state", async ({ page }) => {
  const verifyPrivacy = await watchPrivacy(page);
  await page.goto("/sell/manual"); await page.getByRole("button", { name: "Add a raw card", exact: false }).click(); await rawFields(page); await page.getByRole("button", { name: "Save card", exact: true }).click();
  await nextReview(page); await nextContact(page); await contactFields(page);
  const clear = page.getByRole("button", { name: "Clear submission", exact: true }); await clear.click();
  const dialog = page.getByRole("dialog"); await expect(dialog).toBeVisible(); await expect(dialog.getByRole("button", { name: "Keep editing", exact: true })).toBeFocused();
  await page.keyboard.press("Shift+Tab"); await expect(dialog.getByRole("button", { name: "Clear local submission", exact: true })).toBeFocused();
  expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape"); await expect(dialog).not.toBeVisible(); await expect(clear).toBeFocused(); await expect(page.getByLabel("Email address", { exact: true })).toHaveValue("demo@example.com");
  await clear.click(); await dialog.getByRole("button", { name: "Clear local submission", exact: true }).click(); await expect(page.locator(".seller-entry-count")).toHaveText("0 entries · 0 cards");
  await expect(page.locator("#seller-step-heading")).toBeFocused();
  await page.getByRole("button", { name: "Add a graded card", exact: false }).click(); await gradedFields(page); await page.getByRole("button", { name: "Save card", exact: true }).click(); await nextReview(page); await nextContact(page);
  await expect(page.getByLabel("Email address", { exact: true })).toHaveValue(""); await verifyPrivacy();
});
