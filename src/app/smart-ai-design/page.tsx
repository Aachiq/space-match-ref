export const dynamic = 'force-dynamic';
import HeroSection from "@/components/ai-room-v2/HeroSection";
import IntroSection from "@/components/ai-room-v2/IntroSection";
import KeyAdvantagesSection from "@/components/ai-room-v2/KeyAdvantagesSection";
import HowItWorksSection from "@/components/ai-room-v2/HowItWorksSection";
import BeforeAfterSection from "@/components/ai-room-v2/BeforeAfterSection";
import TestimonialsSection from "@/components/ai-room-v2/TestimonialsSection";
import PartnersSection from "@/components/common/PartnersSection";
import AiRoomInlineSection from "@/components/ai-room-v2/AiRoomInlineSection";
import { generatePageMetadata } from "@/utils/seo";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";

export async function generateMetadata() {
  return generatePageMetadata(
    "Smart AI Design | SpaceMatch",
    "Upload a photo of any room. Select your preferred style. Get a photorealistic redesign with real furniture from SpaceMatch's verified catalogue — in under 60 seconds.",
    "/smart-ai-design"
  );
}
export default function SmartAiDesignPage() {
  return (
    <>
      <SchemaMarkup
        schema={[
          generateOrganizationSchema(),
          generateWebsiteSchema(),
        ]}
      />
      <main>
        <HeroSection />
        <IntroSection />
        <KeyAdvantagesSection />
        <HowItWorksSection />
        <AiRoomInlineSection />
        <BeforeAfterSection />
        <TestimonialsSection />
        <PartnersSection />
      </main>
    </>
  );
}
