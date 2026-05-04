import { WEBSITE_URL } from "./constants";
import { TransformedProduct } from "@/types/product.types";
import { kebab } from "./helpers";

// Base schema types
interface BaseSchema {
  "@context": string;
  "@type": string;
}

interface OrganizationSchema extends BaseSchema {
  "@type": "Organization";
  name: string;
  url: string;
  logo: {
    "@type": "ImageObject";
    url: string;
  };
  description: string;
  contactPoint: {
    "@type": "ContactPoint";
    telephone: string;
    contactType: string;
    email: string;
  };
  sameAs: string[];
  address: {
    "@type": "PostalAddress";
    addressCountry: string;
    addressRegion: string;
    addressLocality: string;
  };
}

interface WebsiteSchema extends BaseSchema {
  "@type": "WebSite";
  name: string;
  url: string;
  description: string;
  potentialAction: {
    "@type": "SearchAction";
    target: {
      "@type": "EntryPoint";
      urlTemplate: string;
    };
    "query-input": string;
  };
  publisher: {
    "@type": "Organization";
    name: string;
    logo: {
      "@type": "ImageObject";
      url: string;
    };
  };
}

interface ProductSchema extends BaseSchema {
  "@type": "Product";
  name: string;
  slug: string;
  description: string;
  sku: string;
  brand: {
    "@type": "Brand";
    name: string;
  };
  image: string[];
  offers: {
    "@type": "Offer";
    url: string;
    priceCurrency: string;
    price: number | string;
    availability:
    | "https://schema.org/InStock"
    | "https://schema.org/OutOfStock";
    itemCondition:
    | "https://schema.org/NewCondition"
    | "https://schema.org/UsedCondition";
  };
  color?: string[];
  material?: string;
  weight?: string;
  dimensions?: {
    "@type": "QuantitativeValue";
    height?: string;
    width?: string;
    depth?: string;
  };
  additionalProperty?: {
    "@type": "PropertyValue";
    name: string;
    value: string | number | boolean;
  }[];
}

interface BreadcrumbListSchema extends BaseSchema {
  "@type": "BreadcrumbList",
  itemListElement: {
    "@type": "ListItem";
    position: number;
    name: string;
    item: string;
  }[];
}

interface BlogPostingSchema extends BaseSchema {
  "@type": "BlogPosting";
  headline: string;
  description: string;
  image: string;
  datePublished: string;
  dateModified: string;
  author: {
    "@type": "Person" | "Organization";
    name: string;
  };
  publisher: {
    "@type": "Organization";
    name: string;
    logo: {
      "@type": "ImageObject";
      url: string;
    };
  };
  mainEntityOfPage: {
    "@type": "WebPage";
    "@id": string;
  };
  articleSection: string;
  wordCount?: number;
}

export type SchemaType = OrganizationSchema | WebsiteSchema | ProductSchema | BreadcrumbListSchema | BlogPostingSchema;

// Schema generators
export const generateOrganizationSchema = (): OrganizationSchema => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Spacematch",
  url: WEBSITE_URL || "https://www.spacematch.ae/",
  logo: {
    "@type": "ImageObject",
    url: `${WEBSITE_URL}/images/logo-transparent.png`,
  },
  description:
    "SpaceMatch is a leading luxury furniture brand in the UAE, offering premium, high-quality furniture and contemporary home décor for living rooms, bedrooms, dining rooms, offices, kitchens, entryways, outdoor areas, and bathrooms. We provide complete room furnishing solutions, guiding clients to select the ideal combination of sofas, tables, lighting, and décor. Each designer piece is crafted for comfort, style, and durability. With personalized service and attention to detail, SpaceMatch delivers a seamless, sophisticated, and modern home experience across Dubai and the UAE.",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+971 50 671 6344",
    contactType: "customer service",
    email: "contact@spacematch.ae",
  },
  sameAs: [
    "https://www.facebook.com/spacematch.ae/",
    "https://www.tiktok.com/@spacematch_official?lang=en",
    "https://www.instagram.com/spacematch.ae/",
    "https://www.linkedin.com/company/spacematch-ae",
  ],
  address: {
    "@type": "PostalAddress",
    addressCountry: "United Arab EmiratesAE",
    addressRegion: "Dubai",
    addressLocality: "Wadi Al Safa 3, Majan",
  },
});

