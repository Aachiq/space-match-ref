"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams, notFound } from "next/navigation";
import Image from "next/image";
import { ChevronDown, ChevronLeft, ChevronRight, LayoutGrid, Plus, X } from "lucide-react";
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

interface FilterOption {
  value: string;
  label: string;
}

function FilterDropdown({
  label,
  value,
  options,
  placeholder,
  onChange,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  placeholder: string;
  onChange: (val: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const isActive = value !== "";

  const selectedLabel =
    options.find((o) => o.value === value)?.label ?? placeholder;

  const closeDropdown = () => {
    setClosing(true);
    closeTimer.current = setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 140);
  };

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        closeDropdown();
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const toggleOpen = () => {
    if (open) {
      closeDropdown();
    } else {
      setOpen(true);
      setClosing(false);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    }
  };

  const selectOption = (val: string) => {
    onChange(val);
    closeDropdown();
  };

  return (
    <div ref={ref} className="relative flex-1 min-w-[130px]">
      <p
        className="font-bold tracking-[2px] uppercase mb-1.5"
        style={{ fontSize: "0.6rem", color: "#999" }}
      >
        {label}
      </p>
      <button
        onClick={toggleOpen}
        className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm transition-all duration-200"
        style={{
          background: "white",
          border: isActive ? "1.5px solid #c9a96e" : "1.5px solid #e8e3dc",
          color: isActive ? "#c9a96e" : "#444",
          fontWeight: isActive ? 600 : 400,
          boxShadow: open ? "0 0 0 3px rgba(201,169,110,0.12)" : "none",
        }}
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          size={14}
          strokeWidth={2}
          style={{
            flexShrink: 0,
            color: isActive ? "#c9a96e" : "#aaa",
            transform: open && !closing ? "rotate(180deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      </button>

      {open && (
        <div
          className="absolute z-50 mt-1.5 w-full min-w-[160px] rounded-xl py-1 overflow-hidden"
          style={{
            background: "white",
            border: "1px solid #e8e3dc",
            boxShadow: "0 8px 24px rgba(0,0,0,0.10)",
            animation: closing ? "filterDropOut 0.14s ease forwards" : "filterDropIn 0.15s ease",
          }}
        >
          <button
            onClick={() => selectOption("")}
            className="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-[#FAF8F5]"
            style={{ color: value === "" ? "#c9a96e" : "#555", fontWeight: value === "" ? 600 : 400 }}
          >
            {placeholder}
          </button>
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => selectOption(opt.value)}
              className="w-full text-left px-4 py-2.5 text-sm transition-colors hover:bg-[#FAF8F5]"
              style={{
                color: value === opt.value ? "#c9a96e" : "#333",
                fontWeight: value === opt.value ? 600 : 400,
                borderLeft: value === opt.value ? "2px solid #c9a96e" : "2px solid transparent",
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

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

      {/* ── 3. Filter bar ── */}
      <section className="bg-white pb-10">
        <div className="max-w-7xl mx-auto px-6">
          <div
            className="rounded-2xl px-5 py-4"
            style={{
              background: "#FAF9F7",
              border: "1px solid #EDE8E1",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
            }}
          >
            <div className="flex flex-wrap items-end gap-4">
              {/* Project count */}
              <div
                className="flex items-center gap-2 pr-4 mr-1 shrink-0 sm:border-r"
                style={{
                  borderColor: "#E3DDD5",
                }}
              >
                <span
                  className="flex items-center justify-center w-7 h-7 rounded-full"
                  style={{ background: "#c9a96e1a" }}
                >
                  <LayoutGrid size={13} style={{ color: "#c9a96e" }} />
                </span>
                <div>
                  <p
                    className="font-bold tracking-[2px] uppercase"
                    style={{ fontSize: "0.58rem", color: "#999" }}
                  >
                    TOTAL
                  </p>
                  <p
                    className="font-semibold leading-none mt-0.5"
                    style={{
                      fontSize: "0.85rem",
                      color: "#222",
                      fontFamily: "var(--font-playfair), serif",
                    }}
                  >
                    {loading ? "—" : `${total} Project${total !== 1 ? "s" : ""}`}
                  </p>
                </div>
              </div>

              {/* Filter dropdowns */}
              <div className="flex flex-wrap gap-3 flex-1 min-w-0">
                <FilterDropdown
                  label="Style"
                  value={style}
                  placeholder="All Styles"
                  options={(filters?.styles ?? []).map((s) => ({ value: s.id, label: s.name }))}
                  onChange={(val) => updateUrl({ style: val })}
                />
                <FilterDropdown
                  label="Vendor / Supplier"
                  value={vendor}
                  placeholder="All Vendors"
                  options={(filters?.vendors ?? []).map((v) => ({ value: v.id, label: v.name }))}
                  onChange={(val) => updateUrl({ vendor: val })}
                />
                <FilterDropdown
                  label="Budget"
                  value={budget}
                  placeholder="All Budgets"
                  options={(filters?.budgetRanges ?? []).map((b) => ({
                    value: encodeBudget(b),
                    label: b.label,
                  }))}
                  onChange={(val) => updateUrl({ budget: val })}
                />
              </div>

              {/* Clear all */}
              {(style || vendor || budget) && (
                <button
                  onClick={() => updateUrl({ style: "", vendor: "", budget: "" })}
                  className="flex items-center gap-1 text-xs font-medium shrink-0 px-3 py-1.5 rounded-full transition-colors hover:bg-[#c9a96e15]"
                  style={{ color: "#c9a96e", border: "1px solid #c9a96e33" }}
                >
                  <X size={11} strokeWidth={2.5} />
                  Clear all
                </button>
              )}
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
