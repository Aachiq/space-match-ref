"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams, notFound } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Filter, Plus } from "lucide-react";
import { ConsultationModalProvider } from "@/components/projects/ConsultationModalContext";
import ConsultationModal from "@/components/projects/ConsultationModal";
import CTASection from "@/components/projects/CTASection";
import ProcessSection from "@/components/projects/ProcessSection";
import PartnersSection from "@/components/projects/PartnersSection";
import ProjectCard, { ProjectCardSkeleton } from "@/components/projects/ProjectCard";
import { fetchFilters, fetchProjects } from "@/lib/api";
import type { FiltersResponse, ProjectSummary, BudgetRange } from "@/types/spacematch";

const CATEGORY_MAP: Record<string, string> = {
  "living-spaces": "Living Spaces",
  "private-cinemas": "Private Cinemas",
  "master-suites": "Master Suites",
  "dining-and-entertaining": "Dining & Entertaining",
  "executive-offices": "Executive Offices",
  "complete-residences": "Complete Residences",
};

const CATEGORY_IMAGES: Record<string, string> = {
  "living-spaces": "/images/projects/whatCreate_section/living_space.webp",
  "private-cinemas": "/images/projects/whatCreate_section/private_cinema.webp",
  "master-suites": "/images/projects/whatCreate_section/bedroom.jfif",
  "dining-and-entertaining": "/images/projects/whatCreate_section/dining.webp",
  "executive-offices": "/images/projects/whatCreate_section/office.webp",
  "complete-residences": "/images/projects/whatCreate_section/complete_residence.webp",
};

const LIMIT = 12;

const WHY_BENEFITS = [
  {
    title: "Design Excellence",
    desc: "Our partners deliver exceptional design quality with meticulous attention to every detail.",
  },
  {
    title: "Innovation at Scale",
    desc: "Cutting-edge solutions that transform spaces using the latest design innovations.",
  },
  {
    title: "Client-Centric Service",
    desc: "Dedicated support ensuring your vision is realized exactly as you imagined.",
  },
];

function encodeBudget(range: BudgetRange): string {
  return `${range.min}_${range.max}`;
}

