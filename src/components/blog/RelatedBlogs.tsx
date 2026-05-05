import { Blog } from "@/data/blogs";
import BlogCard from "./BlogCard";
import Link from "next/link";

interface RelatedBlogsProps {
  blogs: Blog[];
  sourceBlogId?: string;
}

export default function RelatedBlogs({ blogs, sourceBlogId }: RelatedBlogsProps) {
  if (blogs.length === 0) return null;

  const contentType = blogs[0]?.contentType || "blogs";

  return (
    <section className="bg-[#F8F5F2] py-14 md:py-18 border-t border-[rgba(214,172,96,0.15)]">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-[0.62rem] font-semibold tracking-[0.22em] uppercase text-[#d6ac60] mb-2">
              Keep Reading
            </p>
            <h2 className="font-playfair text-[#1a1a4d] text-2xl md:text-3xl font-bold tracking-tight">
              You May Also Like
            </h2>
          </div>
          <Link
            href={`/${contentType}`}
            className="hidden md:block text-[0.7rem] font-semibold tracking-[0.16em] uppercase text-[#d6ac60] border border-[rgba(214,172,96,0.4)] px-5 py-2.5 hover:bg-[#d6ac60] hover:text-[#1a1a4d] transition-all duration-200"
          >
            View All
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((blog, index) => (
            <BlogCard
              key={blog.slug}
              blog={blog}
              sourceBlogId={sourceBlogId}
              position={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
