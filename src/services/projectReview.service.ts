const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

export interface ProjectReview {
  id: string;
  rating: number;
  title?: string;
  body?: string;
  created_at: string;
  user_name?: string;
  user_id: string;
}

export interface ProjectReviewSummary {
  avg_rating: number;
  total_reviews: number;
  breakdown: { 1: number; 2: number; 3: number; 4: number; 5: number };
}

export interface ProjectReviewPagination {
  page: number;
  limit: number;
  total: number;
  has_more: boolean;
}

export interface ProjectReviewsResponse {
  reviews: ProjectReview[];
  summary: ProjectReviewSummary;
  pagination: ProjectReviewPagination;
}

export interface ProjectReviewCheckResponse {
  existing_review: ProjectReview | null;
}

function authHeaders(token: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchProjectReviews(
  projectId: string,
  page = 1,
  limit = 5
): Promise<ProjectReviewsResponse> {
  const res = await fetch(`${BACKEND_URL}/api/project-reviews?project_id=${projectId}&page=${page}&limit=${limit}&status=published`);
  if (!res.ok) throw new Error("Failed to fetch project reviews");
  return res.json();
}

export async function checkProjectReview(
  projectId: string,
  token: string
): Promise<ProjectReviewCheckResponse> {
  const res = await fetch(
    `${BACKEND_URL}/api/project-reviews/check?project_id=${projectId}`,
    { headers: { Authorization: `Bearer ${token}` } }
  );
  if (!res.ok) throw new Error("Failed to check existing review");
  return res.json();
}

export async function createProjectReview(
  projectId: string,
  payload: { rating: number; title?: string; body: string },
  token: string
): Promise<{ id: string; existing_review_id?: string }> {
  const res = await fetch(`${BACKEND_URL}/api/project-reviews`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ project_id: projectId, ...payload }),
  });
  if (res.status === 409) {
    const data = await res.json();
    return { id: "", existing_review_id: data.existing_review_id };
  }
  if (!res.ok) throw new Error("Failed to submit review");
  return res.json();
}

export async function updateProjectReview(
  reviewId: string,
  payload: { rating: number; title?: string; body: string },
  token: string
): Promise<void> {
  const res = await fetch(`${BACKEND_URL}/api/project-reviews/${reviewId}`, {
    method: "PATCH",
    headers: authHeaders(token),
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to update review");
}

export async function deleteProjectReview(
  reviewId: string,
  token: string
): Promise<void> {
  await fetch(`${BACKEND_URL}/api/project-reviews/${reviewId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
}
