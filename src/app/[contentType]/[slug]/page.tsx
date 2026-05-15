import { notFound } from "next/navigation";
import dynamic from "next/dynamic";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import {
  generateBlogPostingSchema,
  generateBlogBreadcrumbSchema,
  generateOrganizationSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import {
  getPostBySlugService,
  getRelatedPostsService,
  getPostSlugsByContentTypeService,
} from "@/lib/sanity/service/post.service";
import { mapPostToBlog, mapPostsToBlog } from "@/lib/sanity/adapters";
import { preprocessMdxToHtml } from "@/lib/sanity/mdx-preprocessor";
import ArticleHero from "@/components/blog/ArticleHero";
import ArticleBreadcrumb from "@/components/blog/ArticleBreadcrumb";
import ArticleBody from "@/components/blog/ArticleBody";
import MdxArticleBody from "@/components/blog/MdxArticleBody";
import RelatedBlogs from "@/components/blog/RelatedBlogs";
import { CONTENT_TYPES, isValidContentType } from "@/lib/sanity/content-types";

const BlogNewsletter = dynamic(() => import("@/components/blog/BlogNewsletter"), {
  loading: () => null,
});

const BlogShareSection = dynamic(() => import("@/components/blog/BlogShareSection"), {
  loading: () => null,
});

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const results = await Promise.all(
    CONTENT_TYPES.map(async (contentType) => {
      const slugs = await getPostSlugsByContentTypeService(contentType);
      return slugs.map((s) => ({
        contentType,
        slug: s.slug,
      }));
    }),
  );
  return results.flat();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ contentType: string; slug: string }>;
}) {
  const { contentType, slug } = await params;
  if (!isValidContentType(contentType)) return {};
  const post = await getPostBySlugService(slug, contentType);
  if (!post) return {};

  const blog = mapPostToBlog(post);

  const seoTitle = post.seo?.title || blog.title;
  const seoDescription = post.seo?.description || blog.excerpt;
  const reobotMetaTag = post.seo?.RebotMetaTag || "index, follow";
  const keywords = post.seo?.keywords;

  return generatePageMetadata(
    seoTitle,
    seoDescription,
    `/${contentType}/${blog.slug}`,
    reobotMetaTag,
    blog.seoOpImage,
    keywords,
  );
}

export default async function ContentTypeDetailPage({
  params,
}: {
  params: Promise<{ contentType: string; slug: string }>;
}) {
  const { contentType, slug } = await params;

  // re-check not found content type in post details page
  if (!isValidContentType(contentType)) notFound();

  // fetch post by slug service
  const post = await getPostBySlugService(slug, contentType);

  if (!post) notFound();

  // map sanity data to fit data-UI
  const blog = mapPostToBlog(post);

  const relatedPostsRaw = await getRelatedPostsService(
    post.slug,
    post.category?.slug ?? "",
    3,
    contentType,
  );
  const relatedBlogs = mapPostsToBlog(relatedPostsRaw);

  return (
    <>
      <SchemaMarkup
        schema={[
          generateOrganizationSchema(),
          generateBlogPostingSchema(blog, contentType),
          generateBlogBreadcrumbSchema(blog, contentType),
        ]}
      />

      <main className="bg-white">
        <ArticleHero blog={blog} />
        <ArticleBreadcrumb blog={blog} />
        {post.markdown ? (
          <MdxArticleBody html={preprocessMdxToHtml(post.markdown)} />
        ) : (
          <ArticleBody content={blog.content} />
        )}
        {relatedBlogs.length > 0 && <RelatedBlogs blogs={relatedBlogs} sourceBlogId={blog.slug} />}
        <BlogShareSection blogId={blog.slug} blogTitle={blog.title} />
        <BlogNewsletter />
      </main>
    </>
  );
}
