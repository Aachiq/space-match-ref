import { API_BACKEND } from "@/utils/constants";

// Welcome Email for Account Creation
export async function sendAccountCreationEmail({
  email,
  firstName,
}: {
  email: string;
  firstName: string;
}) {
  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: email,
      toName: firstName,
      type: "account-creation",
      templateParams: {
        PRENOM: firstName,
        FIRSTNAME: firstName,
        NAME: firstName,
        EMAIL: email,
      },
    }),
  });

  const data = await res.json();
  if (!data.success) throw new Error(data.error);
  return data;
}

// Newsletter Signup Confirmation Email
export async function sendNewsletterEmail({
  email,
  name,
}: {
  email: string;
  name?: string;
}) {
  const userName = name || email.split("@")[0];

  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: email,
      toName: userName,
      type: "newsletter",
      templateParams: {
        PRENOM: userName,
        FIRSTNAME: userName,
        NAME: userName,
        EMAIL: email,
      },
    }),
  });

  const data = await res.json();
  if (!data.success)
    throw new Error(data.error || "Failed to send newsletter email");

  return data;
}

// Virtual Stores Early Access Email
export async function sendVirtualStoresEmail({
  email,
  name,
}: {
  email: string;
  name?: string;
}) {
  const userName = name || email.split("@")[0];

  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: email,
      toName: userName,
      type: "newsletter",
      templateParams: {
        PRENOM: userName,
        FIRSTNAME: userName,
        NAME: userName,
        EMAIL: email,
      },
    }),
  });

  const data = await res.json();

  if (!data.success)
    throw new Error(data.error || "Failed to send virtual stores email");

  return data;
}

// Designers Hub Early Access Email
export async function sendDesignersEmail({
  email,
  name,
}: {
  email: string;
  name?: string;
}) {
  const userName = name || email.split("@")[0];

  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: email,
      toName: userName,
      type: "newsletter",
      templateParams: {
        PRENOM: userName,
        FIRSTNAME: userName,
        NAME: userName,
        EMAIL: email,
      },
    }),
  });

  const data = await res.json();

  if (!data.success)
    throw new Error(data.error || "Failed to send designers email");

  return data;
}

// Room Styles Early Access Email
export async function sendRoomStylesEmail({
  email,
  name,
}: {
  email: string;
  name?: string;
}) {
  const userName = name || email.split("@")[0];

  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: email,
      toName: userName,
      type: "newsletter",
      templateParams: {
        PRENOM: userName,
        FIRSTNAME: userName,
        NAME: userName,
        EMAIL: email,
      },
    }),
  });

  const data = await res.json();

  if (!data.success)
    throw new Error(data.error || "Failed to send room styles email");

  return data;
}

// Contact Form Email
export async function sendContactFormEmail({
  firstName,
  lastName,
  email,
  subject,
  message,
}: {
  firstName: string;
  lastName: string;
  email: string;
  subject?: string;
  message: string;
}) {
  const fullName = `${firstName} ${lastName}`;

  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: "contact@spacematch.ae",
      toName: "SpaceMatch Contact",
      type: "contact",
      templateParams: {
        PRENOM: fullName,
        FIRSTNAME: firstName,
        LASTNAME: lastName,
        NAME: fullName,
        EMAIL: email,
        SUBJECT: subject || `Contact Form Submission from ${fullName}`,
        MESSAGE: message,
      },
    }),
  });

  const data = await res.json();
  if (!data.success)
    throw new Error(data.error || "Failed to send contact form email");
  return data;
}


interface IDesignerApplicationEmailPayload {
  fullName: string;
  email: string;
  phone: string;
  studioName: string;
  portfolioUrl: string;
}

export async function sendDesignerApplicationEmail({
  fullName,
  email,
  phone,
  studioName,
  portfolioUrl,
}: IDesignerApplicationEmailPayload) {
  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: "contact@spacematch.ae",
      toName: "SpaceMatch Designers",
      type: "designer-application",
      templateParams: {
        NAME: fullName,
        EMAIL: email,
        PHONE: phone,
        STUDIO_NAME: studioName,
        PORTFOLIO_URL: portfolioUrl,
      },
    }),
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.error || "Failed to send designer application email");
  }

  return data;
}

interface IProjectEmailPayload {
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

export async function sendProjectFormEmail({
  fullName,
  email,
  phone,
  location,
  projectType,
  propertyType,
  budgetRange,
  timeline,
  vision,
}: IProjectEmailPayload) {
  const res = await fetch(`${API_BACKEND}/api/send-email`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      toEmail: "contact@spacematch.ae",
      toName: "SpaceMatch Projects",
      type: "project",
      templateParams: {
        NAME: fullName,
        EMAIL: email,
        PHONE: phone,
        LOCATION: location,
        PROJECT_TYPE: projectType,
        PROPERTY_TYPE: propertyType,
        BUDGET: budgetRange,
        TIMELINE: timeline,
        VISION: vision,
      },
    }),
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.error || "Failed to send project form email");
  }

  return data;
}