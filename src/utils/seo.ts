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
    const url = path ? `${baseUrl}${path}` : baseUrl;
    const image = imageUrl || "";

    return {
        title,
        description,
        openGraph: {
            title,
            description,
            images: [
                {
                    url: image,
                    width: 1200,
                    height: 630,
                    alt: title,
                }
            ],
        },
        twitter: {
            card: "summary_large_image",
            title,
            description,
            images: [image],
        },
        alternates: {
            canonical: url
        },
        robots: RebotMetaTag ? RebotMetaTag : "index, follow"
    };
}