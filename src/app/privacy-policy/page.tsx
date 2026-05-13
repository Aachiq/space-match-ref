export const dynamic = 'force-dynamic';
import ContentTableSummary from "@/components/common/ContentTableSummary";
import HeroSection from "@/components/common/HeroSection";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import MainPrivacy from "@/components/privacy/MainPrivacy";
import PrivacyCommitment from "@/components/privacy/PrivacyCommitment";
import RelatedPolicies from "@/components/privacy/RelatedPolicies";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | Privacy Policy",
    "Read our comprehensive Privacy Policy to understand how we collect, use, and protect your personal information. Your privacy is our priority at Spacematch.",
    "/privacy-policy",
  );
}

const contentTable = [
  { id: "introduction", name: "Introduction" },
  { id: "information-collection", name: "Information We Collect" },
  { id: "information-use", name: "How We Use Your Information" },
  { id: "information-sharing", name: "Sharing of Information" },
  { id: "data-security", name: "Data Storage and Security" },
  { id: "data-retention", name: "Data Retention" },
  { id: "your-rights", name: "Your Rights" },
  { id: "cookies", name: "Cookies and Tracking" },
  { id: "international-transfers", name: "International Data Transfers" },
  { id: "marketing", name: "Marketing Communications" },
  { id: "third-party-links", name: "Third-Party Links" },
  { id: "changes", name: "Updates to This Policy" },
  { id: "contact", name: "Contact Us" }
]

export default function page() {
  return (
    <>
    <SchemaMarkup
            schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
        />
    <div className="bg-white">
      {/* Hero Section */}
      <HeroSection
        title='Privacy Policy'
        description='Your privacy is important to us. This policy outlines how we collect, use, and protect your personal information.'
        updatedAt='Last Updated: March 31, 2026'
      />
      {/* Policy Content */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Table of Contents Sidebar */}
            <ContentTableSummary
              contents={contentTable}
            />

            {/* Main Content */}
            <div className="lg:col-span-3">
              <MainPrivacy />
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Commitment */}
      <PrivacyCommitment />

      {/* Related Policies */}
      <RelatedPolicies />
    </div>
    </>
  );
}
