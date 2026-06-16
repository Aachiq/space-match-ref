export const dynamic = 'force-dynamic';
import { Suspense } from "react";
import ProSpaceWrapper from "@/components/pro-space/ProSpaceWrapper";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export function generateMetadata() {
  return generatePageMetadata(
    "Pro Space | Spacematch",
    "Spacematch Pro Space dedicated solutions for interior designers, architects, and B2B clients. Trade programs, exclusive benefits, and professional support. Coming soon.",
    "/pro-space",
    undefined,
    "/favicon.png",
  );
}

export default function ProSpacePage() {
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <ProSpaceWrapper />
      </Suspense>
    </>
  );
}
