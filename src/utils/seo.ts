import type { Metadata } from "next";
import { WEBSITE_URL } from "./constants";

type RobotMetaTagType = "index, follow" | "noindex, nofollow";

export function generatePageMetadata(
    title: string,
    description: string,
    path?: string,
    RebotMetaTag?: RobotMetaTagType,
    imageUrl?: string
): Metadata {
    const baseUrl = `${WEBSITE_URL}`;
    const url = path ? (path.startsWith("http") ? path : `${baseUrl}${path}`) : baseUrl;
    const isHomePage = path === "/";
    const isCategoryPage = path?.startsWith("/category/");
    const currentCategory = isCategoryPage ? path?.split("/")[2] || undefined : undefined;
    const ogImageUrl =
        imageUrl ||
        (isHomePage
            ? "/home/categories/living room.webp"
            : isCategoryPage
                ? `/home/categories/${currentCategory?.replaceAll("-", "")}.webp`
                : "/favicon.png");

    const ogImages = [
        {
            url: ogImageUrl,
            width: 1200,
            height: 630,
            alt: title,
        },
    ];

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            ...(ogImages && { images: ogImages }),
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            ...(imageUrl && { images: [imageUrl] }),
        },
        alternates: {
            canonical: url,
        },
        robots: RebotMetaTag ? RebotMetaTag : "index, follow",
    };
}
