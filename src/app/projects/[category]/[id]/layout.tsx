import type { Metadata } from "next";
import { fetchProject } from "@/lib/api";
import { generatePageMetadata, type RobotMetaTagType } from "@/utils/seo";
import type { ProjectDetail } from "@/types/spacematch";

function mapRobots(seoRobots?: string): RobotMetaTagType {
  const normalized = (seoRobots || "").toLowerCase().replace(/\s+/g, "");
  if (normalized === "noindex,nofollow") return "noindex, nofollow";
  return "index, follow";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; id: string }>;
}): Promise<Metadata> {
  const { category, id } = await params;

  let project: ProjectDetail | null = null;
  try {
    project = await fetchProject(id);
  } catch {
    project = null;
  }

  if (!project) {
    return generatePageMetadata(
      "Project | SpaceMatch",
      "Explore curated interior design projects by SpaceMatch.",
      `/projects/${category}/${id}`
    );
  }

  const title = project.seoTitle || project.title;
  const description =
    project.seoDescription ||
    project.subtitle ||
    project.designConcept ||
    "Explore curated interior design projects by SpaceMatch.";
  const image = project.ogImage || project.coverImage;
  const keywords = project.seoKeywords || undefined;
  const robots = mapRobots(project.seoRobots);

  const base = generatePageMetadata(
    title,
    description,
    `/projects/${category}/${id}`,
    robots,
    image,
    keywords
  );

  const ogTitle = project.ogTitle || title;
  const ogDescription = project.ogDescription || description;

  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      title: ogTitle,
      description: ogDescription,
    },
    twitter: {
      ...base.twitter,
      title: ogTitle,
      description: ogDescription,
    },
  };
}

export default function ProjectDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
