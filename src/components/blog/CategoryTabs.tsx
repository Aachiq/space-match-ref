"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

interface CategoryTab {
  name: string;
  slug: string;
}

interface CategoryTabsProps {
  categories: CategoryTab[];
}

export default function CategoryTabs({ categories }: CategoryTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeSlug = searchParams.get("category") || "all";

  const tabs = categories.length > 0 ? categories : [{ name: "All", slug: "all" }];

  const handleSelect = (tab: CategoryTab) => {
    if (tab.slug !== activeSlug) {
      trackEvent('blog_category_switched', {
        category: tab.slug,
        previous_category: activeSlug,
      });
    }
    const params = new URLSearchParams(searchParams.toString());
    if (tab.slug === "all") {
      params.delete("category");
    } else {
      params.set("category", tab.slug);
    }
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {tabs.map((tab) => {
        const isActive = tab.slug === activeSlug;
        return (
          <button
            key={tab.slug}
            onClick={() => handleSelect(tab)}
            className={`text-[0.72rem] font-semibold tracking-[0.1em] uppercase px-4 py-2 border transition-all duration-200 ${
              isActive
                ? "border-[#d6ac60] text-[#d6ac60] bg-[rgba(214,172,96,0.06)]"
                : "border-gray-200 text-gray-500 hover:border-[#d6ac60] hover:text-[#d6ac60] bg-white"
            }`}
          >
            {tab.name}
          </button>
        );
      })}
    </div>
  );
}
