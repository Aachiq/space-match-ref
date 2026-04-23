"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import HomeWishlistButton from "./HomeWishlistButton";

type Product = {
  id: string;
  slug: string;
  name: string;
  price: string;
  originalPrice?: string;
  discount?: number;
  front_png: string;
};

const newArrivals: Product[] = [
  {
    id: "dc45a514-730f-4a0e-9d99-da4fb3555cbe",
    slug: "ischia-7353b4db",
    name: "ISCHIA",
    price: "24,020",
    originalPrice: "28,500",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/dc45a514-730f-4a0e-9d99-da4fb3555cbe/front_png.jpg",
  },
  {
    slug: "heveya-linen-fitted-sheet-set-king-natural-5fb2286c",
    id: "8823dcba-35ed-4ad9-a162-968dc38d49f6",
    name: "Heveya® Linen Fitted Sheet - King, Natural",
    price: "620",
    originalPrice: "750",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8823dcba-35ed-4ad9-a162-968dc38d49f6/front.jpg?v=1770621857531",
  },
  {
    slug: "selva-8899c88e",
    id: "9d59957f-a917-4f3d-9eae-e1061fada8da",
    name: "SELVA",
    price: "26,430",
    originalPrice: "31,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/9d59957f-a917-4f3d-9eae-e1061fada8da/front.png?v=1762284268634",
  },
  {
    slug: "vividia-0cf69e64",
    id: "24830f28-94cd-413d-a2aa-57992e6ac7d3",
    name: "VIVIDIA",
    price: "925",
    originalPrice: "1,100",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/24830f28-94cd-413d-a2aa-57992e6ac7d3/front.png?v=1762311441482",
  },
];

const bestSeller: Product[] = [
  {
    slug: "venetian-34f56f0a",
    id: "bf9c66e1-3598-4dfd-bd11-8548b2b44fdc",
    name: "VENETIAN",
    price: "27,740",
    originalPrice: "32,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/bf9c66e1-3598-4dfd-bd11-8548b2b44fdc/front_png.png",
  },
  {
    slug: "heveya-linen-flat-sheet-set-queen-natural-755ca978",
    id: "0699fd82-299f-4649-ac34-e4b03fcff9b9",
    name: "Heveya® Linen Flat Sheet - Queen, Natural",
    price: "520",
    originalPrice: "620",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0699fd82-299f-4649-ac34-e4b03fcff9b9/front.jpg?v=1770621449068",
  },
  {
    slug: "mosaico-50a567e9",
    id: "69076ca4-2219-47de-b4f4-77117ae38e78",
    name: "MOSAICO",
    price: "23,785",
    originalPrice: "28,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/69076ca4-2219-47de-b4f4-77117ae38e78/front_png.png",
  },
  {
    slug: "vluv-kapsul-sova-balance-stool-28e2d0dd",
    id: "ab248c0c-0c27-4e16-8e18-814029d587fa",
    name: "Vluv Kapsul Sova Balance Stool",
    price: "795",
    originalPrice: "950",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/70b080c9-8e7e-4ad1-807b-dfce563699a8/products/ab248c0c-0c27-4e16-8e18-814029d587fa/front.webp?v=1760688899434",
  },
];

const mostPopular: Product[] = [
  {
    slug: "serena-26df6d7d",
    id: "7a72ef55-0676-4ced-a1e6-8487ee84b120",
    name: "SERENA",
    price: "34,755",
    originalPrice: "40,000",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/7a72ef55-0676-4ced-a1e6-8487ee84b120/front_png.jpg",
  },
  {
    slug: "heveya-linen-fitted-sheet-set-super-king-natural-f1016ef6",
    id: "94efec82-442f-4464-9a97-65f9b95721a2",
    name: "Heveya® Linen Fitted Sheet - Super King, Natural",
    price: "680",
    originalPrice: "820",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/94efec82-442f-4464-9a97-65f9b95721a2/front.jpg?v=1770621961019",
  },
  {
    slug: "affresco-f7f9d81c",
    id: "c2332bb9-d967-455d-b176-8160b9953932",
    name: "AFFRESCO",
    price: "10,875",
    originalPrice: "12,800",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c2332bb9-d967-455d-b176-8160b9953932/front.png?v=1762284126311",
  },
  {
    slug: "ambretta-99cfd4fb",
    id: "caf00138-a009-4d09-96d8-c35bc2518838",
    name: "AMBRETTA",
    price: "910",
    originalPrice: "1,080",
    front_png:
      "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/caf00138-a009-4d09-96d8-c35bc2518838/front.png?v=1762312164083",
  },
];

const tabs = [
  { key: "new-arrivals", label: "New Arrivals", products: newArrivals },
  { key: "best-seller", label: "Best Seller", products: bestSeller },
  { key: "most-popular", label: "Most Popular", products: mostPopular },
];

export default function TrendingSection() {
  const [activeTab, setActiveTab] = useState("new-arrivals");
  const current = tabs.find((t) => t.key === activeTab)!;

  return (
    <section className="py-8 md:py-16 bg-[#faf9f7]">
      <div className="container-custom">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 md:mb-12 gap-3 md:gap-4">
          <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900">
            Trending Now
          </h2>
          <div className="flex gap-6 border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 text-sm font-medium whitespace-nowrap transition-all duration-200 border-b-2 -mb-px ${activeTab === tab.key
                    ? "border-[#d6ac60] text-gray-900"
                    : "border-transparent text-gray-400 hover:text-gray-700"
                  }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2 sm:grid sm:grid-cols-2 sm:overflow-x-visible sm:pb-0 lg:grid-cols-4 lg:gap-6">
          {current.products.map((product) => (
            <div
              key={product.id}
              className="w-56 flex-shrink-0 sm:w-auto sm:flex-shrink group relative bg-white border border-gray-100 hover:border-[#d6ac60]/40 transition-all duration-300"
            >
              <div className="relative aspect-square overflow-hidden bg-gray-50">
                {product.discount && product.discount > 0 ? (
                  <div className="absolute top-3 left-3 z-10 bg-[#d6ac60] text-white text-xs font-bold px-2 py-1 leading-tight">
                    -{product.discount}%
                  </div>
                ) : null}
                <HomeWishlistButton
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.front_png,
                  }}
                />
                <Image
                  src={product.front_png}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              </div>
              <div className="p-4">
                {/* <StarRating /> */}
                <h3 className="font-medium text-gray-900 text-sm tracking-wide mb-1 truncate">
                  {product.name}
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-sm text-gray-900 font-medium">
                    AED {product.originalPrice}
                  </p>
                  {/* {product.originalPrice && (
                    <p className="text-xs text-gray-400 line-through">
                      AED {product.originalPrice}
                    </p>
                  )} */}
                </div>
                <Link
                  href={`/product/${product.slug}`}
                  className="inline-block w-full text-center bg-gray-900 text-white text-xs font-medium py-2 px-4 uppercase tracking-widest border border-gray-900 hover:bg-white hover:text-gray-900 transition-all duration-200"
                >
                  View Product
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
