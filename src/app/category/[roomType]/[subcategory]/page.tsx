import {
  getProductsBySubCategoryService,
  RoomType,
} from "@/services/product.service";
import { kebab, roomTypeWithSubcategories } from "@/utils/helpers";
import { Suspense } from "react";
import CategoryContent from "@/components/category/CategoryContent";
import { generatePageMetadata } from "@/utils/seo";

interface ISubCategoryParams {
  params: Promise<{
    roomType: RoomType;
    subcategory: string;
  }>;
}

export async function generateMetadata({ params }: ISubCategoryParams) {
  const { subcategory, roomType } = await params;

  const url = `/category/${roomType}/${subcategory}`;

  return generatePageMetadata(
    `${subcategory} Category | SpaceMatch`,
    "Explore our curated collection of exceptional furniture and home decor pieces, handpicked for their outstanding design and quality craftsmanship.",
    `${url}`,
  );
}

export async function generateStaticParams() {
  return roomTypeWithSubcategories.flatMap((item) =>
    item.subcategories.map((subCat) => ({
      roomType: item.roomType,
      subcategory: kebab(subCat),
    })),
  );
}

export default async function page({ params }: ISubCategoryParams) {
  const { roomType, subcategory } = await params;

  // fetch initial data by subCategory as ssr
  const productsBySubCategory = await getProductsBySubCategoryService(
    roomType,
    subcategory,
  );

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent productsByCategory={productsBySubCategory.data} />
      </Suspense>
    </>
  );
}
