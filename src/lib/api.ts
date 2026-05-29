import { cache } from "react";
import { API_BACKEND } from "@/utils/constants";
import type {
  FiltersResponse,
  ProjectDetail,
  ProjectSummary,
  ProjectsParams,
  ProjectsResponse,
} from "@/types/spacematch";

const BASE = API_BACKEND || "";

export async function fetchFilters(): Promise<FiltersResponse> {
  const res = await fetch(`${BASE}/api/projects/filters`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch filters");
  return res.json();
}

export async function fetchProjects(
  params: ProjectsParams = {}
): Promise<ProjectsResponse> {
  const query = new URLSearchParams();
  if (params.search) query.set("search", params.search);
  if (params.style) query.set("style", params.style);
  if (params.vendor) query.set("vendor", params.vendor);
  if (params.budgetMin !== undefined)
    query.set("budgetMin", String(params.budgetMin));
  if (params.budgetMax !== undefined)
    query.set("budgetMax", String(params.budgetMax));
  if (params.page) query.set("page", String(params.page));
  if (params.limit) query.set("limit", String(params.limit));

  const res = await fetch(`${BASE}/api/projects?${query.toString()}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch projects");
  const json = await res.json();
  const raw: ProjectSummary[] = json.data ?? json.projects ?? [];
  return {
    data: raw.map((p: ProjectSummary & { style?: string[] }) => ({
      ...p,
      styleTags: p.styleTags ?? p.style ?? [],
    })),
    total: json.total ?? 0,
    page: json.page ?? 1,
    limit: json.limit ?? 12,
  };
}

// Wrapped in React cache() so the layout's generateMetadata and the page's
// render share a single fetch per request (no double-fetch). ISR-cached so the
// detail route can be statically revalidated instead of force-dynamic.
export const fetchProject = cache(async (id: string): Promise<ProjectDetail> => {
  const res = await fetch(`${BASE}/api/projects/${id}`, {
    next: { revalidate: 300 },
  });
  if (res.status === 404) {
    const err = new Error("Project not found") as Error & { status: number };
    err.status = 404;
    throw err;
  }
  if (!res.ok) throw new Error("Failed to fetch project");
  return res.json();
});
