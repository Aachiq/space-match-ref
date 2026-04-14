import { client } from "../config";
import type { PostSanity, PostsListSanity, CategorySanity } from "../types";
import {
  POSTS_QUERY,
  POST_BY_SLUG_QUERY,
  POSTS_BY_CATEGORY_QUERY,
  RELATED_POSTS_QUERY,
  ALL_CATEGORIES_QUERY,
  ALL_POST_SLUGS_QUERY,
  LATEST_POSTS_QUERY,
} from "../query/post.query";

const SANITY_FETCH_OPTIONS = {
  next: { revalidate: 60, tags: ["sanity-posts"] },
} as const;

export async function getAllPostsService(): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(POSTS_QUERY, {}, SANITY_FETCH_OPTIONS);
}

export async function getPostBySlugService(slug: string): Promise<PostSanity | null> {
  return client.fetch<PostSanity | null>(POST_BY_SLUG_QUERY, { slug }, SANITY_FETCH_OPTIONS);
}

export async function getPostsByCategoryService(
  categorySlug: string,
): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    POSTS_BY_CATEGORY_QUERY,
    { categorySlug },
    SANITY_FETCH_OPTIONS,
  );
}

export async function getRelatedPostsService(
  slug: string,
  categorySlug: string,
  limit: number,
): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    RELATED_POSTS_QUERY,
    { slug, categorySlug, limit },
    SANITY_FETCH_OPTIONS,
  );
}

export async function getAllCategoriesService(): Promise<CategorySanity[]> {
  return client.fetch<CategorySanity[]>(ALL_CATEGORIES_QUERY, {}, SANITY_FETCH_OPTIONS);
}

export async function getAllPostSlugsService(): Promise<{ slug: string }[]> {
  return client.fetch<{ slug: string }[]>(ALL_POST_SLUGS_QUERY, {}, SANITY_FETCH_OPTIONS);
}

export async function getLatestPostsService(): Promise<PostsListSanity[]> {
  return client.fetch<PostsListSanity[]>(
    LATEST_POSTS_QUERY,
    {},
    SANITY_FETCH_OPTIONS,
  );
}