export const generateWebsiteSchema = (): WebsiteSchema => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Spacematch - Discover the Art of Refined Living",
  url: WEBSITE_URL || "https://www.spacematch.ae/",
  description:
    "SpaceMatch is a leading luxury furniture brand in the UAE, offering premium, high-quality furniture and contemporary home décor for living rooms, bedrooms, dining rooms, offices, kitchens, entryways, outdoor areas, and bathrooms. We provide complete room furnishing solutions, guiding clients to select the ideal combination of sofas, tables, lighting, and décor. Each designer piece is crafted for comfort, style, and durability. With personalized service and attention to detail, SpaceMatch delivers a seamless, sophisticated, and modern home experience across Dubai and the UAE.",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${WEBSITE_URL}/category/all?search={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
  publisher: {
    "@type": "Organization",
    name: "Spacematch",
    logo: {
      "@type": "ImageObject",
      url: `${WEBSITE_URL}/favicon.png`,
    },
  },
});

export const generateProductSchema = (
  product: TransformedProduct,
  url: string,
  currency: string = "AED",
): ProductSchema => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  slug: product.slug,
  description: product.description,
  sku: product.sku || "",
  brand: {
    "@type": "Brand",
    name: product.brand,
  },
  image: product.images || [],
  offers: {
    "@type": "Offer",
    url,
    priceCurrency: currency,
    price: product.price,
    availability: product.inStock
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
  },
  color: product.colors?.map((c) => c.name),
  material: product.materials,
  weight: product.weight ? `${product.weight} kg` : undefined,
  dimensions: {
    "@type": "QuantitativeValue",
    height: product.dimensions?.height
      ? `${product.dimensions.height} cm`
      : undefined,
    width: product.dimensions?.width
      ? `${product.dimensions.width} cm`
      : undefined,
    depth: product.dimensions?.length
      ? `${product.dimensions.length} cm`
      : undefined,
  },
  additionalProperty: [
    {
      "@type": "PropertyValue",
      name: "Assembly Required",
      value: product.assemblyRequired || false,
    },
    {
      "@type": "PropertyValue",
      name: "Care Instructions",
      value: product.careInstructions || "",
    },
    {
      "@type": "PropertyValue",
      name: "Warranty",
      value: product.warranty || "",
    },
  ],
});


export const generateBlogPostingSchema = (
  blog: {
    title: string;
    seoDescription: string;
    coverImage: string;
    publishedAt: string;
    updatedAt: string;
    author: { name: string };
    category: string;
    slug: string;
  },
  contentType = "blogs",
): BlogPostingSchema => {
  const siteUrl = WEBSITE_URL || "https://www.spacematch.ae";
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description: blog.seoDescription,
    image: blog.coverImage.startsWith("/") ? `${siteUrl}${blog.coverImage}` : blog.coverImage,
    datePublished: blog.publishedAt,
    dateModified: blog.updatedAt,
    author: {
      "@type": "Organization",
      name: blog.author.name,
    },
    publisher: {
      "@type": "Organization",
      name: "Spacematch",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/images/logo-transparent.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteUrl}/${contentType}/${blog.slug}`,
    },
    articleSection: blog.category,
  };
};

export const generateBlogBreadcrumbSchema = (
  blog: {
    title: string;
    slug: string;
  },
  contentType = "blogs",
): BreadcrumbListSchema => {
  const siteUrl = WEBSITE_URL || "https://www.spacematch.ae";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: siteUrl,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${siteUrl}/${contentType}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: blog.title,
        item: `${siteUrl}/${contentType}/${blog.slug}`,
      },
    ],
  };
};

export const generateBreadcrumbSchema = (product: TransformedProduct): BreadcrumbListSchema => {
  const baseUrl = process.env.NEXT_PUBLIC_WEBSITE_URL;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${baseUrl}`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: product.roomType || "Room",
        item: `${baseUrl}/category/${product.roomType?.split(',')[0]}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: product.subcategory || "SubCategory",
        item: `${baseUrl}/category/${product.roomType?.split(',')[0]}/${kebab(product.subcategory)}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: product.name,
        item: `${baseUrl}/product/${product.slug}`,
      },
    ],
  };
};
