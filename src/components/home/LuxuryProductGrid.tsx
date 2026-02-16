"use client"
import { useEffect, useState } from "react";
import LuxuryProductCard from "../product/LuxuryProductCard";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { parsePrice } from "@/utils/helpers";
import { IBestSellerProduct } from "@/types/product.types";

interface LuxuryProductGridProps {
  bestSellerProds: IBestSellerProduct[];
}

const LuxuryProductGrid = ({ bestSellerProds }: LuxuryProductGridProps) => {
  const [products, setProducts] = useState<IBestSellerProduct[]>([]);

  const getProcucts = async (productData: IBestSellerProduct[] | []) => {

    // Parse and format prices for all products
    const processedProducts = productData.map((product: any) => ({
      ...product,
      price: parsePrice(product.price),
      originalPrice: product.originalPrice
        ? parsePrice(product.originalPrice)
        : null,
      retail_price: product.retail_price,
      vat_percent: product.vat_percent,
      discount: product.discount,
      // Ensure other required fields are present
      images: product.images || [
        product.image_url || product.front_png || "",
      ],
      colors:
        product.colors || product.color
          ? [{ name: product.color || "Default", hex: "#000000" }]
          : [{ name: "Default", hex: "#000000" }],
      rating: product.rating || 4.5,
      reviews: product.reviews || 12,
      stock: product.stock_quantity || product.stock || 10,
      designer: product.brand || product.vendor?.business_name || "Designer",
      inStock: (product.stock_quantity || product.stock || 10) > 0,
    }));

    setProducts(processedProducts);
  };

  useEffect(() => {
    getProcucts(bestSellerProds);
  }, []);

  return (
    <section className="w-full">
      {/* Grid sans marges ni espaces - style Louis Vuitton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-0 mb-12">
        {products.map((product: any, index) => (
          <LuxuryProductCard
            key={product.id}
            product={product}
            index={index}
            showGradient={true}
            variant="minimal"
            useCustomImage={false}
          />
        ))}
      </div>

      {/* Bouton mobile */}
      <div className="md:hidden text-center mt-8">
        <Link
          href="/category/all"
          className="inline-flex items-center bg-black text-white px-6 py-3 font-light hover:bg-gray-900 transition-colors"
        >
          View All Products
          <ArrowRight className="w-4 h-4 ml-2" />
        </Link>
      </div>
    </section>
  );
};

export default LuxuryProductGrid;
