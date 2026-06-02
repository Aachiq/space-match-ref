import {
  getProductsBySubCategoryService,
  RoomType,
} from "@/services/product.service";
import { Suspense } from "react";
import CategoryPageSkeleton from "@/components/category/CategoryPageSkeleton";
import CategoryContent from "@/components/category/CategoryContent";
import { generatePageMetadata } from "@/utils/seo";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { toPascalCase } from "../page";

export const dynamic = 'force-dynamic';

interface ISubCategoryParams {
  params: Promise<{
    roomType: RoomType;
    subcategory: string;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: ISubCategoryParams) {
  const { subcategory, roomType } = await params;

  const url = `/category/${roomType}/${subcategory}`;

  return generatePageMetadata(
    `${toPascalCase(subcategory)} ${toPascalCase(roomType)} | SpaceMatch`,
    `Shop luxury ${toPascalCase(subcategory).toLowerCase()} for your ${toPascalCase(roomType).toLowerCase()} in Dubai. Designer pieces curated for exceptional quality and style at Spacematch.`,
    url,
    undefined,
    "/favicon.png",
  );
}

export default async function page({ params, searchParams }: ISubCategoryParams) {
  const { roomType, subcategory } = await params;
  const queryParams = searchParams ? await searchParams : undefined;

  let productsBySubCategory;
  try {
    productsBySubCategory = await getProductsBySubCategoryService(
      roomType,
      subcategory,
      queryParams
    );
  } catch {
    productsBySubCategory = {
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
      <Suspense fallback={<CategoryPageSkeleton />}>
        <CategoryContent productsByCategory={productsBySubCategory.data} meta={productsBySubCategory.meta} />
      </Suspense>
    </>
  );
}
