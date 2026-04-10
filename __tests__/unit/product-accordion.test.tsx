import React from "react";
import { render } from "@testing-library/react";
import ProductAccordion from "@/components/product/ProductAccordion";
import { TransformedProduct } from "@/types/product.types";

beforeAll(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollHeight", {
    configurable: true,
    get() {
      return 0;
    },
  });
  window.requestAnimationFrame = (cb: FrameRequestCallback) => {
    cb(0);
    return 0;
  };
  window.cancelAnimationFrame = () => {};
});

const mockProduct: TransformedProduct = {
  id: "test-123",
  name: "Luxury Sofa",
  description: "A premium handcrafted sofa with Italian leather.",
  price: 5999,
  retail_price: 7999,
  vat_percent: 5,
  discount: 10,
  designer: "Test Designer",
  brand: "TestBrand",
  category: "living-room",
  subcategory: "sofas",
  images: ["/img1.jpg", "/img2.jpg"],
  colors: [{ name: "Ivory", hex: "#FFFFF0" }],
  materials: "Italian Leather",
  dimensions: { length: 220, width: 95, height: 85 },
  weight: 45,
  rating: 4.5,
  reviews: 12,
  inStock: true,
  stockQuantity: 5,
  features: [],
  warranty: "2 years",
  careInstructions: "Wipe with damp cloth",
  assemblyRequired: false,
  style: "Modern",
  roomType: "living-room",
  sku: "LUX-SOFA-001",
  countryOfOrigin: "Italy",
  finish: "Matte",
  shippingCost: 0,
  isNew: true,
  tags: ["luxury"],
};

const noop = () => {};

describe("ProductAccordion SSR content", () => {
  it("renders all 8 accordion section titles in the DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );

    const expectedTitles = [
      "Description",
      "Quality of Materials Used",
      "Dimensions & Weight",
      "Product Care",
      "Delivery & Shipping",
      "Guarantee & Return Policy",
      "Additional Information",
      "Reviews",
    ];

    expectedTitles.forEach((title) => {
      const buttons = container.querySelectorAll("button");
      const found = Array.from(buttons).some((btn) =>
        btn.textContent?.includes(title)
      );
      expect(found).toBe(true);
    });
  });

  it("renders description content in DOM (not hidden by JS)", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain(mockProduct.description);
  });

  it("renders materials content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("premium materials");
  });

  it("renders dimensions content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("Dimensions:");
    expect(container.innerHTML).toContain("Weight:");
  });

  it("renders care content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("dust regularly");
  });

  it("renders delivery content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("3–5 business days");
  });

  it("renders guarantee content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("Return Policy");
  });

  it("renders SKU in additional info", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("LUX-SOFA-001");
  });

  it("renders reviews section content in DOM", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.innerHTML).toContain("share your own experience");
  });

  it("matches structural snapshot", () => {
    const { container } = render(
      <ProductAccordion product={mockProduct} onOpenReviews={noop} />
    );
    expect(container.firstChild).toMatchSnapshot();
  });
});
