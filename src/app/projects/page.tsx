import { ConsultationModalProvider } from "@/components/projects/ConsultationModalContext";
import { PartnerModalProvider } from "@/components/projects/PartnerModalContext";
import HeroSection from "@/components/projects/HeroSection";
import AboutSection from "@/components/projects/AboutSection";
import CategoriesSection from "@/components/projects/CategoriesSection";
import CompletedProjectsSection from "@/components/projects/CompletedProjectsSection";
import ProcessSection from "@/components/projects/ProcessSection";
import PartnersSection from "@/components/projects/PartnersSection";
import CTASection from "@/components/projects/CTASection";
import ConsultationModalPortal from "@/components/projects/ConsultationModalPortal";
import PartnerModalPortal from "@/components/projects/PartnerModalPortal";
import TestimonialsSectionLazy from "@/components/projects/TestimonialsSectionLazy";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {

  return generatePageMetadata(
    "SpaceMatch | Projects",
    "Explore our portfolio of bespoke interior design projects across the Gulf region. SpaceMatch.ae connects you with vetted designers and premium vendors for turnkey luxury interiors.",
    "/projects",
  );
}

export default function ProjectsPage() {
  return (
    <ConsultationModalProvider>
      <PartnerModalProvider>
        <div className="projects-page">
          <HeroSection />
          <AboutSection />
          <CategoriesSection />
          <CompletedProjectsSection />
          <ProcessSection />
          <PartnersSection />
          <TestimonialsSectionLazy />
          <CTASection />
          <ConsultationModalPortal />
          <PartnerModalPortal />
        </div>
      </PartnerModalProvider>
    </ConsultationModalProvider>
  );
}
