import CategoryContent from "@/components/category/CategoryContent";
import { roomTypes } from "@/data/home";
import {
  getAllProductsByRoomTypeService,
  RoomType,
} from "@/services/product.service";
import { generatePageMetadata } from "@/utils/seo";
import { Suspense } from "react";

interface ICategoryParams {
  params: Promise<{
    roomType: RoomType;
  }>;
}

function toPascalCase(slug: string) {
  return slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: ICategoryParams) {
  const { roomType } = await params;

  const url = `/category/${roomType}`;

  return generatePageMetadata(
    `Shop | ${toPascalCase(roomType)} | Spacematch`,
    "Explore our curated collection of exceptional furniture and home decor pieces, handpicked for their outstanding design and quality craftsmanship.",
    `${url}`,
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

export default async function page({ params }: ICategoryParams) {
  const { roomType } = await params;

  // fetch initial data by roomType as ssr by keeping interaction api-call outide
  const productsByRoomType = await getAllProductsByRoomTypeService(roomType);

  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <CategoryContent productsByCategory={productsByRoomType.data} />
      </Suspense>
    </>
  );
}
