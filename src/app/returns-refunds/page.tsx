export const dynamic = 'force-dynamic';
import ContentTableSummary from "@/components/common/ContentTableSummary";
import HeroSection from "@/components/common/HeroSection";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import MainReturns from "@/components/returns/MainReturns";
import ReturnsKeyPoints from "@/components/returns/ReturnsKeyPoints";
import ReturnsRelatedPolicies from "@/components/returns/ReturnsRelatedPolicies";
import {
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Returns & Refunds Policy",
    "Read our Returns and Refunds Policy to understand eligibility, the return process, refund timelines, and how to report issues with your order at SpaceMatch.ae.",
    "/returns-refunds",
  );
}

const contentTable = [
  { id: "overview", name: "Overview" },
  { id: "eligibility", name: "Eligibility for Returns" },
  { id: "reporting", name: "Reporting a Return" },
  { id: "condition", name: "Condition of Returned Items" },
  { id: "non-returnable", name: "Non-Returnable Items" },
  { id: "inspection", name: "Inspection and Approval" },
  { id: "return-process", name: "Return Process" },
  { id: "refunds", name: "Refunds" },
  { id: "exchanges", name: "Exchanges and Replacements" },
  { id: "change-of-mind", name: "Change of Mind Returns" },
  { id: "damaged-incorrect", name: "Damaged or Incorrect Deliveries" },
  { id: "important-notes", name: "Important Notes" },
  { id: "contact", name: "Contact Us" },
];

export default function page() {
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="bg-white">
        {/* Hero Section */}
        <HeroSection
          title="Returns & Refunds Policy"
          description="We aim to deliver a premium and reliable shopping experience. This policy outlines when and how returns and refunds are handled."
          updatedAt="Last Updated: March 31, 2026"
        />

        {/* Policy Content */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Table of Contents Sidebar */}
              <ContentTableSummary contents={contentTable} />

              {/* Main Content */}
              <div className="lg:col-span-3">
                <MainReturns />
              </div>
            </div>
          </div>
        </section>

        {/* Key Points */}
        <ReturnsKeyPoints />

        {/* Related Policies */}
        <ReturnsRelatedPolicies />
      </div>
    </>
  );
}
