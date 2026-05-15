"use client";

import { useState, useEffect, useRef } from "react";
import { Share2 } from "lucide-react";
import ShareModal from "./ShareModal";
import { trackEvent } from "@/lib/analytics";

interface BlogCardClientProps {
  slug: string;
  contentType: string;
  title: string;
  sourceBlogId?: string;
  position?: number;
}

export default function BlogCardClient({
  slug,
  contentType,
  title,
  sourceBlogId,
  position,
}: BlogCardClientProps) {
  const [shareOpen, setShareOpen] = useState(false);
  const shareUrl = `/${contentType}/${slug}`;
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!sourceBlogId || !btnRef.current) return;
    const article = btnRef.current.closest("article");
    if (!article) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("a[href]")) return;
      if (target.closest("button[aria-label='Share article']")) return;
      trackEvent("related_blog_clicked", {
        source_blog_id: sourceBlogId,
        related_blog_id: slug,
        related_blog_title: title,
        position: position ?? null,
      });
    };

    article.addEventListener("click", handleClick);
    return () => article.removeEventListener("click", handleClick);
  }, [sourceBlogId, slug, title, position]);

  return (
    <>
      <button
        ref={btnRef}
        aria-label="Share article"
        onClick={() => setShareOpen(true)}
        className="text-gray-300 hover:text-[#d6ac60] transition-colors duration-200"
      >
        <Share2 className="w-3.5 h-3.5" />
      </button>

      <ShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        url={shareUrl}
        title={title}
        blogId={slug}
      />
    </>
  );
}
