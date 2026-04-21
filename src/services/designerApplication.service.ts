import { API_BACKEND } from "@/utils/constants";

export interface DesignerApplicationPayload {
  fullName: string;
  email: string;
  phone: string;
  studioName: string;
  portfolioUrl: string;
}

export async function createDesignerApplicationService(
  payload: DesignerApplicationPayload
) {
  const res = await fetch(`${API_BACKEND}/api/designer-application`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to submit designer application");
  }

  return data;
}
