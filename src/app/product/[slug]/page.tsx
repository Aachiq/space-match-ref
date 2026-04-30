export const dynamic = "force-dynamic";

import NotFound from "@/app/not-found";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import ProductDetails from "@/components/product/ProductDetails";
import {
  getAllProductsService,
  getProductByIdService,
  getProductBySlugService,
  getRelatedProductsService,
  getSimilarProductsService,
} from "@/services/product.service";
import { IProductItemDetails, TransformedProduct } from "@/types/product.types";
import { WEBSITE_URL } from "@/utils/constants";
import { getProductColorHex } from "@/utils/helpers";
import { kebab } from "@/utils/helpers";
import {
  generateBreadcrumbSchema,
  generateOrganizationSchema,
  generateProductSchema,
  generateWebsiteSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import { redirect } from "next/navigation";

const processColors = (prod: IProductItemDetails) => {
  if (prod.color && typeof prod.color === "string") {
    const colorString = prod.color.trim();
    if (colorString) {
      const colorNames = colorString
        .split(",")
        .map((color: string) => color.trim())
        .filter((color: string) => color.length > 0);

      return colorNames.map((colorName: string) => ({
        name: colorName,
        hex: getProductColorHex(colorName),
      }));
    }
  }

  if (Array.isArray(prod.colors) && prod.colors.length > 0) {
    return prod.colors.map((color: string) => {
      const cleanedColor = color.replace(/'/g, "").trim();
      return {
        name: cleanedColor,
        hex: getProductColorHex(cleanedColor),
      };
    });
  }

  return [{ name: "Default", hex: "#000000" }];
};

interface IProductParams {
  params: Promise<{ slug: string }>;
}

function toPascalCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: IProductParams) {
  const { slug } = await params;
  const productItemResult = await getProductBySlugService(slug);
  if (productItemResult && productItemResult.product) {
    const { product } = productItemResult;
    const title = `${product.name} - ${toPascalCase(product.room_type)} Furniture Dubai & UAE | SpaceMatch`;
    const description = `Explore the exquisite ${product.name} by ${product.brand || "Unknown Designer"}. Discover its features, pricing, and availability. Perfect for enhancing your ${product.room_type || product.category} decor. Shop now at Spacematch!`;
    const imageUrl = product.front_png || "/spacematch.png";
    const url = `/product/${slug}`;
    return generatePageMetadata(title, description, url, undefined, imageUrl);
  }
}

export async function generateStaticParams() {
  const products = await getAllProductsService();
  return products.data.map((prod) => ({ id: prod.slug }));
}

export default async function page({ params }: IProductParams) {
  const parmasUrl = await params;
  const slug = parmasUrl?.slug;

  if (!slug) NotFound();

  // get product by slug instead of id
  const json = await getProductBySlugService(slug);
  let product = json?.product;

  // If not found by slug fallback to ID 
  if (!product) {
    const productById = await getProductByIdService(slug);

    product = productById?.product;

    // If found by ID redirect to slug URL
    if (product?.slug) {
      redirect(`/product/${product.slug}`);
    } else {
      if (!product) NotFound();
    }
  }

  const transformedProduct: TransformedProduct = {
    id: json.product.id,
    slug: json.product.slug,
    name: json.product.name,
    description: json.product.description,
    price: json.product.price,
    originalPrice: json.product.retail_price || undefined,
    retail_price: json.product.wholesale_price,
    vat_percent: json.product.vat_percent,
    discount: json.product.discount,
    designer: json.product.brand || "Unknown Designer",
    category: json.product.room_type || json.product.category.toLowerCase(),
    subcategory: json.product.subcategory,
    images: [
      json.product.front_png,
      json.product.side_png,
      json.product.back_png || json.product.detail_png,
      json.product.lifestyle_png,
    ].filter(Boolean),
    side_png: json.product.side_png,
    is_fabric: json.product.is_fabric || false,

    colors: processColors(json.product),
    materials: json.product.materials || "",
    dimensions: {
      length: json.product.dimensions_l || 0,
      width: json.product.dimensions_w || 0,
      height: json.product.dimensions_h || 0,
    },
    weight: json.product.weight || 0,
    rating: 0,
    reviews: 0,
    inStock: json.product.stock_quantity > 0,
    stockQuantity: json.product.stock_quantity,
    features: [],
    warranty: json.product.warranty || "",
    careInstructions: json.product.care_instructions || "",
    assemblyRequired: json.product.assembly_required || false,
    style: json.product.style || "",
    roomType: json.product.room_type || "",
    brand: json.product.brand || "",
    sku: json.product.sku || "",
    countryOfOrigin: json.product.country_of_origin || "",
    finish: json.product.finish || "",
    shippingCost: json.product.shipping_cost || 0,
    isNew: json.product.new_in || false,
    tags: json.product.tag ? [json.product.tag] : [],
  };

  const firstRoomType = transformedProduct.roomType?.split(",")[0].trim();
  const subcategory = transformedProduct.subcategory;

  // Fetch similar + related products in parallel server-side
  const [similarRes, relatedRes] = await Promise.allSettled([
    firstRoomType && subcategory
      ? getSimilarProductsService({
        productId: transformedProduct.id,
        subcategory,
        style: transformedProduct.style,
        colors: transformedProduct.colors?.map((c) => c.name),
        price: transformedProduct.price,
        materials: transformedProduct.materials,
        roomType: kebab(firstRoomType),
      })
      : Promise.resolve(null),
    firstRoomType
      ? getRelatedProductsService({
        roomType: kebab(firstRoomType),
        subcategory,
        style: transformedProduct.style,
        colors: transformedProduct.colors?.map((c) => c.name),
        price: transformedProduct.price,
        productId: transformedProduct.id,
      })
      : Promise.resolve(null),
  ]);

  const similarProducts = similarRes.status === "fulfilled" ? (similarRes.value?.data ?? []) : [];
  const relatedProducts = relatedRes.status === "fulfilled" ? (relatedRes.value?.data ?? []) : [];

  return (
    <>
      <SchemaMarkup
        schema={[
          generateProductSchema(transformedProduct, `${WEBSITE_URL}/product/${slug}`),
          generateOrganizationSchema(),
          generateWebsiteSchema(),
          generateBreadcrumbSchema(transformedProduct),
        ]}
      />
      <ProductDetails
        product={transformedProduct}
        similarProducts={similarProducts}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
