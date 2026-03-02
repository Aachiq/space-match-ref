"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Product = {
  id: string;
  name: string;
  price: string;
  originalPrice?: string;
  discount?: number;
  front_png: string;
};

const newArrivals: Product[] = [
  { id: "dc45a514-730f-4a0e-9d99-da4fb3555cbe", name: "ISCHIA", price: "24,020", originalPrice: "28,500", discount: 16, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/dc45a514-730f-4a0e-9d99-da4fb3555cbe/front_png.jpg" },
  { id: "8823dcba-35ed-4ad9-a162-968dc38d49f6", name: "Heveya® Linen Fitted Sheet - King, Natural", price: "620", originalPrice: "750", discount: 17, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/8823dcba-35ed-4ad9-a162-968dc38d49f6/front.jpg?v=1770621857531" },
  { id: "9d59957f-a917-4f3d-9eae-e1061fada8da", name: "SELVA", price: "26,430", originalPrice: "31,000", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/9d59957f-a917-4f3d-9eae-e1061fada8da/front.png?v=1762284268634" },
  { id: "24830f28-94cd-413d-a2aa-57992e6ac7d3", name: "VIVIDIA", price: "925", originalPrice: "1,100", discount: 16, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/24830f28-94cd-413d-a2aa-57992e6ac7d3/front.png?v=1762311441482" },
];

const bestSeller: Product[] = [
  { id: "bf9c66e1-3598-4dfd-bd11-8548b2b44fdc", name: "VENETIAN", price: "27,740", originalPrice: "32,000", discount: 13, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/bf9c66e1-3598-4dfd-bd11-8548b2b44fdc/front_png.png" },
  { id: "0699fd82-299f-4649-ac34-e4b03fcff9b9", name: "Heveya® Linen Flat Sheet - Queen, Natural", price: "520", originalPrice: "620", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/0699fd82-299f-4649-ac34-e4b03fcff9b9/front.jpg?v=1770621449068" },
  { id: "69076ca4-2219-47de-b4f4-77117ae38e78", name: "MOSAICO", price: "23,785", originalPrice: "28,000", discount: 15, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/69076ca4-2219-47de-b4f4-77117ae38e78/front_png.png" },
  { id: "ab248c0c-0c27-4e16-8e18-814029d587fa", name: "Vluv Kapsul Sova Balance Stool", price: "795", originalPrice: "950", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/70b080c9-8e7e-4ad1-807b-dfce563699a8/products/ab248c0c-0c27-4e16-8e18-814029d587fa/front.webp?v=1760688899434" },
];

const mostPopular: Product[] = [
  { id: "7a72ef55-0676-4ced-a1e6-8487ee84b120", name: "SERENA", price: "34,755", originalPrice: "40,000", discount: 13, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/7a72ef55-0676-4ced-a1e6-8487ee84b120/front_png.jpg" },
  { id: "94efec82-442f-4464-9a97-65f9b95721a2", name: "Heveya® Linen Fitted Sheet - Super King, Natural", price: "680", originalPrice: "820", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/3215ccd3-5fb1-4ba8-a314-5664e0005ac2/products/94efec82-442f-4464-9a97-65f9b95721a2/front.jpg?v=1770621961019" },
  { id: "c2332bb9-d967-455d-b176-8160b9953932", name: "AFFRESCO", price: "10,875", originalPrice: "12,800", discount: 15, front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/c2332bb9-d967-455d-b176-8160b9953932/front.png?v=1762284126311" },
  { id: "caf00138-a009-4d09-96d8-c35bc2518838", name: "AMBRETTA", price: "910", originalPrice: "1,080", front_png: "https://marahb-media.s3.us-east-1.amazonaws.com/vendors/55b788bf-4982-49bb-8447-57d986677ed4/products/caf00138-a009-4d09-96d8-c35bc2518838/front.png?v=1762312164083" },
];

const tabs = [
  { key: "new-arrivals", label: "New Arrivals", products: newArrivals },
  { key: "best-seller", label: "Best Seller", products: bestSeller },
  { key: "most-popular", label: "Most Popular", products: mostPopular },
];

function StarRating() {
  return (
    <div className="flex gap-0.5 mb-2">
      {[...Array(5)].map((_, i) => (
        <svg key={i} className="w-3.5 h-3.5 fill-[#d6ac60] text-[#d6ac60]" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function TrendingSection() {
  const [activeTab, setActiveTab] = useState("new-arrivals");
  const current = tabs.find((t) => t.key === activeTab)!;

  return (
    <section className="py-20 bg-[#faf9f7]">
      <div className="container-custom">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-12 gap-4">
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
            Trending Now
          </h2>
          <div className="flex gap-6 border-b border-gray-200">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 text-sm font-medium whitespace-nowrap transition-all duration-200 border-b-2 -mb-px ${
                  activeTab === tab.key
                    ? "border-[#d6ac60] text-gray-900"
                    : "border-transparent text-gray-400 hover:text-gray-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {current.products.map((product) => (
            <div key={product.id} className="group relative bg-white border border-gray-100 hover:border-[#d6ac60]/40 transition-all duration-300">
              <div className="relative aspect-square overflow-hidden bg-gray-50">
                {product.discount && product.discount > 0 ? (
                  <div className="absolute top-3 left-3 z-10 bg-[#d6ac60] text-white text-xs font-bold px-2 py-1 leading-tight">
                    -{product.discount}%
                  </div>
                ) : null}
                <button
                  aria-label="Add to wishlist"
                  className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-white/80 backdrop-blur-sm hover:bg-white transition-all duration-200 group/heart shadow-sm"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    className="w-4 h-4 text-gray-400 group-hover/heart:text-[#d6ac60] transition-colors duration-200"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                  </svg>
                </button>
                <Image
                  src={product.front_png}
                  alt={product.name}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                />
              </div>
              <div className="p-4">
                <StarRating />
                <h3 className="font-medium text-gray-900 text-sm tracking-wide mb-1 truncate">
                  {product.name}
                </h3>
                <div className="flex items-center gap-2 mb-3">
                  <p className="text-sm text-gray-900 font-medium">AED {product.price}</p>
                  {product.originalPrice && (
                    <p className="text-xs text-gray-400 line-through">AED {product.originalPrice}</p>
                  )}
                </div>
                <Link
                  href={`/product/${product.id}`}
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