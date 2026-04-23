"use client";
import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  category?: string;
}

export default function BlogPagination({
  currentPage,
  totalPages,
  basePath,
  category,
}: BlogPaginationProps) {
  if (totalPages <= 1) return null;

  const buildHref = (page: number) => {
    const params = new URLSearchParams();
    if (category && category !== "all" && category !== "All") params.set("category", category);
    if (page > 1) params.set("page", String(page));
    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
        const isActive = page === currentPage;
        return (
          <Link
            key={page}
            scroll={false}
            href={buildHref(page)}
            onClick={() => {
              if (page !== currentPage) {
                trackEvent('blog_pagination_clicked', {
                  direction: page > currentPage ? 'next' : 'previous',
                  page_number: page,
                });
              }
            }}
            className={`w-9 h-9 flex items-center justify-center text-[0.78rem] font-semibold tracking-wider border transition-all duration-200 ${isActive
                ? "border-[#d6ac60] bg-[#d6ac60] text-[#1a1a4d]"
                : "border-gray-200 text-gray-500 hover:border-[#d6ac60] hover:text-[#d6ac60]"
              }`}
          >
            {page}
          </Link>
        );
      })}
    </div>
  );
}
