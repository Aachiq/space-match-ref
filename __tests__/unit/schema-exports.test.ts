import {
  generateOrganizationSchema,
  generateWebsiteSchema,
  generateProductSchema,
  generateBreadcrumbSchema,
  generateBlogPostingSchema,
  generateBlogBreadcrumbSchema,
} from "@/utils/schema";
import { TransformedProduct } from "@/types/product.types";

const mockProductForSchema: Pick<
  TransformedProduct,
  | "id"
  | "name"
  | "description"
  | "price"
  | "brand"
  | "images"
  | "colors"
  | "materials"
  | "dimensions"
  | "weight"
  | "inStock"
  | "sku"
  | "warranty"
  | "careInstructions"
  | "assemblyRequired"
  | "rating"
  | "reviews"
  | "designer"
  | "category"
  | "retail_price"
  | "vat_percent"
  | "discount"
  | "roomType"
  | "subcategory"
> = {
  id: "prod-1",
  name: "Test Sofa",
  description: "A test sofa",
  price: 2999,
  retail_price: 3999,
  vat_percent: 5,
  discount: 10,
  designer: "Designer",
  brand: "TestBrand",
  category: "living-room",
  images: ["/img.jpg"],
  colors: [{ name: "Black", hex: "#000" }],
  materials: "Leather",
  dimensions: { length: 200, width: 90, height: 80 },
  weight: 40,
  rating: 4,
  reviews: 5,
  inStock: true,
  sku: "TEST-001",
  warranty: "2 years",
  careInstructions: "Wipe clean",
  assemblyRequired: false,
  roomType: "living-room",
  subcategory: "sofas",
};

describe("schema.ts exports", () => {
  it("exports generateOrganizationSchema as a function", () => {
    expect(typeof generateOrganizationSchema).toBe("function");
  });

  it("exports generateWebsiteSchema as a function", () => {
    expect(typeof generateWebsiteSchema).toBe("function");
  });

  it("exports generateProductSchema as a function", () => {
    expect(typeof generateProductSchema).toBe("function");
  });

  it("exports generateBreadcrumbSchema as a function", () => {
    expect(typeof generateBreadcrumbSchema).toBe("function");
  });

  it("exports generateBlogPostingSchema as a function", () => {
    expect(typeof generateBlogPostingSchema).toBe("function");
  });

  it("exports generateBlogBreadcrumbSchema as a function", () => {
    expect(typeof generateBlogBreadcrumbSchema).toBe("function");
  });

  it("generateOrganizationSchema returns valid Organization schema", () => {
    const schema = generateOrganizationSchema();
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("Organization");
    expect(schema.name).toBe("Spacematch");
  });

  it("generateWebsiteSchema returns valid WebSite schema", () => {
    const schema = generateWebsiteSchema();
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("WebSite");
  });

  it("generateBlogPostingSchema returns valid BlogPosting schema", () => {
    const schema = generateBlogPostingSchema({
      title: "Test Blog",
      seoDescription: "A test blog",
      coverImage: "/test.jpg",
      publishedAt: "2025-01-01",
      updatedAt: "2025-01-02",
      author: { name: "Spacematch" },
      category: "Design",
      slug: "test-blog",
    });
    expect(schema["@type"]).toBe("BlogPosting");
    expect(schema.headline).toBe("Test Blog");
  });

  it("generateBlogBreadcrumbSchema returns valid BreadcrumbList schema", () => {
    const schema = generateBlogBreadcrumbSchema({
      title: "Test Blog",
      slug: "test-blog",
    });
    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement).toHaveLength(3);
    expect(schema.itemListElement[2].name).toBe("Test Blog");
  });

  it("generateProductSchema returns valid Product schema with correct fields", () => {
    const schema = generateProductSchema(
      mockProductForSchema as TransformedProduct,
      "https://example.com/product/prod-1"
    );
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("Product");
    expect(schema.name).toBe("Test Sofa");
    expect(schema.sku).toBe("TEST-001");
    expect(schema.brand["@type"]).toBe("Brand");
    expect(schema.brand.name).toBe("TestBrand");
    expect(schema.offers["@type"]).toBe("Offer");
    expect(schema.offers.price).toBe(2999);
    expect(schema.offers.availability).toBe("https://schema.org/InStock");
  });

  it("generateBreadcrumbSchema returns valid BreadcrumbList for product", () => {
    const schema = generateBreadcrumbSchema(
      mockProductForSchema as TransformedProduct
    );
    expect(schema["@context"]).toBe("https://schema.org");
    expect(schema["@type"]).toBe("BreadcrumbList");
    expect(schema.itemListElement).toHaveLength(4);
    expect(schema.itemListElement[0].name).toBe("Home");
    expect(schema.itemListElement[1].name).toBe("living-room");
    expect(schema.itemListElement[2].name).toBe("sofas");
    expect(schema.itemListElement[3].name).toBe("Test Sofa");
  });
});