function decodeBudget(val: string): { budgetMin?: number; budgetMax?: number } {
  const [minStr, maxStr] = val.split("_");
  const min = parseInt(minStr, 10);
  const max = parseInt(maxStr, 10);
  if (max === 0) return { budgetMin: min };
  return { budgetMin: min, budgetMax: max };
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

function WhyChooseSection() {
  return (
    <section className="py-20 md:py-28" style={{ backgroundColor: "#F8F7F4" }}>
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-[55%_45%] gap-12 items-center">
          {/* Left: benefits */}
          <div>
            <p
              className="text-xs font-bold tracking-[3px] uppercase mb-4"
              style={{ color: "#c9a96e" }}
            >
              BENEFITS
            </p>
            <h2
              className="text-3xl sm:text-4xl font-bold mb-10"
              style={{ fontFamily: "var(--font-playfair), serif", color: "#111" }}
            >
              Why Choose Our Suppliers
            </h2>
            <div className="space-y-8">
              {WHY_BENEFITS.map((b, i) => (
                <div key={i} className="flex gap-5 items-start">
                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold"
                    style={{ backgroundColor: "#c9a96e", color: "white" }}
                  >
                    0{i + 1}
                  </div>
                  <div>
                    <p
                      className="font-bold mb-1"
                      style={{ color: "#111", fontFamily: "var(--font-playfair), serif" }}
                    >
                      {b.title}
                    </p>
                    <p className="text-gray-500 text-sm leading-relaxed">{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Dubai skyline image — self-stretch so it fills the row height */}
          <div className="hidden lg:block self-stretch relative rounded-2xl overflow-hidden" style={{ minHeight: "420px" }}>
            <Image
              src="https://images.pexels.com/photos/325193/pexels-photo-325193.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Dubai skyline"
              fill
              sizes="45vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function CategoryContent({ category }: { category: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const gridRef = useRef<HTMLDivElement>(null);

  const displayName = CATEGORY_MAP[category];

  const [filters, setFilters] = useState<FiltersResponse | null>(null);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const style = searchParams.get("style") || "";
  const vendor = searchParams.get("vendor") || "";
  const budget = searchParams.get("budget") || "";
  const page = parseInt(searchParams.get("page") || "1", 10);

  const updateUrl = (updates: Record<string, string | number>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, String(v));
      else params.delete(k);
    });
    params.set("page", "1");
    if (updates.page) params.set("page", String(updates.page));
    router.push(`?${params.toString()}`, { scroll: false });
  };

  const handlePageChange = (p: number) => {
    updateUrl({ page: p });
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    fetchFilters().then(setFilters).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(false);
    const budgetParams = budget ? decodeBudget(budget) : {};
    fetchProjects({
      search: category,
      style: style || undefined,
      vendor: vendor || undefined,
      ...budgetParams,
      page,
      limit: LIMIT,
    })
      .then((res) => {
        setProjects(res.data ?? []);
        setTotal(res.total ?? 0);
        setLoading(false);
      })
      .catch(() => {
        setError(true);
        setLoading(false);
      });
  }, [category, style, vendor, budget, page]);

  const totalPages = Math.ceil(total / LIMIT);
  const heroImage = CATEGORY_IMAGES[category];

  return (
    <div>
      {/* ── 1. Hero Banner ~280px ── */}
      <div
        className="relative flex items-end justify-start overflow-hidden"
        style={{ height: "280px" }}
      >
        {heroImage && (
          <Image
            src={heroImage}
            alt={displayName}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.35) 60%, rgba(0,0,0,0.1) 100%)",
          }}
        />
        <div className="relative z-10 px-8 md:px-14 pb-10">
          <span
            className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1 rounded-full mb-3"
            style={{ backgroundColor: "#c9a96e", color: "white" }}
          >
            <Plus size={11} strokeWidth={2.5} />
            New Project
          </span>
          <h1
            className="text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-tight"
            style={{ fontFamily: "var(--font-playfair), serif" }}
          >
            {displayName}
          </h1>
        </div>
      </div>

      {/* ── 2. Explore by Style intro ── */}
      <section className="bg-white pt-8 pb-6">
        <div className="max-w-7xl mx-auto px-6">
          <p
            className="text-xs font-bold tracking-[3px] uppercase mb-3"
            style={{ color: "#c9a96e" }}
          >
            DISCOVER
          </p>
          <h2
            className="text-3xl md:text-4xl font-bold mb-3"
            style={{ fontFamily: "var(--font-playfair), serif", color: "#111" }}
          >
            Explore by Style
          </h2>
          <p className="text-gray-500 max-w-xl leading-relaxed">
            Browse our curated collection by design aesthetic. Each style represents a unique
            approach to luxury and sophistication.
          </p>
        </div>
      </section>

      {/* ── 3. Filter toolbar — inline, underline selects ── */}
      <section className="bg-white pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-row items-end gap-4 flex-wrap">
            {/* Count */}
            <div
              className="flex items-center gap-1.5 whitespace-nowrap pb-1.5"
              style={{ color: "#aaa", fontSize: "0.8rem" }}
            >
              <Filter size={13} />
              <span>{loading ? "—" : `${total} Project${total !== 1 ? "s" : ""}`}</span>
            </div>

            {/* Three filter columns */}
            <div className="flex flex-wrap gap-8 flex-1">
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
          </div>
        </div>
      </section>

      {/* ── 4. Project Grid ── */}
      <section className="bg-white pb-6" ref={gridRef}>
        <div className="max-w-7xl mx-auto px-6">
          {error ? (
            <div className="text-center py-24">
              <p className="text-gray-500 mb-4">Something went wrong.</p>
              <button
                onClick={() => {
                  setError(false);
                  setLoading(true);
                  const budgetParams = budget ? decodeBudget(budget) : {};
                  fetchProjects({
                    search: category,
                    style: style || undefined,
                    vendor: vendor || undefined,
                    ...budgetParams,
                    page,
                    limit: LIMIT,
                  })
                    .then((res) => {
                      setProjects(res.data ?? []);
                      setTotal(res.total ?? 0);
                      setLoading(false);
                    })
                    .catch(() => {
                      setError(true);
                      setLoading(false);
                    });
                }}
                className="px-6 py-2.5 rounded-full text-sm font-medium text-white transition-opacity hover:opacity-80"
                style={{ backgroundColor: "#111" }}
              >
                Try Again
              </button>
            </div>
          ) : loading ? (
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
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} categorySlug={category} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onPageChange={handlePageChange} />
        </div>
      </section>

      {/* ── 5. Our Partners ── */}
      <PartnersSection />

      {/* ── 6. Why Choose Our Suppliers ── */}
      <WhyChooseSection />

      {/* ── 7. How We Make It Seamless ── */}
      <ProcessSection />

      {/* ── 8. Ready to Begin? CTA ── */}
      <ConsultationModalProvider>
        <CTASection />
        <ConsultationModal />
      </ConsultationModalProvider>
    </div>
  );
}

function CategoryPageInner({ category }: { category: string }) {
  if (!CATEGORY_MAP[category]) notFound();
  return <CategoryContent category={category} />;
}

export default function CategoryPage() {
  const params = useParams();
  const category = (params.category as string) ?? "";

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-pulse text-gray-400">Loading…</div>
        </div>
      }
    >
      <CategoryPageInner category={category} />
    </Suspense>
  );
}
