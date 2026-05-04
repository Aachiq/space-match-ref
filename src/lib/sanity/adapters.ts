import type { PostSanity, CategorySanity } from "./types";
import type { Blog } from "@/data/blogs";

export function mapPostToBlog(post: PostSanity): Blog {
  return {
    slug: post.slug,
    contentType: post.contentType ?? "blogs",
    title: post.title,
    coloredTitle: post.coloredTitle,
    heroTitle: post.title,
    excerpt: post.excerpt,
    seoTitle: post.seo?.title ?? post.title,
    seoDescription: post.seo?.description ?? post.excerpt,
    seoOpImage: post.seo?.openGraphImage?.url ?? post.image?.url ,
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
    leadText: post.leadText,
    content: [],
    relatedSlugs: [],
  };
}

export function mapPostsToBlog(posts: PostSanity[]): Blog[] {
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
