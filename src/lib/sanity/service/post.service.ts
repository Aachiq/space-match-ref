import { client } from "../config";
import type { PostSanity, PostsListSanity, CategorySanity } from "../types";
import {
  POSTS_QUERY,
  POSTS_PAGINATED_QUERY,
  POSTS_BY_CATEGORY_PAGINATED_QUERY,
  POSTS_COUNT_QUERY,
  POSTS_BY_CATEGORY_COUNT_QUERY,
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

export interface PaginatedPostsResult {
  posts: PostsListSanity[];
  total: number;
  totalPages: number;
  currentPage: number;
}

export async function getPostsPaginatedService({
  contentType,
  categorySlug,
  page,
  limit,
}: {
  contentType: string;
  categorySlug: string;
  page: number;
  limit: number;
}): Promise<PaginatedPostsResult> {
  const isAll = !categorySlug || categorySlug === "all";

  const [posts, total] = await Promise.all([
    isAll
      ? client.fetch<PostsListSanity[]>(
          POSTS_PAGINATED_QUERY,
          { contentType, offset: (page - 1) * limit, end: page * limit },
          SANITY_FETCH_OPTIONS,
        )
      : client.fetch<PostsListSanity[]>(
          POSTS_BY_CATEGORY_PAGINATED_QUERY,
          { contentType, categorySlug, offset: (page - 1) * limit, end: page * limit },
          SANITY_FETCH_OPTIONS,
        ),
    isAll
      ? client.fetch<number>(POSTS_COUNT_QUERY, { contentType }, SANITY_FETCH_OPTIONS)
      : client.fetch<number>(
          POSTS_BY_CATEGORY_COUNT_QUERY,
          { contentType, categorySlug },
          SANITY_FETCH_OPTIONS,
        ),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const currentPage = Math.min(page, totalPages);

  if (currentPage !== page) {
    const safeOffset = (currentPage - 1) * limit;
    const safePosts = isAll
      ? await client.fetch<PostsListSanity[]>(
          POSTS_PAGINATED_QUERY,
          { contentType, offset: safeOffset, end: safeOffset + limit },
          SANITY_FETCH_OPTIONS,
        )
      : await client.fetch<PostsListSanity[]>(
          POSTS_BY_CATEGORY_PAGINATED_QUERY,
          { contentType, categorySlug, offset: safeOffset, end: safeOffset + limit },
          SANITY_FETCH_OPTIONS,
        );
    return { posts: safePosts, total, totalPages, currentPage };
  }

  return { posts, total, totalPages, currentPage };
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
