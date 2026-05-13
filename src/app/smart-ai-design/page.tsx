export const dynamic = 'force-dynamic';
import type { Metadata } from "next";
import HeroSection from "@/components/ai-room-v2/HeroSection";
import IntroSection from "@/components/ai-room-v2/IntroSection";
import KeyAdvantagesSection from "@/components/ai-room-v2/KeyAdvantagesSection";
import HowItWorksSection from "@/components/ai-room-v2/HowItWorksSection";
import BeforeAfterSection from "@/components/ai-room-v2/BeforeAfterSection";
import TestimonialsSection from "@/components/ai-room-v2/TestimonialsSection";
import PartnersMarquee from "@/components/home/PartnersMarquee";
import AiRoomModal from "@/components/ai-room-v2/AiRoomModal";
import AiRoomInlineSection from "@/components/ai-room-v2/AiRoomInlineSection";

export const metadata: Metadata = {
  title: "Smart AI Design | SpaceMatch",
  description:
    "Upload a photo of any room. Select your preferred style. Get a photorealistic redesign with real furniture from SpaceMatch's verified catalogue — in under 60 seconds.",
};

export default function SmartAiDesignPage() {
  return (
    <main>
      <HeroSection />
      <IntroSection />
      <KeyAdvantagesSection />
      <HowItWorksSection />
      <AiRoomInlineSection />
      <BeforeAfterSection />
      <TestimonialsSection />
      <PartnersMarquee />
      <AiRoomModal />
    </main>
  );
}
