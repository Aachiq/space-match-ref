import { test, expect } from "@playwright/test";

test.describe("Homepage → Category → Product flow", () => {
  test("homepage loads with valid status and title", async ({ page }) => {
    const response = await page.goto("/");
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);

    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
    expect(title.toLowerCase()).toContain("spacematch");
  });

  test("category page loads with valid status and title", async ({ page }) => {
    const response = await page.goto("/category/all", { waitUntil: "domcontentloaded" });
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);

    const title = await page.title();
    expect(title.length).toBeGreaterThan(0);
  });

  test("product page loads with valid status and title", async ({ page }) => {
    await page.goto("/category/all", { waitUntil: "domcontentloaded" });

    const productLink = page.locator('a[href*="/product/"]').first();
    await expect(productLink).toBeVisible({ timeout: 15000 });

    const href = await productLink.getAttribute("href");
    expect(href).toBeTruthy();

    const productResponse = await page.goto(href!, { waitUntil: "domcontentloaded" });
    expect(productResponse).not.toBeNull();
    expect(productResponse!.status()).toBe(200);

    expect(page.url()).toContain("/product/");

    const productTitle = await page.title();
    expect(productTitle.length).toBeGreaterThan(5);
  });

  test("product page contains accordion text in raw HTML", async ({ page }) => {
    await page.goto("/category/all", { waitUntil: "domcontentloaded" });

    const productLink = page.locator('a[href*="/product/"]').first();
    await expect(productLink).toBeVisible({ timeout: 15000 });

    const href = await productLink.getAttribute("href");
    await page.goto(href!, { waitUntil: "domcontentloaded" });

    const bodyHtml = await page.content();
    expect(bodyHtml).toContain("Description");
    expect(bodyHtml).toContain("Product Care");
    expect(bodyHtml).toContain("Delivery &amp; Shipping");
  });

  test("product page has JSON-LD Product schema", async ({ page }) => {
    await page.goto("/category/all", { waitUntil: "domcontentloaded" });

    const productLink = page.locator('a[href*="/product/"]').first();
    await expect(productLink).toBeVisible({ timeout: 15000 });

    const href = await productLink.getAttribute("href");
    await page.goto(href!, { waitUntil: "domcontentloaded" });

    const scripts = await page.$$eval(
      'script[type="application/ld+json"]',
      (els) => els.map((el) => el.textContent || "")
    );

    const hasProductSchema = scripts.some((s) => {
      try {
        const data = JSON.parse(s);
        const schemas = Array.isArray(data) ? data : [data];
        return schemas.some((schema: Record<string, unknown>) => schema["@type"] === "Product");
      } catch {
        return false;
      }
    });

    expect(hasProductSchema).toBe(true);
  });
});
