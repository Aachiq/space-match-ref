import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Projects | SpaceMatch.ae — Bespoke Interior Design in the Gulf",
  description:
    "Explore our portfolio of bespoke interior design projects across the Gulf region. SpaceMatch.ae connects you with vetted designers and premium vendors for turnkey luxury interiors.",
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
