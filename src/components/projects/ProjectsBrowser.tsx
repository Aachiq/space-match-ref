"use client";

import { useRef, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Filter } from "lucide-react";
import ProjectCard, { ProjectCardSkeleton } from "@/components/projects/ProjectCard";
import type { FiltersResponse, ProjectSummary, BudgetRange } from "@/types/spacematch";

const LIMIT = 12;

function encodeBudget(range: BudgetRange): string {
  return `${range.min}_${range.max}`;
}

const underlineSelect: React.CSSProperties = {
  border: "none",
  borderBottom: "1px solid #d0d0d0",
  borderRadius: 0,
  background: "transparent",
  padding: "6px 0",
  outline: "none",
  cursor: "pointer",
  width: "100%",
  fontSize: "0.875rem",
  color: "#333",
  appearance: "auto" as const,
};

function Pagination({
  page,
  totalPages,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  onPageChange: (p: number) => void;
}) {
  if (totalPages <= 1) return null;

  const getPages = () => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    if (page <= 4) return [1, 2, 3, 4, 5, -1, totalPages];
    if (page >= totalPages - 3)
      return [1, -1, totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
    return [1, -1, page - 1, page, page + 1, -2, totalPages];
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ border: "1px solid #ddd", color: "#555", backgroundColor: "white" }}
      >
        <ChevronLeft size={16} /> Prev
      </button>
      {getPages().map((p, i) =>
        p < 0 ? (
          <span key={`e-${i}`} className="px-1 text-gray-400">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            className="w-9 h-9 rounded-lg text-sm font-medium transition-all duration-200"
            style={{
              backgroundColor: p === page ? "#c9a96e" : "white",
              color: p === page ? "white" : "#555",
              border: p === page ? "1px solid #c9a96e" : "1px solid #ddd",
            }}
          >
            {p}
          </button>
        )
      )}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed"
        style={{ border: "1px solid #ddd", color: "#555", backgroundColor: "white" }}
      >
        Next <ChevronRight size={16} />
      </button>
    </div>
  );
}

interface ProjectsBrowserProps {
  category: string;
  filters: FiltersResponse | null;
  projects: ProjectSummary[];
  total: number;
  error: boolean;
  page: number;
  style: string;
  vendor: string;
  budget: string;
}

export default function ProjectsBrowser({
  category,
  filters,
  projects,
  total,
  error,
  page,
  style,
  vendor,
  budget,
}: ProjectsBrowserProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gridRef = useRef<HTMLDivElement>(null);
  const [isPending, startTransition] = useTransition();

  const updateUrl = (updates: Record<string, string | number>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, String(v));
      else params.delete(k);
    });
    params.set("page", "1");
    if (updates.page) params.set("page", String(updates.page));
    startTransition(() => {
      router.push(`?${params.toString()}`, { scroll: false });
    });
  };

  const handlePageChange = (p: number) => {
    updateUrl({ page: p });
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <>
      {/* ── Filter toolbar — inline, underline selects ── */}
      <section className="bg-white pb-2">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap gap-8">
            {/* STYLE */}
            <div className="flex flex-col flex-1 min-w-[100px]">
              <label
                className="font-bold tracking-[2px] uppercase mb-1"
                style={{ fontSize: "0.65rem", color: "#888" }}
              >
                STYLE
              </label>
              <select
                value={style}
                onChange={(e) => updateUrl({ style: e.target.value })}
                style={underlineSelect}
              >
                <option key="all-styles" value="">All Styles</option>
                {filters?.styles.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* VENDOR / SUPPLIER */}
            <div className="flex flex-col flex-1 min-w-[120px]">
              <label
                className="font-bold tracking-[2px] uppercase mb-1"
                style={{ fontSize: "0.65rem", color: "#888" }}
              >
                VENDOR / SUPPLIER
              </label>
              <select
                value={vendor}
                onChange={(e) => updateUrl({ vendor: e.target.value })}
                style={underlineSelect}
              >
                <option key="all-vendors" value="">All Vendors</option>
                {filters?.vendors.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
              </select>
            </div>

            {/* BUDGET */}
            <div className="flex flex-col flex-1 min-w-[120px]">
              <label
                className="font-bold tracking-[2px] uppercase mb-1"
                style={{ fontSize: "0.65rem", color: "#888" }}
              >
                BUDGET
              </label>
              <select
                value={budget}
                onChange={(e) => updateUrl({ budget: e.target.value })}
                style={underlineSelect}
              >
                <option key="all-budgets" value="">All Budgets</option>
                {filters?.budgetRanges.map((b) => (
                  <option key={b.label} value={encodeBudget(b)}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results summary */}
          <div
            className="flex items-center gap-1.5 mt-3 pt-2"
            style={{ borderTop: "1px solid #f0f0f0", color: "#aaa", fontSize: "0.8rem" }}
          >
            <Filter size={13} />
            <span>{isPending ? "..." : `${total} Project${total !== 1 ? "s" : ""}`}</span>
          </div>
        </div>
      </section>

      {/* ── Project Grid ── */}
      <section className="bg-white pt-4 pb-6" ref={gridRef}>
        <div className="max-w-7xl mx-auto px-6">
          {error ? (
            <div className="text-center py-24">
              <p className="text-gray-500 mb-4">Something went wrong.</p>
              <button
                onClick={() => router.refresh()}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-white transition-opacity hover:opacity-80"
                style={{ backgroundColor: "#111" }}
              >
                Try Again
              </button>
            </div>
          ) : isPending ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProjectCardSkeleton key={i} />
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-24 text-gray-500">
              <p className="text-lg mb-2">No projects found.</p>
              <p className="text-sm">Try adjusting your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {projects.map((project, i) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  categorySlug={category}
                  priority={i < 4}
                />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </div>
      </section>
    </>
  );
}
