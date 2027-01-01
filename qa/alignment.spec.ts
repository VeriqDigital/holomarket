import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdirSync } from "node:fs";
for (const width of [320, 375, 768, 1024, 1440, 1920]) {
  test(`collection CSV local journey and accessibility at ${width}px`, async ({ page }) => {
    const sent: string[] = [];
    page.on("request", request => {
      if (!["GET", "HEAD"].includes(request.method()) || /sample-collection.csv|demo%40example.com/.test(request.url())) sent.push(request.url());
    });
    await page.setViewportSize({ width, height: 950 });
    await page.goto("/sell/submit");
    await expect(page.locator(".seller-notice")).toContainText("Online submissions are unavailable");
    await page.getByRole("button", { name: /Continue to contact/ }).click();
    await expect(page.locator("#csv-error")).toContainText("Select a collection CSV");
    const input = page.getByLabel("Collection CSV", { exact: true });
    const fixture = { name: "sample-collection.csv", mimeType: "text/csv", buffer: Buffer.from("Name,Count\nFern,2") };
    for (const bad of [{ ...fixture, name: "bad.exe" }, { ...fixture, buffer: Buffer.alloc(0) }, { ...fixture, buffer: Buffer.alloc(3145729) }]) {
      await input.setInputFiles(bad);
      await expect(page.locator("#csv-error")).not.toBeEmpty();
    }
    await input.setInputFiles(fixture);
    await page.getByRole("button", { name: "Remove CSV" }).click();
    await expect(input).toBeFocused();
    await input.setInputFiles({ ...fixture, name: "replaced.csv" });
    await input.setInputFiles(fixture);
    await expect(page.locator(".collection-filename")).toContainText("sample-collection.csv");
    mkdirSync("qa/artifacts", { recursive: true });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `qa/artifacts/collection-selected-${width}.png`, fullPage: true });
    await page.getByRole("button", { name: /Continue to contact/ }).click();
    await page.getByLabel("First name").fill("Demo");
    await page.getByLabel("Last name").fill("Seller");
    await page.getByRole("button", { name: /Continue to final/ }).click();
    await expect(page.locator("#email-error")).toContainText("phone number");
    await page.getByLabel("Email address").fill("demo@example.com");
    await page.getByLabel("Compensation preference").selectOption("Store credit");
    await page.getByRole("button", { name: /Continue to final/ }).click();
    await expect(page.locator(".seller-review")).toContainText("Store credit");
    await expect(page.locator(".seller-review")).toContainText("sample-collection.csv");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect((await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze()).violations).toEqual([]);
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: `qa/artifacts/collection-review-${width}.png`, fullPage: true });
    await page.getByRole("button", { name: "Finish local preview" }).click();
    await expect(page.locator(".seller-complete")).toContainText("Nothing was submitted");
    await page.getByRole("button", { name: "Start another preview" }).click();
    await expect(page.getByRole("button", { name: "Remove CSV" })).toHaveCount(0);
    await input.setInputFiles(fixture);
    await page.reload();
    await expect(input).toHaveValue("");
    expect(sent).toEqual([]);
    expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0]);
  });
}
test("game and category filters, confirmed business details and no future game availability", async ({ page }) => {
  await page.goto("/shop?game=dragon-ball-z");
  await expect(page.locator(".product-card")).toHaveCount(3);
  await expect(page.getByRole("combobox", { name: "Game", exact: true })).toHaveValue("dragon-ball-z");
  await expect(page.locator('select[name="game"] option')).toHaveText(["All games", "Pokémon", "Dragon Ball Z"]);
  await page.goto("/collections/singles?game=dragon-ball-z&set=Fictional+DBZ+demo+set");
  await expect(page.locator("h1")).toHaveText("Singles.");
  await expect(page.locator(".product-card")).toHaveCount(1);
  await expect(page.locator('select[name="condition"] option')).toHaveText(["Any condition", "NM", "LP", "MP", "HP", "DMG"]);
  await page.goto("/collections/graded?game=dragon-ball-z");
  await expect(page.locator("h1")).toHaveText("Slabs.");
  await expect(page.locator('select[name="grade"] option')).toHaveText(["Any grade", "9"]);
  await page.goto("/collections/sealed");
  await expect(page.locator('select[name="set"], select[name="grade"], select[name="condition"]')).toHaveCount(0);
  await page.goto("/");
  await expect(page.locator("#visit")).toContainText("Monday–Saturday: 11 AM–8 PM");
  await expect(page.locator("#visit")).toContainText("Sunday: 11 AM–6 PM");
  await expect(page.locator('#visit a[href="tel:+17087933107"]')).toBeVisible();
  await expect(page.locator("footer")).toContainText("2008");
});
