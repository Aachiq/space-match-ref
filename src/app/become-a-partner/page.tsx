export const dynamic = 'force-dynamic';
import SchemaMarkup from "@/components/common/SchemaMarkup";
import PartnerPageContent from "@/components/partner/PartnerPageContent";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Partner Program | SpaceMatch",
    "Partner with SpaceMatch — The UAE's premier luxury furniture and interior design platform.",
    "/become-a-partner"
  );
}

export default function PartnerProgramPage() {
  return <>
    <SchemaMarkup
      schema={[
        generateOrganizationSchema(),
        generateWebsiteSchema()
      ]}
    />
    <PartnerPageContent />
  </>;
}