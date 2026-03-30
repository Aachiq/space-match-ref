import ContentTableSummary from "@/components/common/ContentTableSummary";
import HeroSection from "@/components/common/HeroSection";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import MainTerms from "@/components/terms/MainTerms";
import TermsKeyPoints from "@/components/terms/TermsKeyPoints";
import TermsRelatedPolicies from "@/components/terms/TermsRelatedPolicies";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Terms Of Service",
    "Review the Terms of Service for vendors on the SpaceMatch platform, outlining the rules and guidelines for using our services, including product listings, orders, payments, delivery, compliance, and more.",
    "/terms-of-services",
  );
}

const termsContentTable = [
  { id: "platform-access", name: "Platform Access" },
  { id: "products", name: "Products" },
  { id: "orders", name: "Product Orders" },
  { id: "delivery", name: "Delivery & Installation" },
  { id: "fees", name: "Fees & Payments" },
  { id: "tax", name: "Tax" },
  { id: "loyalty", name: "Loyalty Program" },
  { id: "compliance", name: "Compliance" },
  { id: "trademarks", name: "Trademarks" },
  { id: "liability", name: "Product Liability" },
  { id: "warranties", name: "Warranties" },
  { id: "termination", name: "Termination" },
  { id: "governing-law", name: "Governing Law" },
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
        title="Terms and Conditions"
        description="Please read these terms carefully before using the SpaceMatch platform. By accessing our services, you agree to be bound by these terms."
        updatedAt="Last Updated: January 1, 2025"
      />

      {/* Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Table of Contents */}
            <ContentTableSummary contents={termsContentTable} />

            {/* Main Content */}
            <MainTerms />
          </div>
        </div>
      </section>

      {/* Key Points */}
      <TermsKeyPoints />

      {/* Related Policies */}
      <TermsRelatedPolicies />
    </div>
    </>
  );
}
