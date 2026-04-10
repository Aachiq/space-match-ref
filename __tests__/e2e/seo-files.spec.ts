import { test, expect } from "@playwright/test";

test.describe("robots.txt and sitemap.xml", () => {
  test("robots.txt contains expected directives", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("Disallow: /dashboard");
    expect(body.toLowerCase()).toContain("sitemap:");
  });

  test("sitemap.xml is valid and contains product URLs", async ({ request }) => {
    const response = await request.get("/sitemap.xml");
    expect(response.status()).toBe(200);

    const body = await response.text();
    expect(body).toContain("<urlset");
    expect(body).toContain("/product/");
    expect(body).toContain("<loc>");
  });
});
