"use client";

import { useEffect, useState } from "react";
import { useParams, notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Star,
  Building2,
  User,
  Palette,
  Clock,
} from "lucide-react";
import CTASection from "@/components/projects/CTASection";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectWishlistButton from "@/components/projects/ProjectWishlistButton";
import ProjectReviewsSection from "@/components/projects/ProjectReviewsSection";
import { fetchProject } from "@/lib/api";
import { WEBSITE_URL } from "@/utils/constants";
import type { ProjectDetail } from "@/types/spacematch";

function StarRating({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          size={size}
          fill={i < Math.round(rating) ? "#c9a96e" : "none"}
          stroke={i < Math.round(rating) ? "#c9a96e" : "#ccc"}
          strokeWidth={1.5}
        />
      ))}
    </div>
  );
}

function SkeletonDetail() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-12 animate-pulse">
      <div className="lg:grid lg:grid-cols-[63%_37%] lg:gap-10">
        <div className="space-y-6">
          <div className="aspect-video bg-gray-200 rounded-lg" />
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="w-[90px] h-[67px] bg-gray-200 rounded" style={{ borderRadius: 6 }} />
            ))}
          </div>
          <div className="h-4 bg-gray-200 rounded w-1/4" />
          <div className="h-8 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="space-y-3 mt-6">
            <div className="h-4 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/6" />
          </div>
        </div>
        <div className="hidden lg:block space-y-4 mt-8 lg:mt-0">
          <div className="h-48 bg-gray-200 rounded-xl" />
          <div className="h-40 bg-gray-200 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

