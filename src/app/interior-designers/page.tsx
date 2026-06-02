import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";
import HeroInteriorDesign from "@/components/interior-design/HeroInteriorDesign";
import MarqueSection from "@/components/interior-design/MarqueSection";
import AboutSection from "@/components/interior-design/AboutSection";
import BenefitsSection from "@/components/interior-design/BenefitsSection";
import ProcessSection from "@/components/interior-design/ProcessSection";
import ProfileSection from "@/components/interior-design/ProfileSection";
import ApplySection from "@/components/interior-design/ApplySection";

export const revalidate = 3600;

export async function generateMetadata() {
  return generatePageMetadata(
    "SpaceMatch — For Interior Designers | Dubai",
    "Apply to join SpaceMatch's curated network of elite interior designers in the UAE. Access premium clients, luxury projects, and tools to grow your business.",
    "/interior-designers",
  );
}

export default function InteriorDesignersPage() {
  return (
    <>
      <SchemaMarkup
        schema={[
          generateOrganizationSchema(),
          generateWebsiteSchema(),
        ]}
      />
      <main className="overflow-x-hidden font-playfair text-[#1a1a2e] bg-white antialiased">
        <HeroInteriorDesign scrollValue1="apply" scrollValue2="about" />
        <MarqueSection />
        <AboutSection />
        <BenefitsSection />
        <ProcessSection />
        <ProfileSection scrollValue="apply" />
        <ApplySection />
      </main>
    </>
  );
}
