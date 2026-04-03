import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import HeroSection from "@/components/about-us/HeroSection";
import IntroSection from "@/components/about-us/IntroSection";
import DubaiSection from "@/components/about-us/DubaiSection";
import ServicesSection from "@/components/about-us/ServicesSection";
import StatementSection from "@/components/about-us/StatementSection";
import CtaSplitSection from "@/components/about-us/CtaSplitSection";
import ValuesSection from "@/components/about-us/ValuesSection";
import FinalCtaSection from "@/components/about-us/FinalCtaSection";

export async function generateMetadata() {
  return generatePageMetadata(
    "About Spacematch | Luxury Furniture & Interior Solutions Dubai",
    "Discover the Spacematch story — a luxury furniture and interior design platform rooted in Dubai. From curated collections and AI design tools to bespoke projects and expert execution, we deliver exceptional spaces across the UAE.",
    "/about-us",
  );
}

export default function AboutUsPage() {
  return (
    <>
      <SchemaMarkup
        schema={[
          generateOrganizationSchema(), 
          generateWebsiteSchema()
        ]}
      />
      <main className="overflow-x-hidden">
        <HeroSection />
        <IntroSection />
        <DubaiSection />
        <ServicesSection />
        <StatementSection />
        <CtaSplitSection />
        <ValuesSection />
        <FinalCtaSection />
      </main>
    </>
  );
}
