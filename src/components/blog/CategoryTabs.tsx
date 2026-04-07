"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { BLOG_CATEGORIES, BlogCategory } from "@/data/blogs";

export default function CategoryTabs() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCategory = (searchParams.get("category") as BlogCategory) || "All";

  const handleSelect = (cat: BlogCategory) => {
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") {
      params.delete("category");
    } else {
      params.set("category", cat);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {BLOG_CATEGORIES.map((cat) => {
        const isActive = cat === activeCategory;
        return (
          <button
            key={cat}
            onClick={() => handleSelect(cat)}
            className={`text-[0.72rem] font-semibold tracking-[0.1em] uppercase px-4 py-2 border transition-all duration-200 ${
              isActive
                ? "border-[#d6ac60] text-[#d6ac60] bg-[rgba(214,172,96,0.06)]"
                : "border-gray-200 text-gray-500 hover:border-[#d6ac60] hover:text-[#d6ac60] bg-white"
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
