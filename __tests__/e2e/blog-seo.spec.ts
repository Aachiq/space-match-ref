import { test, expect } from "@playwright/test";

test.describe("Blog page SEO checks", () => {
  test("blog listing page loads with valid status", async ({ page }) => {
    const response = await page.goto("/blogs", { waitUntil: "domcontentloaded" });
    expect(response).not.toBeNull();
    expect(response!.status()).toBe(200);
  });

  test("blog detail page title contains article title and body is visible", async ({ page }) => {
    await page.goto("/blogs", { waitUntil: "domcontentloaded" });

    const articleLink = page.locator('a[href*="/blogs/"]').first();
    await expect(articleLink).toBeVisible({ timeout: 15000 });

    const href = await articleLink.getAttribute("href");
    expect(href).toBeTruthy();

    const slug = href!.split("/blogs/")[1]?.replace(/\/$/, "");
    expect(slug).toBeTruthy();

    const detailResponse = await page.goto(href!, { waitUntil: "domcontentloaded" });
    expect(detailResponse).not.toBeNull();
    expect(detailResponse!.status()).toBe(200);

    const pageTitle = await page.title();
    expect(pageTitle.length).toBeGreaterThan(5);

    const scripts = await page.$$eval(
      'script[type="application/ld+json"]',
      (els) => els.map((el) => el.textContent || "")
    );

    const blogPostingSchema = scripts
      .map((s) => {
        try {
          const data = JSON.parse(s);
          const schemas = Array.isArray(data) ? data : [data];
          return schemas.find(
            (schema: Record<string, unknown>) => schema["@type"] === "BlogPosting"
          );
        } catch {
          return undefined;
        }
      })
      .find(Boolean);

    expect(blogPostingSchema).toBeTruthy();

    const schemaHeadline = (blogPostingSchema as Record<string, string>).headline;
    expect(schemaHeadline).toBeTruthy();
    expect(pageTitle).toContain(schemaHeadline);

    const articleBody = page.locator("article, [class*='article'], [class*='body'], [class*='content'], main").first();
    await expect(articleBody).toBeVisible({ timeout: 10000 });
  });

  test("blog detail page has BlogPosting JSON-LD schema", async ({ page }) => {
    await page.goto("/blogs", { waitUntil: "domcontentloaded" });

    const articleLink = page.locator('a[href*="/blogs/"]').first();
    await expect(articleLink).toBeVisible({ timeout: 15000 });

    const href = await articleLink.getAttribute("href");
    await page.goto(href!, { waitUntil: "domcontentloaded" });

    const scripts = await page.$$eval(
      'script[type="application/ld+json"]',
      (els) => els.map((el) => el.textContent || "")
    );

    const hasBlogPosting = scripts.some((s) => {
      try {
        const data = JSON.parse(s);
        const schemas = Array.isArray(data) ? data : [data];
        return schemas.some((schema: Record<string, unknown>) => schema["@type"] === "BlogPosting");
      } catch {
        return false;
      }
    });

    expect(hasBlogPosting).toBe(true);
  });

  test("blog detail page has BreadcrumbList JSON-LD schema", async ({ page }) => {
    await page.goto("/blogs", { waitUntil: "domcontentloaded" });

    const articleLink = page.locator('a[href*="/blogs/"]').first();
    await expect(articleLink).toBeVisible({ timeout: 15000 });

    const href = await articleLink.getAttribute("href");
    await page.goto(href!, { waitUntil: "domcontentloaded" });

    const scripts = await page.$$eval(
      'script[type="application/ld+json"]',
      (els) => els.map((el) => el.textContent || "")
    );

    const hasBreadcrumb = scripts.some((s) => {
      try {
        const data = JSON.parse(s);
        const schemas = Array.isArray(data) ? data : [data];
        return schemas.some(
          (schema: Record<string, unknown>) => schema["@type"] === "BreadcrumbList"
        );
      } catch {
        return false;
      }
    });

    expect(hasBreadcrumb).toBe(true);
  });
});
