import type { PostSanity, PostCardSanity, CategorySanity } from "./types";
import type { Blog } from "@/data/blogs";

function formatDate(dateStr: string, options: Intl.DateTimeFormatOptions): string {
  if (!dateStr) return "";
  try {
    return new Date(dateStr).toLocaleDateString("en-US", options);
  } catch {
    return "";
  }
}

export function mapPostToBlog(post: PostSanity | PostCardSanity): Blog {
  return {
    slug: post.slug,
    contentType: post.contentType ?? "blogs",
    title: post.title,
    coloredTitle: post.coloredTitle,
    heroTitle: post.title,
    excerpt: post.excerpt,
    seoTitle: ("seo" in post ? post.seo?.title : undefined) ?? post.title,
    seoDescription: ("seo" in post ? post.seo?.description : undefined) ?? post.excerpt,
    seoOpImage: ("seo" in post ? post.seo?.openGraphImage?.url : undefined) ?? post.image?.url,
    category: post.category?.name ?? "",
    coverImage: post.image?.url ?? "",
    heroImage: post.image?.url,
    author: {
      name: post.author?.name ?? "Spacematch",
      role: post.author?.role,
    },
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt ?? post.publishedAt,
    readTime: post.readTime,
    eyebrow: post.eyebrow,
    content: [],
    relatedSlugs: [],
    formattedDate: formatDate(post.publishedAt, { month: "short", day: "numeric", year: "numeric" }),
    formattedUpdatedAt: formatDate(post.updatedAt ?? post.publishedAt, { month: "short", year: "numeric" }),
  };
}

export function mapPostsToBlog(posts: (PostSanity | PostCardSanity)[]): Blog[] {
  return (posts ?? []).map(mapPostToBlog);
}

export interface DisplayCategory {
  name: string;
  slug: string;
}

export function mapCategories(categories: CategorySanity[]): DisplayCategory[] {
  return [
    { name: "All", slug: "all" },
    ...(categories ?? []).filter((c) => c.name && c.slug),
  ];
}
