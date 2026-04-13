"use client"

import Link from "next/link";
import { trackEvent } from "@/lib/analytics";

export default function HeroShopNowLink() {
  return (
    <Link
      href="/category/all"
      onClick={() => trackEvent('hero_shop_now_clicked')}
      className="border border-[#d6ac60] text-white px-2 py-2 sm:px-10 sm:py-4 text-xs sm:text-sm font-medium uppercase tracking-[0.2em] bg-[#d6ac60] hover:text-gray-900 transition-all duration-300"
    >
      Shop Now
    </Link>
  );
}
