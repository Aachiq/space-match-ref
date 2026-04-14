"use client";

import { Inter } from "next/font/google";
import { ConsultationModalProvider } from "@/components/projects/ConsultationModalContext";
import ConsultationModal from "@/components/projects/ConsultationModal";
import HeroSection from "@/components/projects/HeroSection";
import AboutSection from "@/components/projects/AboutSection";
import CategoriesSection from "@/components/projects/CategoriesSection";
import CompletedProjectsSection from "@/components/projects/CompletedProjectsSection";
import ProcessSection from "@/components/projects/ProcessSection";
import PartnersSection from "@/components/projects/PartnersSection";
import TestimonialsSection from "@/components/projects/TestimonialsSection";
import CTASection from "@/components/projects/CTASection";
import ProjectsFooter from "@/components/projects/ProjectsFooter";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

export default function ProjectsPage() {
  return (
    <ConsultationModalProvider>
      <div className={`${inter.variable}`} style={{ fontFamily: "var(--font-inter), sans-serif" }}>
        <HeroSection />
        <AboutSection />
        <CategoriesSection />
        <CompletedProjectsSection />
        <ProcessSection />
        <PartnersSection />
        <TestimonialsSection />
        <CTASection />
        <ProjectsFooter />
        <ConsultationModal />

        <style jsx global>{`
          .projects-heading-italic {
            position: relative;
            display: inline-block;
          }
          .projects-heading-italic::after {
            content: '';
            position: absolute;
            bottom: 2px;
            left: 0;
            width: 0;
            height: 2px;
            background-color: #c9a96e;
            animation: goldUnderlineDraw 1.2s ease-out 0.8s forwards;
          }
          @keyframes goldUnderlineDraw {
            to { width: 100%; }
          }
        `}</style>
      </div>
    </ConsultationModalProvider>
  );
}
