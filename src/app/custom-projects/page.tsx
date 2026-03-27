import { Suspense } from "react";
import CustomProjectsWrapper from "@/components/custom-projects/CustomProjectsWrapper";

export function generateMetadata() {
  return {
    title: "Custom Projects | Spacematch",
    description:
      "Explore our curated ready-to-go room projects — fully styled spaces designed for modern living. Coming soon to Spacematch.",
  };
}

export default function CustomProjectsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CustomProjectsWrapper />
    </Suspense>
  );
}
