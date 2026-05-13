import {
  getProductsBySubSubCategory,
  RoomType,
} from "@/services/product.service";
import { Suspense } from "react";
import {
  getRoomTypeBySubCategory,
  kebab,
  SubCatWithSubSubCategoriesArray,
} from "@/utils/helpers";
import CategoryContent from "@/components/category/CategoryContent";
import { generatePageMetadata } from "@/utils/seo";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { toPascalCase } from "../../page";

interface ISubSubCategoryParams {
  params: Promise<{
    roomType: RoomType;
    subcategory: string;
    subsubcategory: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: ISubSubCategoryParams) {
  const { subcategory, roomType, subsubcategory } = await params;

  const url = `/category/${roomType}/${subcategory}/${subsubcategory}`;

  return generatePageMetadata(
    `Shop | ${toPascalCase(roomType)} | ${toPascalCase(subcategory)} | ${toPascalCase(subsubcategory)} | SpaceMatch`,
    "Explore our curated collection of exceptional furniture and home decor pieces, handpicked for their outstanding design and quality craftsmanship.",
    `${url}`,
    undefined,
    "/favicon.png",
  );
}

export async function generateStaticParams() {
  return SubCatWithSubSubCategoriesArray.flatMap((item) => {
    const roomType =
      getRoomTypeBySubCategory(item.subCategory) || "living-room";

    // return the mapped array for flatMap
    return item.subSubCategories.map((subSubItem) => ({
      subcategory: kebab(item.subCategory),
      subsubcategory: kebab(subSubItem),
      roomType,
    }));
  });
}

export default async function page({ params, searchParams }: ISubSubCategoryParams) {
  const { roomType, subcategory, subsubcategory } = await params;
  const queryParams = searchParams ? await searchParams : undefined;

  // fetch initial data by subCategory as ssr
  let productsBySubSubCategory;
  try {
    productsBySubSubCategory = await getProductsBySubSubCategory(
      roomType,
      subcategory,
      subsubcategory,
      queryParams
    );
  } catch {
    productsBySubSubCategory = {
      result: "error" as const,
      data: [],
      meta: { total: 0, page: 1, limit: 24, totalPages: 0 },
    };
  }

  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent productsByCategory={productsBySubSubCategory.data} meta={productsBySubSubCategory.meta} />
      </Suspense>
    </>
  );
}