function ProjectDetailContent({ id, category }: { id: string; category: string }) {
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [notFoundState, setNotFoundState] = useState(false);
  const [currentImageIdx, setCurrentImageIdx] = useState(0);
  const [isSaved, setIsSaved] = useState(false);

  const loadProject = () => {
    setLoading(true);
    setError(false);
    fetchProject(id)
      .then((data) => {
        setProject(data);
        setLoading(false);
      })
      .catch((err: Error & { status?: number }) => {
        if (err.status === 404) {
          setNotFoundState(true);
        } else {
          setError(true);
        }
        setLoading(false);
      });
  };

  useEffect(() => {
    loadProject();
  }, [id]);

  if (notFoundState) notFound();
  if (loading) return <SkeletonDetail />;

  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <p className="text-gray-500">Something went wrong loading this project.</p>
        <button
          onClick={loadProject}
          className="px-6 py-2.5 rounded-full text-sm font-medium text-white"
          style={{ backgroundColor: "#111" }}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!project) return null;

  const allImages = project.images?.length ? project.images : [project.coverImage];
  const thumbnails = allImages.slice(0, 3);
  const mainImage = allImages[currentImageIdx] || project.coverImage;

  const Divider = () => (
    <div style={{ height: 1, backgroundColor: "#ebebeb", width: "100%" }} />
  );

  return (
    <div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 md:py-14">
        <div className="lg:grid lg:grid-cols-[63%_37%] lg:gap-10 lg:items-start">

          {/* Left column */}
          <div>

            {/* Visual Gallery */}
            <div>
              <p
                className="uppercase mb-2"
                style={{ fontSize: "0.7rem", letterSpacing: "0.12em", color: "#aaa", fontWeight: 600 }}
              >
                Visual Gallery
              </p>

              <div className="relative overflow-hidden" style={{ aspectRatio: "16/9", borderRadius: 8 }}>
                <Image
                  src={mainImage}
                  alt={project.title}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 63vw"
                  className="object-cover"
                />
                <div
                  className="absolute flex gap-2"
                  style={{ top: 12, right: 12 }}
                >
                  <ProjectWishlistButton project={project} />
                  <button
                    onClick={() => setIsSaved((v) => !v)}
                    aria-label="Save"
                    style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                  >
                    <Star
                      size={28}
                      fill={isSaved ? "#c9a96e" : "none"}
                      stroke={isSaved ? "#c9a96e" : "white"}
                      strokeWidth={1.8}
                      style={{ filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.5))" }}
                    />
                  </button>
                </div>
              </div>

              {thumbnails.length > 1 && (
                <div className="flex mt-2" style={{ gap: 8 }}>
                  {thumbnails.map((src, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentImageIdx(i)}
                      style={{
                        position: "relative",
                        width: 90,
                        height: 67,
                        flexShrink: 0,
                        borderRadius: 6,
                        overflow: "hidden",
                        padding: 0,
                        border: currentImageIdx === i ? "2px solid #c9a96e" : "2px solid transparent",
                        opacity: currentImageIdx === i ? 1 : 0.65,
                        cursor: "pointer",
                        transition: "border-color 0.2s, opacity 0.2s",
                        background: "none",
                      }}
                    >
                      <Image
                        src={src}
                        alt={`View ${i + 1}`}
                        fill
                        sizes="90px"
                        className="object-cover"
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Category + Title + Subtitle */}
            <div style={{ marginTop: 24 }}>
              {project.category && (
                <p
                  className="uppercase"
                  style={{
                    fontSize: "0.75rem",
                    letterSpacing: "0.1em",
                    color: "#999",
                    fontWeight: 600,
                    marginBottom: 4,
                  }}
                >
                  {project.category}
                </p>
              )}
              <h1
                style={{
                  fontFamily: "var(--font-playfair), serif",
                  fontSize: "2rem",
                  fontWeight: 700,
                  color: "#111",
                  marginTop: 4,
                  marginBottom: 4,
                  lineHeight: 1.25,
                }}
              >
                {project.title}
              </h1>
              {project.subtitle && (
                <p style={{ fontSize: "0.95rem", color: "#888", marginTop: 4, lineHeight: 1.6 }}>
                  {project.subtitle}
                </p>
              )}
            </div>

            {/* Design Concept */}
            {project.designConcept && (
              <div style={{ marginTop: 28 }}>
                <Divider />
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#111",
                    marginTop: 20,
                    marginBottom: 8,
                    paddingBottom: 8,
                    borderBottom: "1px solid #ebebeb",
                  }}
                >
                  Design Concept
                </h2>
                <p style={{ color: "#666", lineHeight: 1.7, fontSize: "0.9rem" }}>
                  {project.designConcept}
                </p>
              </div>
            )}

            {/* Project Story */}
            {(project.inspiration || project.challenges || project.solutions) && (
              <div style={{ marginTop: 24 }}>
                <div
                  style={{
                    border: "1px solid #e8e8e8",
                    borderRadius: 8,
                    padding: "20px 24px",
                  }}
                >
                  <h2
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      color: "#111",
                      marginBottom: 16,
                    }}
                  >
                    Project Story
                  </h2>
                  <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                    {project.inspiration && (
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#aaa", marginBottom: 4 }}>
                          Inspiration
                        </p>
                        <p style={{ color: "#666", fontSize: "0.875rem", lineHeight: 1.6 }}>
                          {project.inspiration}
                        </p>
                      </div>
                    )}
                    {project.challenges && (
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#aaa", marginBottom: 4 }}>
                          Challenges
                        </p>
                        <p style={{ color: "#666", fontSize: "0.875rem", lineHeight: 1.6 }}>
                          {project.challenges}
                        </p>
                      </div>
                    )}
                    {project.solutions && (
                      <div>
                        <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#aaa", marginBottom: 4 }}>
                          Solutions
                        </p>
                        <p style={{ color: "#666", fontSize: "0.875rem", lineHeight: 1.6 }}>
                          {project.solutions}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Key Features */}
            {project.keyFeatures && project.keyFeatures.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <Divider />
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#111",
                    marginTop: 20,
                    marginBottom: 14,
                  }}
                >
                  Key Features
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2" style={{ gap: "8px 24px" }}>
                  {project.keyFeatures.map((feature, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                      <span style={{ color: "#c9a96e", flexShrink: 0, marginTop: 1, fontSize: "0.75rem" }}>■</span>
                      <span style={{ fontSize: "0.9rem", color: "#666", lineHeight: 1.6 }}>{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Materials & Finishes */}
            {project.materials && project.materials.length > 0 && (
              <div style={{ marginTop: 28 }}>
                <div
                  style={{
                    backgroundColor: "#F8F7F4",
                    borderRadius: 12,
                    padding: 28,
                  }}
                >
                  <h2
                    style={{
                      fontFamily: "var(--font-playfair), serif",
                      fontSize: "1.1rem",
                      fontWeight: 700,
                      color: "#111",
                      marginBottom: 20,
                    }}
                  >
                    Materials &amp; Finishes
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4" style={{ gap: 16 }}>
                    {project.materials.map((mat, i) => (
                      <div key={i} style={{ textAlign: "center" }}>
                        <div
                          style={{
                            position: "relative",
                            width: 80,
                            height: 80,
                            borderRadius: 6,
                            backgroundColor: "#E8E6E0",
                            overflow: "hidden",
                            margin: "0 auto 8px",
                          }}
                        >
                          {mat.image ? (
                            <Image
                              src={mat.image}
                              alt={mat.name}
                              fill
                              sizes="80px"
                              className="object-cover"
                              loading="lazy"
                            />
                          ) : null}
                        </div>
                        <p style={{ fontSize: "0.8rem", color: "#888", textAlign: "center" }}>{mat.name}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Testimonial */}
            {project.testimonial && (
              <div
                style={{
                  marginTop: 28,
                  backgroundColor: "#111",
                  borderRadius: 12,
                  padding: 32,
                }}
              >
                <div style={{ display: "flex", gap: 3, marginBottom: 16 }}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} size={18} fill="#c9a96e" stroke="#c9a96e" strokeWidth={1} />
                  ))}
                </div>
                <p
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "1.1rem",
                    color: "white",
                    fontStyle: "italic",
                    lineHeight: 1.6,
                    marginBottom: 16,
                  }}
                >
                  &ldquo;{project.testimonial.quote}&rdquo;
                </p>
                <p style={{ fontSize: "0.9rem", color: "#aaa" }}>
                  &mdash; {project.testimonial.authorName}
                  {project.testimonial.authorLocation ? `, ${project.testimonial.authorLocation}` : ""}
                </p>
              </div>
            )}

            {/* Related Projects */}
            {project.relatedProjects && project.relatedProjects.length > 0 && (
              <div style={{ marginTop: 40 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-playfair), serif",
                    fontSize: "1.25rem",
                    fontWeight: 700,
                    color: "#111",
                    marginBottom: 20,
                  }}
                >
                  Related Projects
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3" style={{ gap: 20 }}>
                  {project.relatedProjects.map((rp) => (
                    <ProjectCard
                      key={rp.id}
                      project={rp}
                      categorySlug={category}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right sidebar */}
          <div className="mt-10 lg:mt-0 lg:sticky lg:top-8 lg:self-start">

            {/* Supplier card */}
            <div
              style={{
                backgroundColor: "white",
                border: "1px solid #e8e8e8",
                borderRadius: 12,
                padding: 20,
              }}
            >
              <p
                style={{
                  fontSize: "0.7rem",
                  color: "#aaa",
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                  fontWeight: 600,
                  marginBottom: 10,
                }}
              >
                Supplier
              </p>

              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <Building2 size={18} style={{ color: "#888", flexShrink: 0 }} />
                <span style={{ fontWeight: 700, fontSize: "1rem", color: "#111" }}>
                  {project.supplier?.name || "—"}
                </span>
              </div>

              {project.supplier?.description && (
                <p style={{ color: "#777", fontSize: "0.875rem", lineHeight: 1.5, marginTop: 8, marginBottom: 16 }}>
                  {project.supplier.description}
                </p>
              )}

              {project.supplier?.specialties && project.supplier.specialties.length > 0 && (
                <div style={{ marginTop: 16 }}>
                  <p
                    style={{
                      fontSize: "0.7rem",
                      color: "#aaa",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      fontWeight: 600,
                      marginBottom: 6,
                    }}
                  >
                    Specialties
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {project.supplier.specialties.map((spec) => (
                      <span
                        key={spec}
                        style={{
                          border: "1px solid #e0e0e0",
                          borderRadius: 9999,
                          padding: "3px 10px",
                          fontSize: "0.75rem",
                          color: "#666",
                        }}
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.supplier?.rating !== undefined && (
                <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
                  <StarRating rating={project.supplier.rating} size={13} />
                  <span style={{ fontSize: "0.85rem", color: "#666" }}>
                    {project.supplier.rating.toFixed(1)}
                  </span>
                </div>
              )}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 16 }}>
                <a
                  href={`https://wa.me/971506716344?text=${encodeURIComponent(`I'm interested in ${project.title}\n${WEBSITE_URL}/projects/${category}/${id}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1.5 transition-colors duration-200"
                  style={{
                    border: "1px solid #86efac",
                    borderRadius: 8,
                    padding: "11px 8px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: "#15803d",
                    backgroundColor: "transparent",
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#f0fdf4"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "transparent"; }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" style={{ width: 15, height: 15, flexShrink: 0 }}>
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                  </svg>
                  Ask on WhatsApp
                </a>
                <Link
                  href="/contact"
                  className="flex items-center justify-center transition-all duration-200"
                  style={{
                    backgroundColor: "#111",
                    color: "white",
                    borderRadius: 8,
                    padding: "11px 8px",
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    textDecoration: "none",
                  }}
                  onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#c9a96e"; }}
                  onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "#111"; }}
                >
                  View Supplier Profile
                </Link>
              </div>
            </div>

            {/* Project Information card */}
            <div
              style={{
                backgroundColor: "white",
                border: "1px solid #e8e8e8",
                borderRadius: 12,
                padding: 20,
                marginTop: 16,
              }}
            >
              <p
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 700,
                  color: "#111",
                  fontFamily: "var(--font-playfair), serif",
                  marginBottom: 16,
                }}
              >
                Project Information
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <User size={16} style={{ color: "#bbb", flexShrink: 0 }} />
                  <span style={{ fontSize: "0.8rem", color: "#aaa", marginRight: 6, flexShrink: 0 }}>Supplier</span>
                  <span style={{ fontSize: "0.875rem", color: "#333", fontWeight: 500 }}>
                    {project.supplier?.name || "—"}
                  </span>
                </div>

                {project.style && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Palette size={16} style={{ color: "#bbb", flexShrink: 0 }} />
                    <span style={{ fontSize: "0.8rem", color: "#aaa", marginRight: 6, flexShrink: 0 }}>Style</span>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "3px 10px",
                        borderRadius: 9999,
                        fontSize: "0.75rem",
                        fontWeight: 600,
                        backgroundColor: "rgba(201,169,110,0.12)",
                        color: "#9a7b3f",
                      }}
                    >
                      {project.style}
                    </span>
                  </div>
                )}

                {project.duration && (
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Clock size={16} style={{ color: "#bbb", flexShrink: 0 }} />
                    <span style={{ fontSize: "0.8rem", color: "#aaa", marginRight: 6, flexShrink: 0 }}>Duration</span>
                    <span style={{ fontSize: "0.875rem", color: "#333", fontWeight: 500 }}>
                      {project.duration}
                    </span>
                  </div>
                )}
              </div>

              {project.tags && project.tags.length > 0 && (
                <>
                  <div style={{ height: 1, backgroundColor: "#f0f0f0", margin: "16px 0" }} />
                  <p
                    style={{
                      fontSize: "0.7rem",
                      color: "#aaa",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      fontWeight: 600,
                      marginBottom: 8,
                    }}
                  >
                    Tags
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        style={{
                          backgroundColor: "#F0EFEB",
                          borderRadius: 9999,
                          padding: "3px 10px",
                          fontSize: "0.75rem",
                          color: "#777",
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Reviews */}
            <ProjectReviewsSection
              projectId={project.id}
              projectName={project.title}
              rating={project.rating}
              reviewCount={project.reviewCount}
            />
          </div>
        </div>
      </div>

      {/* CTA */}
      <CTASection consultationHref="/contact" />
    </div>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const id = (params.id as string) ?? "";
  const category = (params.category as string) ?? "";

  return <ProjectDetailContent id={id} category={category} />;
}
