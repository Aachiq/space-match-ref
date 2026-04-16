import CategoryContent from "@/components/category/CategoryContent";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { roomTypes } from "@/data/home";
import {
  getAllProductsByRoomTypeService,
  RoomType,
} from "@/services/product.service";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const toPascalCase = (slug: string) => {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

const roomTypeDescriptions: Record<string, string> = {
  "living-room":
    "Shop premium sofas, armchairs, coffee tables and living room furniture in Dubai. Curated luxury pieces that elevate your space at Spacematch.",
  bedroom:
    "Discover luxury beds, wardrobes, and bedroom furniture in Dubai. Handpicked collections for a restful, beautifully designed bedroom at Spacematch.",
  "dining-room":
    "Explore elegant dining tables, chairs, and sideboards in Dubai. Premium dining room furniture curated for style and quality at Spacematch.",
  outdoor:
    "Shop luxury outdoor furniture for UAE gardens, terraces, and pools. Weather-resistant, designer outdoor pieces at Spacematch Dubai.",
  kitchen:
    "Discover premium kitchen furniture, islands, and storage solutions in Dubai. Functional elegance for every modern kitchen at Spacematch.",
  office:
    "Shop designer home office furniture in Dubai — ergonomic desks, executive chairs, and storage. Productive and stylish workspaces at Spacematch.",
  "home-office":
    "Shop designer home office furniture in Dubai — ergonomic desks, executive chairs, and storage. Productive and stylish workspaces at Spacematch.",
  bathroom:
    "Explore luxury bathroom furniture and vanities in Dubai. Transform your bathroom into a spa-inspired sanctuary with Spacematch.",
  all: "Browse the full Spacematch collection — luxury furniture and home decor for every room in Dubai and across the UAE.",
  bestsellers:
    "Shop Spacematch bestsellers — the most-loved luxury furniture and home decor pieces chosen by customers across Dubai and the UAE.",
};

interface ICategoryParams {
  params: Promise<{
    roomType: RoomType;
  }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: ICategoryParams) {
  const { roomType } = await params;

  const url = `/category/${roomType}`;
  const description =
    roomTypeDescriptions[roomType] ||
    `Shop ${toPascalCase(roomType)} furniture and decor in Dubai. Curated luxury pieces handpicked for outstanding design and quality at Spacematch.`;
  return generatePageMetadata(
    `Luxury ${toPascalCase(roomType)} Furniture Dubai & UAE | SpaceMatch`,
    description,
    url,
    undefined,
    roomType === "all" ? "/favicon.png"
      : `/home/categories/${roomType.replaceAll("-", " ")}.webp`
  );
}

export async function generateStaticParams() {
  return [
    {
      roomType: "all",
    },
    {
      roomType: "bestsellers",
    },
    ...roomTypes.map((item) => ({
      roomType: item.id,
    })),
  ];
}

export default async function page({ params, searchParams }: ICategoryParams) {
  const { roomType } = await params;
  const queryParams = searchParams ? await searchParams : undefined;

  const validParams = ["living-room", "bedroom", "dining-room", "office", "kitchen", "entryway", "outdoor", "toilet", "all"]
  if (!validParams.includes(roomType)) {
    redirect("/category/all");
  }

  // SSR fetch by (roomType + URL search params)
  const productsByRoomType = await getAllProductsByRoomTypeService(roomType, queryParams);

  return (
    <> 
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent 
          productsByCategory={productsByRoomType.data} 
          // send pagination meta for (totalPages, limit ++)
          meta={productsByRoomType.meta}
        />
      </Suspense>
    </>
  );
}
