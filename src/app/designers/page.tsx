import DesignersWrapper from "@/components/designers/DesignersWrapper";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DesignersWrapper />
    </Suspense>
  )
}
