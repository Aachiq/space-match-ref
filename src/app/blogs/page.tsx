import { Suspense } from "react";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import { getAllBlogs, getBlogsByCategory } from "@/data/blogs";
import BlogHero from "@/components/blog/BlogHero";
import FeaturedSlider from "@/components/blog/FeaturedSlider";
import CategoryTabs from "@/components/blog/CategoryTabs";
import BlogGrid from "@/components/blog/BlogGrid";
import BlogPagination from "@/components/blog/BlogPagination";
import BlogNewsletter from "@/components/blog/BlogNewsletter";
import BlogShareSection from "@/components/blog/BlogShareSection";

export async function generateMetadata() {
  return generatePageMetadata(
    "Luxury Living Blog | Interior Design Insights Dubai | Spacematch",
    "Explore Spacematch's luxury living blog — expert guides on interior design, furniture trends, and home styling for UAE villas, penthouses, and apartments.",
    "/blogs",
  );
}

const BLOGS_PER_PAGE = 2;

interface SearchParams {
  category?: string;
  page?: string;
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const resolvedParams = await searchParams;
  const category = resolvedParams.category || "All";
  const page = Math.max(1, Number(resolvedParams.page) || 1);

  const allBlogs = getAllBlogs();
  const filteredBlogs = getBlogsByCategory(category);
  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / BLOGS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginatedBlogs = filteredBlogs.slice(
    (safePage - 1) * BLOGS_PER_PAGE,
    safePage * BLOGS_PER_PAGE,
  );

  return (
    <>
      <SchemaMarkup schema={[generateOrganizationSchema(), generateWebsiteSchema()]} />

      <main>
        <BlogHero />

        <FeaturedSlider blogs={allBlogs} />

        <section id="all-articles" className="py-12 md:py-16 bg-white">
          <div className="max-w-6xl mx-auto px-6 md:px-10">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <Suspense fallback={<div className="h-10" />}>
                <CategoryTabs />
              </Suspense>
              {filteredBlogs.length > 0 && (
                <p className="text-[0.72rem] text-gray-400 tracking-wide">
                  {filteredBlogs.length} {filteredBlogs.length === 1 ? "article" : "articles"}
                </p>
              )}
            </div>

            <BlogGrid blogs={paginatedBlogs} />

            <BlogPagination
              currentPage={safePage}
              totalPages={totalPages}
              basePath="/blogs"
              category={category}
            />
          </div>
        </section>

        <BlogNewsletter />
        <BlogShareSection />
      </main>
    </>
  );
}
