import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { TransformedProduct } from "@/types/product.types";
import { Product } from "@/types";
import { kebab } from "@/utils/helpers";
import ProductImageGallery from "./ProductImageGallery";
import ProductActions from "./ProductActions";
import RelatedSameProduct from "./RelatedSameProduct";
import RelatedRoomTypeproducts from "./RelatedRoomTypeProducts";
import ProductFaq from "./ProductFaq";

const parsePrice = (price: string | number): number => {
  if (typeof price === "number") return price;
  if (typeof price === "string") return parseFloat(price.replace(/,/g, "")) || 0;
  return 0;
};

const formatPrice = (price: number | string): string => {
  const numPrice = typeof price === "number" ? price : parsePrice(price);
  if (isNaN(numPrice) || numPrice === 0) return "0";
  return numPrice.toLocaleString("en-US");
};

interface IProductDetailsProps {
  product: TransformedProduct;
  similarProducts?: Product[];
  relatedProducts?: Product[];
}

export default function ProductDetails({ product, similarProducts, relatedProducts }: IProductDetailsProps) {
  if (!product) {
    return (
      <div className="container-custom py-20 text-center">
        <h2 className="font-hatton text-3xl mb-4">Product Not Found</h2>
        <p className="mb-8">The product you&apos;re looking for doesn&apos;t exist or has been removed.</p>
        <Link href="/" className="btn-primary">Return to Home</Link>
      </div>
    );
  }

  const discountPercent = parsePrice(product.discount);
  const hasDiscount = discountPercent > 0;

  const { roomType, subcategory } = product;
  const firstRoomType = roomType?.split(",")[0].trim();

  return (
    <div className="bg-white">
      <div className="container-custom py-10 md:py-16">
        {/* Breadcrumbs */}
        <div className="flex items-center flex-wrap gap-0.5 text-xs text-gray-400 mb-10">
          <Link href="/" className="hover:text-[#d6ac60] transition-colors duration-200">
            Home
          </Link>
          <ChevronRight size={13} className="mx-1 text-gray-300" />
          <Link
            href={`/category/${kebab(product.category.split(',')[0])}`}
            className="hover:text-[#d6ac60] transition-colors duration-200 capitalize"
          >
            {product.category.split(',')[0]}
          </Link>
          {product.subcategory && (
            <>
              <ChevronRight size={13} className="mx-1 text-gray-300" />
              <Link
                href={`/category/${kebab(product.category)}/${kebab(product.subcategory)}`}
                className="hover:text-[#d6ac60] transition-colors duration-200"
              >
                {product.subcategory}
              </Link>
            </>
          )}
          <ChevronRight size={13} className="mx-1 text-gray-300" />
          <span className="text-gray-600 font-medium break-words">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 xl:gap-16">
          {/* Product Images client component for zoom/thumbnail interactivity */}
          <ProductImageGallery
            images={product.images as string[]}
            name={product.name}
            hasDiscount={hasDiscount}
            discountPercent={discountPercent}
            productId={product.id}
          />

          {/* Right Column */}
          <div className="lg:pt-2">
            {/* Designer + Name */}
            <div className="mb-8">
              <p className="text-xs font-medium tracking-widest uppercase text-[#d6ac60] mb-2">
                {product.designer}
              </p>
              <h1 className="font-hatton text-3xl md:text-4xl leading-tight tracking-tight text-gray-900">
                {product.name}
              </h1>
            </div>

            {/* Price Section */}
            <div className="space-y-2 pb-4 border-b border-gray-100 mb-4">
              <div className="flex items-baseline gap-3 flex-wrap">
                <p className="text-3xl font-semibold text-gray-900 flex items-center gap-1.5">
                  <img src="/ed.png" className="w-[1em] h-[1em] align-middle" alt="" />
                  {formatPrice(product.price)}
                </p>

                {product.discount > 0 && (
                  <p className="text-gray-400 line-through text-base flex items-center gap-1">
                    <img src="/ed.png" className="w-[0.9em] h-[0.9em] align-middle opacity-50" alt="" />
                    {formatPrice(product.retail_price * (1 + product.vat_percent / 100))}
                  </p>
                )}

                {product.discount > 0 && (
                  <span className="text-[11px] text-gray-500 font-medium tracking-wide">
                    Save {product.discount}%
                  </span>
                )}
              </div>

              <p className="text-xs text-gray-400 tracking-wide">Inclusive of VAT</p>

              {product.stockQuantity === 0 ? (
                <p className="text-xs font-semibold text-red-600 bg-red-50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                  Out of Stock
                </p>
              ) : product.stockQuantity > 0 && product.stockQuantity <= 5 ? (
                <p className="text-xs font-semibold text-orange-600 bg-orange-50 inline-flex items-center gap-1 px-2.5 py-1 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 inline-block" />
                  Only {product.stockQuantity} left in stock!
                </p>
              ) : null}
            </div>

            {/* Interactive: colors, cart, wishlist, accordion, features */}
            <ProductActions product={product} />
          </div>
        </div>
      </div>

      {/* You May Also Like */}
      {firstRoomType && subcategory && similarProducts && similarProducts.length > 0 && (
        <RelatedSameProduct product={product} products={similarProducts} />
      )}

      {/* Complete Your Space */}
      {firstRoomType && relatedProducts && relatedProducts.length > 0 && (
        <RelatedRoomTypeproducts product={product} products={relatedProducts} />
      )}

      {/* FAQ */}
      <div className="container-custom py-12">
        <ProductFaq />
      </div>
    </div>
  );
}
