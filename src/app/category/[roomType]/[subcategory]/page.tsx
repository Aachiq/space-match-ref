import {
  getProductsBySubCategoryService,
  RoomType,
} from "@/services/product.service";
import { kebab, roomTypeWithSubcategories } from "@/utils/helpers";
import { Suspense } from "react";
import CategoryContent from "@/components/category/CategoryContent";
import { generatePageMetadata } from "@/utils/seo";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";

interface ISubCategoryParams {
  params: Promise<{
    roomType: RoomType;
    subcategory: string;
  }>;
}

function toPascalCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: ISubCategoryParams) {
  const { subcategory, roomType } = await params;

  const url = `/category/${roomType}/${subcategory}`;

  return generatePageMetadata(
    `${toPascalCase(subcategory)} — ${toPascalCase(roomType)} | SpaceMatch`,
    `Shop luxury ${toPascalCase(subcategory).toLowerCase()} for your ${toPascalCase(roomType).toLowerCase()} in Dubai. Designer pieces curated for exceptional quality and style at Spacematch.`,
    url,
    undefined,
    "/spacematch.png",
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
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent productsByCategory={productsBySubCategory.data} />
      </Suspense>
    </>
  );
}
