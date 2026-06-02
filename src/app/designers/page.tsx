export const dynamic = 'force-dynamic';
import SchemaMarkup from "@/components/common/SchemaMarkup";
import DesignersWrapper from "@/components/designers/DesignersWrapper";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { Suspense } from "react";
export default function page() {
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <DesignersWrapper />
      </Suspense>
    </>
  )
}
