export const dynamic = 'force-dynamic';
import { Suspense } from "react";
import CustomProjectsWrapper from "@/components/custom-projects/CustomProjectsWrapper";
import { generatePageMetadata } from "@/utils/seo";

export function generateMetadata() {
  return generatePageMetadata(
    "Custom Projects | Spacematch",
    "Explore our curated ready-to-go room projects fully styled spaces designed for modern living. Coming soon to Spacematch.",
    "/custom-projects",
    undefined,
    "/favicon.png",
  );
}

export default function CustomProjectsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CustomProjectsWrapper />
    </Suspense>
  );
}
