import { notFound } from "next/navigation";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import {
  generateBlogPostingSchema,
  generateBlogBreadcrumbSchema,
  generateOrganizationSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import {
  getAllPostSlugsService,
  getPostBySlugService,
  getRelatedPostsService,
} from "@/lib/sanity/service/post.service";
import { mapPostToBlog, mapPostsToBlog } from "@/lib/sanity/adapters";
import { preprocessMdxToHtml } from "@/lib/sanity/mdx-preprocessor";
import ArticleHero from "@/components/blog/ArticleHero";
import ArticleBreadcrumb from "@/components/blog/ArticleBreadcrumb";
import ArticleBody from "@/components/blog/ArticleBody";
import MdxArticleBody from "@/components/blog/MdxArticleBody";
import RelatedBlogs from "@/components/blog/RelatedBlogs";
import BlogShareSection from "@/components/blog/BlogShareSection";
import BlogNewsletter from "@/components/blog/BlogNewsletter";

export const revalidate = 60;

export async function generateStaticParams() {
  const slugs = await getAllPostSlugsService();
  return slugs.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlugService(slug);
  if (!post) return {};

  const blog = mapPostToBlog(post);

  const seoTitle = post.seo?.title || blog.title;
  const seoDescription = post.seo?.description || blog.excerpt;
  const reobotMetaTag = post.seo?.RebotMetaTag || "index, follow";
  const keywords = post.seo?.keywords;

  return generatePageMetadata(
    seoTitle,
    seoDescription,
    `/blogs/${blog.slug}`,
    reobotMetaTag,
    blog.seoOpImage,
    keywords
  );
}


export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlugService(slug);

  if (!post) notFound();

  const blog = mapPostToBlog(post);

  const relatedPostsRaw = await getRelatedPostsService(
    post.slug,
    post.category?.slug ?? "",
    3,
  );
  const relatedBlogs = mapPostsToBlog(relatedPostsRaw);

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
