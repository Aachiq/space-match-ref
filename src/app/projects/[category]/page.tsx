import { notFound } from "next/navigation";
import Image from "next/image";
import { Plus } from "lucide-react";
import { ConsultationModalProvider } from "@/components/projects/ConsultationModalContext";
import { PartnerModalProvider } from "@/components/projects/PartnerModalContext";
import ConsultationModalPortal from "@/components/projects/ConsultationModalPortal";
import PartnerModalPortal from "@/components/projects/PartnerModalPortal";
import CTASection from "@/components/projects/CTASection";
import ProcessSection from "@/components/projects/ProcessSection";
import PartnersSection from "@/components/projects/PartnersSection";
import ProjectsBrowser from "@/components/projects/ProjectsBrowser";
import { fetchFilters, fetchProjects } from "@/lib/api";

export const revalidate = 300;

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

function decodeBudget(val: string): { budgetMin?: number; budgetMax?: number } {
  const [minStr, maxStr] = val.split("_");
  const min = parseInt(minStr, 10);
  const max = parseInt(maxStr, 10);
  if (max === 0) return { budgetMin: min };
  return { budgetMin: min, budgetMax: max };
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

          {/* Right: Dubai skyline image */}
          <div className="hidden lg:block self-stretch relative rounded-2xl overflow-hidden" style={{ minHeight: "420px" }}>
            <Image
              src="https://images.pexels.com/photos/325193/pexels-photo-325193.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Dubai skyline"
              fill
              sizes="(max-width: 1024px) 0px, 45vw"
              className="object-cover"
              loading="lazy"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

interface CategoryPageProps {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category } = await params;
  const sp = await searchParams;

  const displayName = CATEGORY_MAP[category];
  if (!displayName) notFound();

  const style = typeof sp.style === "string" ? sp.style : "";
  const vendor = typeof sp.vendor === "string" ? sp.vendor : "";
  const budget = typeof sp.budget === "string" ? sp.budget : "";
  const page = parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1;
  const budgetParams = budget ? decodeBudget(budget) : {};

  const [filters, projectsRes] = await Promise.all([
    fetchFilters().catch(() => null),
    fetchProjects({
      search: category,
      style: style || undefined,
      vendor: vendor || undefined,
      ...budgetParams,
      page,
      limit: LIMIT,
    }).catch(() => null),
  ]);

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

      {/* ── 3 + 4. Filters + Grid (client island, server-rendered initial data) ── */}
      <ProjectsBrowser
        category={category}
        filters={filters}
        projects={projectsRes?.data ?? []}
        total={projectsRes?.total ?? 0}
        error={projectsRes === null}
        page={page}
        style={style}
        vendor={vendor}
        budget={budget}
      />

      {/* ── 5. Our Partners ── */}
      <PartnersSection />

      {/* ── 6. Why Choose Our Suppliers ── */}
      <WhyChooseSection />

      {/* ── 7. How We Make It Seamless ── */}
      <ProcessSection />

      {/* ── 8. Ready to Begin? CTA ── */}
      <ConsultationModalProvider>
        <PartnerModalProvider>
          <CTASection />
          <ConsultationModalPortal />
          <PartnerModalPortal />
        </PartnerModalProvider>
      </ConsultationModalProvider>
    </div>
  );
}
