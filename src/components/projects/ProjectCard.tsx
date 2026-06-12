"use client";

import Link from "next/link";
import Image from "next/image";
import { User, Star, ChevronRight } from "lucide-react";
import type { ProjectSummary } from "@/types/spacematch";
import ProjectWishlistButton from "./ProjectWishlistButton";

interface ProjectCardProps {
  project?: ProjectSummary;
  categorySlug: string;
  loading?: boolean;
  priority?: boolean;
}

function formatBudget(min?: number, max?: number): string {
  if (!min && !max) return "";
  const fmt = (n: number) => n.toLocaleString("en-US");
  if (min && max) return `AED ${fmt(min)} – ${fmt(max)}`;
  if (min) return `From AED ${fmt(min)}`;
  if (max) return `Up to AED ${fmt(max)}`;
  return "";
}

function StarRow({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={11}
          fill={i < Math.round(rating) ? "#c9a96e" : "none"}
          stroke={i < Math.round(rating) ? "#c9a96e" : "#ccc"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div
      className="rounded-xl overflow-hidden bg-white animate-pulse"
      style={{ border: "1px solid #ede9e3", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}
    >
      <div style={{ aspectRatio: "4/3", backgroundColor: "#e5e7eb" }} />
      <div className="pt-4 px-4 pb-5 space-y-2.5">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
        <div className="h-3 bg-gray-200 rounded w-2/3" />
        <div className="flex gap-1.5 mt-1">
          <div className="h-5 w-14 bg-gray-200 rounded-full" />
          <div className="h-5 w-18 bg-gray-200 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export default function ProjectCard({
  project,
  categorySlug,
  loading,
  priority,
}: ProjectCardProps) {
  if (loading || !project) return <ProjectCardSkeleton />;

  const budget = formatBudget(project.budgetMin, project.budgetMax);
  const href = `/projects/${categorySlug}/${project.slug || project.id}`;

  return (
    <Link
      href={href}
      className="group block rounded-xl overflow-hidden bg-white flex flex-col transition-all duration-300 hover:-translate-y-1"
      style={{
        border: "1px solid #ede9e3",
        boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        textDecoration: "none",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.boxShadow =
          "0 12px 32px rgba(0,0,0,0.12)";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLAnchorElement).style.boxShadow =
          "0 2px 8px rgba(0,0,0,0.05)";
      }}
    >
      {/* Image */}
      <div className="relative overflow-hidden" style={{ aspectRatio: "4/3" }}>
        {project.coverImage ? (
          <>
            <Image
              src={project.coverImage}
              alt={project.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority={priority}
              loading={priority ? "eager" : "lazy"}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-all duration-300 flex items-center justify-center">
              <span
                className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0 px-5 py-2 rounded-full text-white text-xs font-semibold tracking-wide"
                style={{ border: "1.5px solid rgba(255,255,255,0.7)", backdropFilter: "blur(4px)" }}
              >
                View Project
              </span>
            </div>
          </>
        ) : (
          <div className="w-full h-full" style={{ backgroundColor: "#e5e7eb" }} />
        )}
        {/* Wishlist heart */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <ProjectWishlistButton project={project} />
        </div>
      </div>

      {/* Content */}
      <div className="pt-4 px-4 pb-5 flex flex-col flex-1">
        <h3
          className="font-bold mb-1 line-clamp-2 leading-snug"
          style={{ fontFamily: "var(--font-playfair), serif", color: "#111", fontSize: "1rem" }}
        >
          {project.title}
        </h3>

        {project.subtitle && (
          <p className="text-gray-400 mb-2 line-clamp-1" style={{ fontSize: "0.8rem" }}>
            {project.subtitle}
          </p>
        )}

        {/* Supplier */}
        <div
          className="flex items-center gap-1 mb-1.5"
          style={{ fontSize: "0.78rem", color: "#555" }}
        >
          <User size={11} style={{ flexShrink: 0, color: "#c9a96e" }} />
          <span className="truncate font-medium">{project.supplier?.name || "N/A"}</span>
        </div>

        {/* Stars + review count — only shown when there are real reviews */}
        {project.reviewCount !== undefined && project.reviewCount > 0 && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <StarRow rating={project.rating ?? 0} />
            <span className="text-gray-400" style={{ fontSize: "0.75rem" }}>
              · {project.reviewCount} review{project.reviewCount !== 1 ? "s" : ""}
            </span>
          </div>
        )}

        {/* Budget */}
        {budget && (
          <p
            className="mb-2.5 font-medium"
            style={{ fontSize: "0.8rem", color: "#444" }}
          >
            {budget}
          </p>
        )}

        {/* Style tags */}
        {project.styleTags && project.styleTags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4">
            {project.styleTags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="px-2 py-0.5 rounded-full font-medium"
                style={{
                  fontSize: "0.7rem",
                  backgroundColor: "rgba(201,169,110,0.12)",
                  color: "#9a7b3f",
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* View Project */}
        <span
          className="mt-auto flex items-center gap-0.5 font-medium transition-colors duration-200"
          style={{ color: "#c9a96e", fontSize: "0.8rem" }}
        >
          <span className="group-hover:underline group-hover:text-[#9a7b3f] transition-colors duration-200">
            View Project
          </span>
          <ChevronRight
            size={14}
            className="group-hover:text-[#9a7b3f] transition-colors duration-200 -ml-0.5"
          />
        </span>
      </div>
    </Link>
  );
}
