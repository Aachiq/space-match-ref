"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Share2, Clock } from "lucide-react";
import { Blog } from "@/data/blogs";
import ShareModal from "./ShareModal";
import { trackEvent } from "@/lib/analytics";

interface BlogCardProps {
  blog: Blog;
  featured?: boolean;
  sourceBlogId?: string;
  position?: number;
}

export default function BlogCard({ blog, featured = false, sourceBlogId, position }: BlogCardProps) {
  const trackRelatedClick = () => {
    if (sourceBlogId) {
      trackEvent('related_blog_clicked', {
        source_blog_id: sourceBlogId,
        related_blog_id: blog.slug,
        related_blog_title: blog.title,
        position: position ?? null,
      });
    }
  };
  const [shareOpen, setShareOpen] = useState(false);

  const formattedDate = new Date(blog.publishedAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const contentType = blog.contentType || "blogs";
  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${contentType}/${blog.slug}`
    : `/${contentType}/${blog.slug}`;

  return (
    <>
      <article className="group bg-white flex flex-col h-full border border-[rgba(214,172,96,0.15)] hover:border-[#d6ac60] hover:shadow-md transition-all duration-300">
        <Link href={`/${contentType}/${blog.slug}`} onClick={trackRelatedClick} className="block overflow-hidden relative">
          <div className={`relative overflow-hidden ${featured ? "h-[200px]" : "h-[220px]"}`}>
            <Image
              src={blog.coverImage}
              alt={blog.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-300" />
          </div>
          {featured && (
            <span className="absolute top-3 left-3 text-[0.6rem] font-semibold tracking-[0.18em] uppercase bg-white/90 text-[#d6ac60] px-2.5 py-1 backdrop-blur-sm">
              {blog.category}
            </span>
          )}
        </Link>

        <div className="flex flex-col flex-1 p-5">
          {!featured && (
            <div className="flex items-center justify-between mb-2">
              <span className="text-[0.62rem] font-semibold tracking-[0.18em] uppercase text-[#d6ac60]">
                {blog.category}
              </span>
              <div className="flex items-center gap-1.5">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="text-[0.68rem] text-gray-400 tracking-wide">{blog.readTime}</span>
              </div>
            </div>
          )}

          <Link href={`/${contentType}/${blog.slug}`} onClick={trackRelatedClick} className="block flex-1">
            <h3 className="font-playfair text-[1.05rem] font-semibold text-[#1a1a4d] leading-snug mb-2 group-hover:text-[#d6ac60] transition-colors duration-200 line-clamp-2">
              {blog.title}
            </h3>
            <p className="text-[0.82rem] text-gray-500 font-light leading-relaxed line-clamp-2 mb-4">
              {blog.excerpt}
            </p>
          </Link>

          {featured ? (
            <div className="flex items-center justify-between pt-3 border-t border-[rgba(214,172,96,0.12)]">
              <span className="text-[0.72rem] text-gray-400 tracking-wide uppercase">
                {formattedDate}
              </span>
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-gray-400" />
                <span className="text-[0.7rem] text-gray-400 tracking-wide">{blog.readTime}</span>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-3 border-t border-[rgba(214,172,96,0.12)]">
              <div className="flex flex-col gap-0.5">
                <span className="text-[0.72rem] font-semibold text-gray-500 tracking-wide">
                  {blog.author.name}
                </span>
                <span className="text-[0.68rem] text-gray-300 tracking-[0.06em]">
                  Updated {new Date(blog.updatedAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </span>
              </div>
              <button
                aria-label="Share article"
                onClick={() => setShareOpen(true)}
                className="text-gray-300 hover:text-[#d6ac60] transition-colors duration-200"
              >
                <Share2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </article>

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareUrl}
        title={blog.title}
        blogId={blog.slug}
      />
    </>
  );
}
