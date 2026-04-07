import { notFound } from "next/navigation";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import {
  generateBlogPostingSchema,
  generateBlogBreadcrumbSchema,
  generateOrganizationSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import { getAllBlogs, getBlogBySlug, getRelatedBlogs } from "@/data/blogs";
import ArticleHero from "@/components/blog/ArticleHero";
import ArticleBreadcrumb from "@/components/blog/ArticleBreadcrumb";
import ArticleBody from "@/components/blog/ArticleBody";
import RelatedBlogs from "@/components/blog/RelatedBlogs";
import BlogShareSection from "@/components/blog/BlogShareSection";
import BlogNewsletter from "@/components/blog/BlogNewsletter";

export const revalidate = 86400;

export async function generateStaticParams() {
  return getAllBlogs().map((blog) => ({ slug: blog.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);
  if (!blog) return {};

  return generatePageMetadata(
    blog.title,
    blog.seoDescription,
    `/blogs/${blog.slug}`,
    "index, follow",
    blog.coverImage,
  );
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const blog = getBlogBySlug(slug);

  if (!blog) notFound();

  const relatedBlogs = getRelatedBlogs(blog.slug, 3);

  return (
    <>
      <SchemaMarkup
        schema={[
          generateOrganizationSchema(),
          generateBlogPostingSchema(blog),
          generateBlogBreadcrumbSchema(blog),
        ]}
      />

      <main className="bg-white">
        <ArticleHero blog={blog} />
        <ArticleBreadcrumb blog={blog} />
        <ArticleBody content={blog.content} />
        {relatedBlogs.length > 0 && <RelatedBlogs blogs={relatedBlogs} />}
        <BlogShareSection />
        <BlogNewsletter />
      </main>
    </>
  );
}
