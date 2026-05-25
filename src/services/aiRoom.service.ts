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

export interface AiRoomPosition {
  productId: string;
  x: number;
  y: number;
}

export interface GenerateDesignResponse {
  image_url: string | null;
  job_id: string | null;
  positions: AiRoomPosition[] | null;
}

export interface PollDesignResponse {
  status: "pending" | "complete" | "failed";
  image_url: string | null;
  positions: AiRoomPosition[] | null;
  error?: string;
}

export class AiRoomError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "AiRoomError";
    this.code = code;
    this.status = status;
  }
}

const FRIENDLY_MESSAGES: Record<string, string> = {
  INVALID_IMAGE_FORMAT:
    "That image format isn't supported. Please upload a JPG, PNG, or WEBP file.",
  IMAGE_TOO_LARGE:
    "That image is too large. Please upload one under 20 MB.",
  NO_PRODUCTS_FOUND:
    "We couldn't find products matching your style. Try adjusting your preferences.",
  RATE_LIMIT_EXCEEDED:
    "You've hit the hourly limit (5 generations per hour). Please try again later.",
  AI_SERVICE_UNAVAILABLE:
    "The AI design service is temporarily unavailable. Please try again in a few minutes.",
  JOB_NOT_FOUND:
    "We lost track of your design job. Please start a new one.",
  INTERNAL_ERROR:
    "Something went wrong on our end. Please try again.",
  TIMEOUT:
    "Generation timed out — please try again.",
  CANCELLED:
    "Request cancelled.",
  // Email/OTP gate + per-email credits
  INVALID_EMAIL:
    "That email address doesn't look right. Please double-check and try again.",
  INVALID_PHONE:
    "Phone must be in international format (e.g. +971501234567). No spaces or dashes.",
  RATE_LIMITED:
    "Too many requests. Please wait a minute and try again.",
  OTP_INVALID:
    "That code isn't right. Please check your email and try again.",
  OTP_EXPIRED:
    "That code has expired. Please request a new one.",
  TOO_MANY_ATTEMPTS:
    "Too many attempts. Please request a fresh code.",
  OTP_REQUIRED:
    "Please verify your email to keep designing.",
  NO_CREDITS_REMAINING:
    "You've used all 3 free designs. Create an account to keep going.",
};

// ---- OTP token storage (sessionStorage: survives refresh, dies with tab) ----
const OTP_TOKEN_KEY = "ai_room_otp_token";
const OTP_EMAIL_KEY = "ai_room_otp_email";
const ACCESS_TOKEN_KEY = "access_token"; // mirrors AuthContext

function safeSession(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.sessionStorage; } catch { return null; }
}
function safeLocal(): Storage | null {
  if (typeof window === "undefined") return null;
  try { return window.localStorage; } catch { return null; }
}

export function getAiRoomOtpToken(): string | null {
  return safeSession()?.getItem(OTP_TOKEN_KEY) ?? null;
}
export function getAiRoomOtpEmail(): string | null {
  return safeSession()?.getItem(OTP_EMAIL_KEY) ?? null;
}
export function setAiRoomOtpSession(token: string, email: string): void {
  const s = safeSession();
  if (!s) return;
  s.setItem(OTP_TOKEN_KEY, token);
  s.setItem(OTP_EMAIL_KEY, email.toLowerCase());
}
export function clearAiRoomOtpSession(): void {
  const s = safeSession();
  if (!s) return;
  s.removeItem(OTP_TOKEN_KEY);
  s.removeItem(OTP_EMAIL_KEY);
}

/** Returns the bearer to attach to AI Room calls.
 * Prefers a logged-in account token; falls back to OTP token. */
export function getAiRoomBearer(): string | null {
  const access = safeLocal()?.getItem(ACCESS_TOKEN_KEY);
  if (access) return access;
  return getAiRoomOtpToken();
}

function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const bearer = getAiRoomBearer();
  const headers: Record<string, string> = { ...(extra ?? {}) };
  if (bearer) headers.Authorization = `Bearer ${bearer}`;
  return headers;
}

