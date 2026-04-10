import React from "react";
import { render } from "@testing-library/react";
import ProductFaq from "@/components/product/ProductFaq";

describe("ProductFaq SSR content", () => {
  const expectedQuestions = [
    "What materials are used in this product?",
    "Can I customize the color or finish?",
    "What is the estimated delivery time?",
    "Do you offer delivery and installation in the UAE?",
    "Is this product covered by a warranty?",
    "How can I contact customer support?",
  ];

  const expectedAnswerSnippets = [
    "detailed information on materials",
    "customized in selected fabrics",
    "Estimated delivery timing",
    "arrange delivery across the UAE",
    "warranty coverage against manufacturing defects",
    "product questions, customization",
  ];

  it("renders all 6 FAQ questions in the DOM", () => {
    const { container } = render(<ProductFaq />);
    expectedQuestions.forEach((question) => {
      expect(container.innerHTML).toContain(question);
    });
  });

  it("renders all 6 FAQ answers in the DOM (not gated by JS state)", () => {
    const { container } = render(<ProductFaq />);
    expectedAnswerSnippets.forEach((snippet) => {
      expect(container.innerHTML).toContain(snippet);
    });
  });

  it("renders the section heading", () => {
    const { container } = render(<ProductFaq />);
    expect(container.innerHTML).toContain("Client Inquiries");
    expect(container.innerHTML).toContain("Got Questions?");
  });

  it("matches structural snapshot", () => {
    const { container } = render(<ProductFaq />);
    expect(container.firstChild).toMatchSnapshot();
  });
});
