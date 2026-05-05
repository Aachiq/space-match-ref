import Link from "next/link";
import { Blog } from "@/data/blogs";

interface ArticleBreadcrumbProps {
  blog: Blog;
}

export default function ArticleBreadcrumb({ blog }: ArticleBreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-[1100px] mx-auto px-6 pt-6 pb-0"
    >
      <ol className="flex items-center gap-1.5 text-[0.72rem] text-gray-400 tracking-wide flex-wrap">
        <li>
          <Link href="/" className="hover:text-[#d6ac60] transition-colors duration-200">
            Home
          </Link>
        </li>
        <li aria-hidden="true" className="text-gray-300">›</li>
        <li>
          <Link href={`/${blog.contentType || "blogs"}`} className="hover:text-[#d6ac60] transition-colors duration-200">
            Blog
          </Link>
        </li>
        <li aria-hidden="true" className="text-gray-300">›</li>
        <li className="text-gray-500 line-clamp-1 max-w-[250px]">{blog.title}</li>
      </ol>
    </nav>
  );
}
