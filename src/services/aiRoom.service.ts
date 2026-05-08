import { API_BACKEND } from "@/utils/constants";

export interface AiRoomProduct {
  id: string;
  name: string;
  brand: string;
  price: number;
  currency: string;
  category: string;
  image_url: string;
  slug: string;
  recommended: boolean;
  match_score: number;
}

export interface MatchProductsResponse {
  products: AiRoomProduct[];
  total: number;
}

export interface GenerateDesignResponse {
  image_url: string | null;
  job_id: string | null;
}

export interface PollDesignResponse {
  status: "pending" | "complete" | "failed";
  image_url: string | null;
  error?: string;
}

export interface AiRoomApiError {
  code: string;
  message: string;
}

const BUDGET_RANGE_MAP: Record<string, string> = {
  "Under 15,000": "under_15000",
  "15,000 – 50,000": "15000_50000",
  "50,000 – 150,000": "50000_150000",
  "150,000+": "150000_plus",
};

export function mapBudgetRange(label: string | null): string | undefined {
  if (!label) return undefined;
  return BUDGET_RANGE_MAP[label] ?? undefined;
}

async function parseApiError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    return body?.error?.message ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function matchProducts(
  roomImageFile: File,
  opts: {
    style?: string | null;
    colour_palette?: string | null;
    room_type?: string | null;
    budget_range?: string | null;
  }
): Promise<MatchProductsResponse> {
  const form = new FormData();
  form.append("room_image", roomImageFile);
  if (opts.style) form.append("style", opts.style);
  if (opts.colour_palette) form.append("colour_palette", opts.colour_palette);
  if (opts.room_type) form.append("room_type", opts.room_type);
  const mappedBudget = mapBudgetRange(opts.budget_range ?? null);
  if (mappedBudget) form.append("budget_range", mappedBudget);

  const response = await fetch(`${API_BACKEND}/api/ai-room/match-products`, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    const msg = await parseApiError(response);
    throw new Error(msg);
  }

  return response.json() as Promise<MatchProductsResponse>;
}

export async function generateDesign(
  roomImageFile: File,
  opts: {
    style?: string | null;
    colour_palette?: string | null;
    room_type?: string | null;
    product_ids?: string[];
    product_descriptions?: string[];
  }
): Promise<GenerateDesignResponse> {
  const form = new FormData();
  form.append("room_image", roomImageFile);
  if (opts.style) form.append("style", opts.style);
  if (opts.colour_palette) form.append("colour_palette", opts.colour_palette);
  if (opts.room_type) form.append("room_type", opts.room_type);
  if (opts.product_ids?.length)
    form.append("product_ids", JSON.stringify(opts.product_ids));
  if (opts.product_descriptions?.length)
    form.append(
      "product_descriptions",
      JSON.stringify(opts.product_descriptions)
    );

  const response = await fetch(`${API_BACKEND}/api/ai-room/generate-design`, {
    method: "POST",
    body: form,
  });

  if (!response.ok) {
    const msg = await parseApiError(response);
    throw new Error(msg);
  }

  return response.json() as Promise<GenerateDesignResponse>;
}

export async function pollDesign(jobId: string): Promise<PollDesignResponse> {
  const response = await fetch(
    `${API_BACKEND}/api/ai-room/generate-design/${jobId}`
  );

  if (!response.ok) {
    const msg = await parseApiError(response);
    throw new Error(msg);
  }

  return response.json() as Promise<PollDesignResponse>;
}
