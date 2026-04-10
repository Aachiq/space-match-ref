"use client";

import { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSanitize, { defaultSchema } from "rehype-sanitize";
import type { Components } from "react-markdown";
import type { Schema } from "rehype-sanitize";

const sanitizeSchema: Schema = {
  ...defaultSchema,
  tagNames: [
    ...(defaultSchema.tagNames || []),
    "details",
    "summary",
    "figure",
    "figcaption",
    "section",
    "header",
    "footer",
    "nav",
    "aside",
    "mark",
    "time",
    "sup",
    "sub",
  ],
  attributes: {
    ...defaultSchema.attributes,
    "*": [...(defaultSchema.attributes?.["*"] || []), "style", "className", "id"],
    img: [...(defaultSchema.attributes?.img || []), "src", "alt", "width", "height", "loading"],
    a: [...(defaultSchema.attributes?.a || []), "href", "target", "rel"],
    details: ["open"],
    time: ["dateTime"],
  },
};

const markdownComponents: Components = {
  h1: ({ children }) => (
    <h2 className="font-playfair text-[#1a1a4d] text-2xl md:text-[1.8rem] font-bold leading-snug tracking-tight mt-14 mb-5">
      {children}
    </h2>
  ),
  h2: ({ children, ...props }) => (
    <h2 
      style={props.style} 
      className="font-playfair text-2xl md:text-[1.8rem] font-bold leading-snug tracking-tight mt-14 mb-5"
    >
      {children}
    </h2>
  ),
  // h2: ({ children }) => (
  //   <h2 className="font-playfair text-2xl md:text-[1.8rem] font-bold leading-snug tracking-tight mt-14 mb-5">
  //     {children}
  //   </h2>
  // ),
  h3: ({ children }) => (
    <h3 className="font-playfair text-[#1a1a4d] text-xl font-semibold leading-snug tracking-tight mt-8 mb-4">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="font-playfair text-[#1a1a4d] text-lg font-semibold leading-snug tracking-tight mt-6 mb-3">
      {children}
    </h4>
  ),
  p: ({ children, node }) => {
    const hasBlockChild = node?.children?.some(
      (child) =>
        child.type === "element" &&
        ["img", "figure", "div", "iframe", "details"].includes(child.tagName),
    );
    if (hasBlockChild) {
      return (
        <div className="text-[0.97rem] text-gray-700 font-light leading-[1.85] mb-5">
          {children}
        </div>
      );
    }
    return (
      <p className="text-[0.97rem] font-light leading-[1.85] mb-5">
        {children}
      </p>
    );
  },
  strong: ({ children }) => (
    <strong className="font-semibold text-[#1a1a4d]">{children}</strong>
  ),
  em: ({ children }) => <em>{children}</em>,
  ul: ({ children }) => (
    <ul className="ml-6 mb-5 space-y-1 list-none">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal ml-6 mb-5 space-y-1">{children}</ol>
  ),
  li: ({ children }) => (
    <li className="text-[0.97rem] font-light leading-[1.85] text-inherit  ">
      {children}
    </li>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-[3px] border-l-[#d6ac60] bg-[#F8F5F2] px-6 py-5 my-8 [&>p]:mb-0 [&>p]:text-[0.95rem] [&>p]:text-gray-600 [&>p]:italic [&>p]:leading-relaxed">
      {children}
    </blockquote>
  ),
  hr: () => (
    <hr className="my-10 border-t border-[rgba(214,172,96,0.2)]" />
  ),
  code: ({ className, children }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code className="bg-[#F8F5F2] text-[#1a1a4d] text-[0.88rem] px-1.5 py-0.5 rounded font-mono">
          {children}
        </code>
      );
    }
    return <code className={className ?? ""}>{children}</code>;
  },
  pre: ({ children }) => (
    <pre className="bg-[#1a1a4d] text-white/90 text-[0.85rem] p-5 rounded-sm overflow-x-auto font-mono leading-relaxed my-6">
      {children}
    </pre>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto my-8">
      <table className="w-full border-collapse text-[0.92rem]">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[#1a1a4d] text-white">{children}</thead>
  ),
  th: ({ children }) => (
    <th className="px-4 py-3 text-left font-semibold text-[0.82rem] tracking-wide uppercase">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-4 py-3 border-b border-[rgba(214,172,96,0.12)] text-gray-700 font-light">
      {children}
    </td>
  ),
};

interface MdxArticleBodyProps {
  html: string;
}

export default function MdxArticleBody({ html }: MdxArticleBodyProps) {
  const processed = useMemo(() => html, [html]);

  if (!processed || !processed.trim()) {
    return null;
  }

  return (
    <article className="max-w-[1100px] mx-auto px-6 pt-3 pb-10 md:pb-14 font-montserrat text-[#2a2a2a]">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema]]}
        components={markdownComponents}
      >
        {processed}
      </ReactMarkdown>
    </article>
  );
}
