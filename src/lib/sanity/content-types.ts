export const CONTENT_TYPES = [
  "blogs",
  "guides",
  "services",
  "collections",
  "tools",
  "hubs",
  "pillars",
] as const;

export type ContentType = (typeof CONTENT_TYPES)[number];

export function isValidContentType(value: string): value is ContentType {
  return (CONTENT_TYPES as readonly string[]).includes(value);
}