export function friendlyAiRoomMessage(err: unknown, fallback: string): string {
  if (err instanceof AiRoomError) {
    return FRIENDLY_MESSAGES[err.code] ?? err.message ?? fallback;
  }
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

export function friendlyMessageForCode(codeOrMessage: string | null | undefined, fallback: string): string {
  if (!codeOrMessage) return fallback;
  return FRIENDLY_MESSAGES[codeOrMessage] ?? codeOrMessage;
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

async function throwApiError(response: Response): Promise<never> {
  let code = "INTERNAL_ERROR";
  let message = `Request failed (${response.status})`;
  try {
    const body = await response.json();
    if (body?.error?.code) code = body.error.code;
    if (body?.error?.message) message = body.error.message;
  } catch {
    // ignore
  }
  throw new AiRoomError(code, message, response.status);
}

type RawProduct = Partial<AiRoomProduct> & {
  imageUrl?: string;
  img?: string;
  matchScore?: number;
};

function normaliseProduct(raw: RawProduct): AiRoomProduct {
  return {
    id: String(raw.id ?? ""),
    name: raw.name ?? "",
    brand: raw.brand ?? "",
    price: typeof raw.price === "number" ? raw.price : Number(raw.price ?? 0),
    currency: raw.currency ?? "AED",
    category: raw.category ?? "Other",
    image_url: raw.image_url ?? raw.imageUrl ?? raw.img ?? "",
    slug: raw.slug ?? "",
    recommended: !!raw.recommended,
    match_score:
      typeof raw.match_score === "number"
        ? raw.match_score
        : typeof raw.matchScore === "number"
          ? raw.matchScore
          : 0,
  };
}

type RawPosition = Partial<AiRoomPosition> & { product_id?: string };
function normalisePositions(raw: unknown): AiRoomPosition[] | null {
  if (!Array.isArray(raw)) return null;
  return raw
    .map((p: RawPosition) => ({
      productId: String(p.productId ?? p.product_id ?? ""),
      x: typeof p.x === "number" ? p.x : Number(p.x ?? 0),
      y: typeof p.y === "number" ? p.y : Number(p.y ?? 0),
    }))
    .filter((p) => p.productId);
}

// TODO(temp diagnostic, task #104): remove `logFormData` + its call sites once
// the `"designStyle": "colour_palette"` mismatch with Railway is root-caused.
function logFormData(label: string, form: FormData): void {
  if (typeof window === "undefined") return;
  try {
    const lines: string[] = [];
    form.forEach((value, key) => {
      if (typeof File !== "undefined" && value instanceof File) {
        lines.push(`${key}: File { name: ${JSON.stringify(value.name)}, type: ${JSON.stringify(value.type)}, size: ${value.size} }`);
      } else {
        const str = String(value);
        if (key === "products") {
          lines.push(`${key}: <stringified JSON, length ${str.length}>`);
        } else {
          lines.push(`${key}: ${JSON.stringify(str)}`);
        }
      }
    });
    console.group(label);
    for (const line of lines) console.info(line);
    console.groupEnd();
  } catch {
    // never let diagnostic logging break the request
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

  // TODO(temp diagnostic, task #104): remove once backend field-mapping bug is fixed.
  logFormData("[aiRoom.service] POST /api/ai-room/match-products — FormData entries", form);

  const response = await fetch(`${API_BACKEND}/api/ai-room/match-products`, {
    method: "POST",
    body: form,
    headers: authHeaders(),
  });

  if (!response.ok) await throwApiError(response);

  const data = (await response.json()) as { products?: RawProduct[]; total?: number };
  const products = Array.isArray(data.products) ? data.products.map(normaliseProduct) : [];
  return { products, total: typeof data.total === "number" ? data.total : products.length };
}

export async function generateDesign(
  roomImageFile: File,
  opts: {
    style?: string | null;
    colour_palette?: string | null;
    room_type?: string | null;
    products: AiRoomProduct[];
    signal?: AbortSignal;
  }
): Promise<GenerateDesignResponse> {
  const form = new FormData();
  form.append("room_image", roomImageFile);
  if (opts.style) form.append("style", opts.style);
  if (opts.colour_palette) form.append("colour_palette", opts.colour_palette);
  if (opts.room_type) form.append("room_type", opts.room_type);

  const productsPayload = opts.products.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    img: p.image_url,
  }));
  form.append("products", JSON.stringify(productsPayload));

  // TODO(temp diagnostic, task #104): remove once backend field-mapping bug is fixed.
  logFormData("[aiRoom.service] POST /api/ai-room/generate-design — FormData entries", form);

  let response: Response;
  try {
    response = await fetch(`${API_BACKEND}/api/ai-room/generate-design`, {
      method: "POST",
      body: form,
      signal: opts.signal,
      headers: authHeaders(),
    });
  } catch (err: unknown) {
    // Convert AbortError into a typed AiRoomError so the caller can surface a
    // friendly message (TIMEOUT) or silently swallow user cancellations.
    if (err instanceof DOMException && err.name === "AbortError") {
      const reason = opts.signal?.reason;
      if (reason === "timeout") {
        throw new AiRoomError("TIMEOUT", "Generation timed out", 0);
      }
      throw new AiRoomError("CANCELLED", "Request cancelled", 0);
    }
    throw err;
  }

  if (!response.ok) await throwApiError(response);

  type RawGenerate = Partial<GenerateDesignResponse> & {
    imageUrl?: string;
    jobId?: string;
    id?: string;
  };
  const data = (await response.json()) as RawGenerate;
  const resolvedJobId = data.job_id ?? data.jobId ?? data.id ?? null;
  if (!data.job_id && !data.jobId && resolvedJobId) {
    console.warn(
      "[aiRoom.service] generate-design: job_id resolved via fallback `id` field. Raw keys:",
      Object.keys(data ?? {})
    );
  }
  const normalised: GenerateDesignResponse = {
    image_url: data.image_url ?? data.imageUrl ?? null,
    job_id: resolvedJobId,
    positions: normalisePositions(data.positions),
  };
  if (!normalised.image_url && !normalised.job_id) {
    console.error(
      "[aiRoom.service] generate-design raw response missing image_url/job_id. Raw keys:",
      Object.keys(data ?? {}),
      "Raw payload:",
      data
    );
  }
  return normalised;
}

