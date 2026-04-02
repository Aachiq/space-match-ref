import { WEBSITE_URL } from "@/utils/constants";
import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
       "/dashboard",
       "/dashboard/",
       "/signup/",
       "/signin/",
       "/forget-password/",
       "/reset-password/",
       "/about-us",
       "/designers",
       "/designers/",
      ],
    },
    sitemap: `${WEBSITE_URL}/sitemap.xml`,
  };
}
