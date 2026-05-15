import { Suspense } from "react";
import dynamic from "next/dynamic";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import {
  getPostsPaginatedService,
  getLatestPostsService,
  getAllCategoriesService,
} from "@/lib/sanity/service/post.service";
import { getAllContentTypesService } from "@/lib/sanity/service/contentType.service";
import { mapPostsToBlog, mapCategories } from "@/lib/sanity/adapters";
import { isValidContentType } from "@/lib/sanity/content-types";
import BlogHero from "@/components/blog/BlogHero";
import FeaturedSlider from "@/components/blog/FeaturedSlider";
import CategoryTabs from "@/components/blog/CategoryTabs";
import BlogGrid from "@/components/blog/BlogGrid";
import BlogPagination from "@/components/blog/BlogPagination";
import NotFound from "../not-found";

const BlogNewsletter = dynamic(() => import("@/components/blog/BlogNewsletter"), {
  loading: () => null,
});

const BlogShareSection = dynamic(() => import("@/components/blog/BlogShareSection"), {
  loading: () => null,
});

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ contentType: string }>;
}) {
  const { contentType } = await params;
  if (!isValidContentType(contentType)) return {};
  return generatePageMetadata(
    "Luxury Living Blog | Interior Design Insights Dubai | Spacematch",
    "Explore Spacematch's luxury living blog expert guides on interior design, furniture trends, and home styling for UAE villas, penthouses, and apartments.",
    `/${contentType}`,
  );
}

const BLOGS_PER_PAGE = 6;

interface SearchParams {
  category?: string;
  page?: string;
}

export default async function ContentTypeListingPage({
  params,
  searchParams,
}: {
  params: Promise<{ contentType: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { contentType } = await params;

  if (!isValidContentType(contentType)) {
    return NotFound();
  }

  const resolvedParams = await searchParams;
  const categorySlug = resolvedParams.category || "all";
  const page = Math.max(1, Number(resolvedParams.page) || 1);

  const [latestPostsRaw, paginatedResult, categoriesRaw, contentTypes] = await Promise.all([
    getLatestPostsService(contentType),
    getPostsPaginatedService({ contentType, categorySlug, page, limit: BLOGS_PER_PAGE }),
    getAllCategoriesService(),
    getAllContentTypesService(contentType),
  ]);

  const allBlogs = mapPostsToBlog(latestPostsRaw);
  const paginatedBlogs = mapPostsToBlog(paginatedResult.posts);
  const categories = mapCategories(categoriesRaw);

  const { totalPages, currentPage } = paginatedResult;

  return (
    <>
      <SchemaMarkup schema={[generateOrganizationSchema(), generateWebsiteSchema()]} />

      <main>
        <BlogHero contentTypes={contentTypes} />

        <FeaturedSlider blogs={allBlogs} />

        <section id="all-articles" className="py-12 md:py-16 bg-white">
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <Suspense fallback={<div className="h-10" />}>
                <CategoryTabs categories={categories} />
              </Suspense>
              {paginatedResult.total > 0 && (
                <p className="text-[0.72rem] text-gray-400 tracking-wide">
                  {paginatedResult.total} {paginatedResult.total === 1 ? "article" : "articles"}
                </p>
              )}
            </div>

            <BlogGrid blogs={paginatedBlogs} />

            <BlogPagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath={`/${contentType}`}
              category={categorySlug}
            />
          </div>
        </section>

        <BlogNewsletter />
        <BlogShareSection />
      </main>
    </>
  );
}
