export const dynamic = 'force-dynamic';
import ContentTableSummary from "@/components/common/ContentTableSummary";
import HeroSection from "@/components/common/HeroSection";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import MainTerms from "@/components/terms/MainTerms";
import TermsKeyPoints from "@/components/terms/TermsKeyPoints";
import TermsRelatedPolicies from "@/components/terms/TermsRelatedPolicies";
import {
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Terms Of Service",
    "Review the Terms of Service for vendors on the SpaceMatch platform, outlining the rules and guidelines for using our services, including product listings, orders, payments, delivery, compliance, and more.",
    "/terms-of-service",
  );
}

const termsContentTable = [
  { id: "introduction", name: "Introduction" },
  { id: "about", name: "About SpaceMatch.ae" },
  { id: "user-accounts", name: "User Accounts" },
  { id: "orders-payments", name: "Orders and Payments" },
  { id: "product-information", name: "Product Information" },
  { id: "shipping-delivery", name: "Shipping and Delivery" },
  { id: "returns-refunds", name: "Returns and Refunds" },
  { id: "loyalty-program", name: "Loyalty Program" },
  { id: "platform-role", name: "Platform Role" },
  { id: "limitation-liability", name: "Limitation of Liability" },
  { id: "governing-law", name: "Governing Law" },
  { id: "changes", name: "Changes to Terms" },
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
          title="Terms and Conditions"
          description="Please read these terms carefully before using the SpaceMatch platform. By accessing our services, you agree to be bound by these terms."
          updatedAt="Last Updated: March 31, 2026"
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
