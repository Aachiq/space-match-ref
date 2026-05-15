"use client";

import { trackEvent } from "@/lib/analytics";
import { ReactNode } from "react";

interface SocialShareLinkProps {
  href: string;
  label: string;
  blogId?: string;
  blogTitle?: string;
  children: ReactNode;
}

export default function SocialShareLink({
  href,
  label,
  blogId,
  blogTitle,
  children,
}: SocialShareLinkProps) {
  const handleClick = () => {
    trackEvent("blog_shared", {
      blog_id: blogId || null,
      blog_title: blogTitle || null,
      platform: label.toLowerCase(),
    });
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      onClick={handleClick}
      className="w-10 h-10 flex items-center justify-center border border-[rgba(214,172,96,0.3)] text-[#d6ac60] hover:bg-[#d6ac60] hover:text-[#1a1a4d] hover:border-[#d6ac60] transition-all duration-200"
    >
      {children}
    </a>
  );
}
