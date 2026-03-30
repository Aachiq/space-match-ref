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

interface ISubSubCategoryParams {
  params: Promise<{
    roomType: RoomType;
    subcategory: string;
    subsubcategory: string;
  }>;
}

function toPascalCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: ISubSubCategoryParams) {
  const { subcategory, roomType, subsubcategory } = await params;

  const url = `/category/${roomType}/${subcategory}/${subsubcategory}`;

  return generatePageMetadata(
    `Shop | ${toPascalCase(roomType)} | ${toPascalCase(subcategory)} | ${toPascalCase(subsubcategory)} | SpaceMatch`,
    "Explore our curated collection of exceptional furniture and home decor pieces, handpicked for their outstanding design and quality craftsmanship.",
    `${url}`,
    undefined,
    "/spacematch.png",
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

export default async function page({ params }: ISubSubCategoryParams) {
  const { roomType, subcategory, subsubcategory } = await params;

  // fetch initial data by subCategory as ssr
  const productsBySubSubCategory = await getProductsBySubSubCategory(
    roomType,
    subcategory,
    subsubcategory,
  );

  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent productsByCategory={productsBySubSubCategory.data} />
      </Suspense>
    </>
  );
}
