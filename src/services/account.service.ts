import { API_BACKEND } from "@/utils/constants";

export class SetPasswordError extends Error {
  code: string;
  status: number;
  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "SetPasswordError";
    this.code = code;
    this.status = status;
  }
}

const FRIENDLY: Record<string, string> = {
  WEAK_PASSWORD: "That password is too weak. Use at least 8 characters.",
  SAME_PASSWORD: "That looks like your current password. Pick a different one.",
  RATE_LIMITED: "Too many attempts. Please wait a minute and try again.",
  UNAUTHENTICATED: "Your session expired. Please sign in again.",
  ENDPOINT_NOT_AVAILABLE:
    "Setting a password isn't available yet. Please try again later.",
  INTERNAL_ERROR: "Something went wrong on our end. Please try again.",
};

export function friendlySetPasswordMessage(err: unknown, fallback: string): string {
  if (err instanceof SetPasswordError) {
    return FRIENDLY[err.code] ?? err.message ?? fallback;
  }
  if (err instanceof Error) return err.message || fallback;
  return fallback;
}

export interface SetPasswordResponse {
  user?: {
    id: string;
    email: string;
    has_password?: boolean;
    password_set_at?: string | null;
  };
}

export async function setPassword(password: string): Promise<SetPasswordResponse> {
  const token =
    typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  if (!token) {
    throw new SetPasswordError("UNAUTHENTICATED", "Not signed in", 401);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BACKEND}/api/auth/set-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ password }),
    });
  } catch {
    throw new SetPasswordError("INTERNAL_ERROR", "Network error", 0);
  }

  if (response.status === 404) {
    throw new SetPasswordError(
      "ENDPOINT_NOT_AVAILABLE",
      "Set-password endpoint not available",
      404
    );
  }

  if (!response.ok) {
    let code = "INTERNAL_ERROR";
    let message = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.error?.code) code = body.error.code;
      if (body?.error?.message) message = body.error.message;
      else if (typeof body?.error === "string") message = body.error;
    } catch {
      /* ignore */
    }
    if (response.status === 401) code = "UNAUTHENTICATED";
    throw new SetPasswordError(code, message, response.status);
  }

  try {
    return (await response.json()) as SetPasswordResponse;
  } catch {
    return {};
  }
}
