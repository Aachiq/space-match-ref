export const dynamic = 'force-dynamic';
import PartnerPageContent from "@/components/partner/PartnerPageContent";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Partner Program | SpaceMatch",
    "Partner with SpaceMatch — The UAE's premier luxury furniture and interior design platform.",
  );
}

export default function PartnerProgramPage() {
  return <PartnerPageContent />;
}