import type { Metadata } from "next";
import { WEBSITE_URL } from "./constants";

export type RobotMetaTagType = "index, follow" | "noindex, nofollow";

export function generatePageMetadata(
    title: string,
    description: string,
    path?: string,
    RebotMetaTag?: RobotMetaTagType,
    imageUrl?: string,
    keywords?: string
): Metadata {
    const baseUrl = `${WEBSITE_URL}`;
    const url = path ? (path.startsWith("http") ? path : `${baseUrl}${path}`) : baseUrl;
    const isHomePage = path === "/";
    const ogImageUrl =
        imageUrl ||
        (isHomePage
            ? "/home/categories/living room.webp"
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
        robots: RebotMetaTag,
        keywords: keywords
    };
}
