import { API_BACKEND } from "@/utils/constants";

export interface ProjectConsultationPayload {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  projectType: string;
  propertyType: string;
  budgetRange: string;
  timeline: string;
  vision: string;
}

export async function createProjectConsultationService(
  payload: ProjectConsultationPayload
) {
  const res = await fetch(`${API_BACKEND}/api/project-consultation`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json();

  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to create project consultation");
  }

  return data;
}