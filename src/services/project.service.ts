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

export interface PartnerInquiryPayload {
  contact_name: string;
  job_title: string;
  company_name: string;
  email: string;
  phone: string;
  city: string;
  business_type: string;
  partnership_interest: string;
  project_details: string;
}

export async function createPartnerInquiryService(payload: PartnerInquiryPayload) {
  const res = await fetch(`${API_BACKEND}/api/partner-inquiry`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error || "Failed to submit partner inquiry");
  }
  return data;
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