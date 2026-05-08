import { client } from "../config";
import type { PostSanity, PostsListSanity, CategorySanity } from "../types";
import {
  POSTS_QUERY,
  POST_BY_SLUG_QUERY,
  POSTS_BY_CATEGORY_QUERY,
  RELATED_POSTS_QUERY,
  ALL_CATEGORIES_QUERY,
  ALL_POST_SLUGS_QUERY,
  POSTS_SLUGS_BY_CONTENT_TYPE_QUERY,
  ALL_POSTS_FOR_SITEMAP_QUERY,
  LATEST_POSTS_QUERY,
} from "../query/post.query";

export const SANITY_FETCH_OPTIONS = {
  next: { revalidate: 60, tags: ["sanity-posts"] },
} as const;

export async function getAllPostsService(contentType: string): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(POSTS_QUERY, { contentType }, SANITY_FETCH_OPTIONS);
}

export async function getPostBySlugService(slug: string, contentType: string): Promise<PostSanity | null> {
  return client.fetch<PostSanity | null>(POST_BY_SLUG_QUERY, { slug, contentType }, SANITY_FETCH_OPTIONS);
}

export async function getPostsByCategoryService(
  categorySlug: string,
  contentType: string,
): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    POSTS_BY_CATEGORY_QUERY,
    { categorySlug, contentType },
    SANITY_FETCH_OPTIONS,
  );
}

export async function getRelatedPostsService(
  slug: string,
  categorySlug: string,
  limit: number,
  contentType: string,
): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    RELATED_POSTS_QUERY,
    { slug, categorySlug, limit, contentType },
    SANITY_FETCH_OPTIONS,
  );
}

export async function getAllCategoriesService(): Promise<CategorySanity[]> {
  return client.fetch<CategorySanity[]>(ALL_CATEGORIES_QUERY, {}, SANITY_FETCH_OPTIONS);
}

export async function getAllPostSlugsService(): Promise<{ slug: string }[]> {
  return client.fetch<{ slug: string }[]>(ALL_POST_SLUGS_QUERY, {}, SANITY_FETCH_OPTIONS);
}

export async function getPostSlugsByContentTypeService(contentType: string): Promise<{ slug: string }[]> {
  return client.fetch<{ slug: string }[]>(
    POSTS_SLUGS_BY_CONTENT_TYPE_QUERY,
    { contentType },
    SANITY_FETCH_OPTIONS,
  );
}

export async function getAllPostsForSitemapService(): Promise<{ slug: string; updatedAt: string; contentType: string }[]> {
  return client.fetch<{ slug: string; updatedAt: string; contentType: string }[]>(
    ALL_POSTS_FOR_SITEMAP_QUERY,
    {},
    SANITY_FETCH_OPTIONS,
  );
}

export async function getLatestPostsService(contentType: string): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    LATEST_POSTS_QUERY,
    { contentType },
    SANITY_FETCH_OPTIONS,
  );
}