export async function pollDesign(jobId: string): Promise<PollDesignResponse> {
  const response = await fetch(
    `${API_BACKEND}/api/ai-room/generate-design/${jobId}`,
    { headers: authHeaders() }
  );

  if (!response.ok) await throwApiError(response);

  type RawPoll = Partial<PollDesignResponse> & { imageUrl?: string };
  const data = (await response.json()) as RawPoll;
  return {
    status: (data.status ?? "pending") as PollDesignResponse["status"],
    image_url: data.image_url ?? data.imageUrl ?? null,
    positions: normalisePositions(data.positions),
    error: data.error,
  };
}

// ---------------------------------------------------------------------------
// Email/OTP gate + per-email credits (task #109)
// ---------------------------------------------------------------------------

export interface VerifyOtpResponse {
  token: string;
  credits_remaining: number;
  expires_at?: string | null;
}

export interface CreditsResponse {
  credits_remaining: number;
  limit: number;
  identity: "session" | "email";
}

export async function requestOtp(
  email: string,
  opts?: { fullName?: string; phone?: string }
): Promise<{ ok: true }> {
  const body: Record<string, string> = { email: email.trim().toLowerCase() };
  const fullName = opts?.fullName?.trim();
  const phone = opts?.phone?.trim();
  if (fullName) body.full_name = fullName;
  if (phone) body.phone = phone;

  const response = await fetch(`${API_BACKEND}/api/ai-room/request-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) await throwApiError(response);
  return { ok: true };
}

export async function verifyOtp(
  email: string,
  code: string
): Promise<VerifyOtpResponse> {
  const normalisedEmail = email.trim().toLowerCase();
  const response = await fetch(`${API_BACKEND}/api/ai-room/verify-otp`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: normalisedEmail, code: code.trim() }),
  });
  if (!response.ok) await throwApiError(response);

  type RawVerify = Partial<VerifyOtpResponse> & {
    creditsRemaining?: number;
    credits?: number;
    expiresAt?: string;
  };
  const data = (await response.json()) as RawVerify;
  const token = data.token ?? "";
  const credits =
    typeof data.credits_remaining === "number"
      ? data.credits_remaining
      : typeof data.creditsRemaining === "number"
        ? data.creditsRemaining
        : typeof data.credits === "number"
          ? data.credits
          : 0;
  if (token) setAiRoomOtpSession(token, normalisedEmail);
  return {
    token,
    credits_remaining: credits,
    expires_at: data.expires_at ?? data.expiresAt ?? null,
  };
}

// ---------------------------------------------------------------------------
// Design history (task #135)
// ---------------------------------------------------------------------------

export interface AiRoomFurnitureItem {
  id: string;
  name: string;
  brand?: string;
  price?: number;
  image_url?: string;
}

export interface AiRoomHistoryJob {
  id: string;
  job_id: string;
  /** Normalised status: "complete" | "pending" | "failed" */
  status: "complete" | "pending" | "failed";
  prompt: string | null;
  style: string | null;
  mode: string | null;
  input_image_url: string | null;
  output_image_url: string | null;
  created_at: string;
  furniture?: AiRoomFurnitureItem[] | null;
}

export interface AiRoomHistoryResponse {
  jobs: AiRoomHistoryJob[];
  total: number;
  page: number;
  limit: number;
}

type RawHistoryJob = {
  id?: string;
  job_id?: string;
  status?: string;
  prompt?: string | null;
  style?: string | null;
  mode?: string | null;
  // backend may send either naming convention
  input_image_url?: string | null;
  input_url?: string | null;
  output_image_url?: string | null;
  output_url?: string | null;
  created_at?: string;
  furniture?: AiRoomFurnitureItem[] | null;
};

function normaliseHistoryJob(raw: RawHistoryJob): AiRoomHistoryJob {
  const rawStatus = raw.status ?? "";
  let status: AiRoomHistoryJob["status"];
  if (rawStatus === "complete" || rawStatus === "completed") {
    status = "complete";
  } else if (rawStatus === "pending" || rawStatus === "processing") {
    status = "pending";
  } else {
    status = "failed";
  }
  return {
    id: String(raw.id ?? raw.job_id ?? ""),
    job_id: String(raw.job_id ?? raw.id ?? ""),
    status,
    prompt: raw.prompt ?? null,
    style: raw.style ?? null,
    mode: raw.mode ?? null,
    input_image_url: raw.input_image_url ?? raw.input_url ?? null,
    output_image_url: raw.output_image_url ?? raw.output_url ?? null,
    created_at: raw.created_at ?? new Date().toISOString(),
    furniture: raw.furniture ?? null,
  };
}

export async function getHistory(
  token: string,
  page: number = 1,
  limit: number = 10
): Promise<AiRoomHistoryResponse> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
  };
  const response = await fetch(
    `${API_BACKEND}/api/ai-room/history?page=${page}&limit=${limit}`,
    { headers }
  );
  if (!response.ok) await throwApiError(response);
  type RawHistoryResponse = {
    jobs?: RawHistoryJob[];
    data?: RawHistoryJob[];
    results?: RawHistoryJob[];
    total?: number;
    page?: number;
    limit?: number;
  };
  const data = (await response.json()) as RawHistoryResponse;
  const rawJobs = Array.isArray(data.jobs)
    ? data.jobs
    : Array.isArray(data.data)
      ? data.data
      : Array.isArray(data.results)
        ? data.results
        : [];
  const jobs = rawJobs.map(normaliseHistoryJob);
  return {
    jobs,
    total: typeof data.total === "number" ? data.total : jobs.length,
    page: typeof data.page === "number" ? data.page : page,
    limit: typeof data.limit === "number" ? data.limit : limit,
  };
}

export async function deleteHistoryJob(
  jobId: string,
  token: string
): Promise<void> {
  const response = await fetch(
    `${API_BACKEND}/api/ai-room/history/${encodeURIComponent(jobId)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  if (!response.ok && response.status !== 404) {
    await throwApiError(response);
  }
}

export async function getCredits(): Promise<CreditsResponse> {
  const response = await fetch(`${API_BACKEND}/api/ai-room/credits`, {
    headers: authHeaders(),
  });
  if (!response.ok) await throwApiError(response);
  type RawCredits = Partial<CreditsResponse> & { creditsRemaining?: number; credits?: number; limit?: number };
  const data = (await response.json()) as RawCredits;
  const credits =
    typeof data.credits_remaining === "number"
      ? data.credits_remaining
      : typeof data.creditsRemaining === "number"
        ? data.creditsRemaining
        : typeof data.credits === "number"
          ? data.credits
          : 0;
  return {
    credits_remaining: credits,
    limit: typeof data.limit === "number" ? data.limit : 3,
    identity: data.identity === "session" ? "session" : "email",
  };
}
