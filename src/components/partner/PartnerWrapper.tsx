"use client";
import ComingSoonOverlay from "@/components/ui/ComingSoonOverlay";
import { Briefcase, Globe, Shield } from "lucide-react";
import { sendNewsletterEmail } from "@/services/email";

export default function PartnerWrapper() {
   return (
    <ComingSoonOverlay
      emailService={(email) => sendNewsletterEmail({ email })}
      title="Become a Partner"
      subtitle="Coming Soon"
      description="A dedicated space for professionals, businesses, and trade clients. Discover how Spacematch partners with interior designers, developers, and hospitality groups to deliver luxury at scale."
      icon={Briefcase}
      features={[
        {
          icon: Shield,
          title: "Trade Program",
          desc: "Exclusive benefits for interior designers, architects, and trade professionals.",
        },
        {
          icon: Globe,
          title: "B2B Solutions",
          desc: "Tailored procurement solutions for hospitality, real estate, and commercial projects.",
        },
        {
          icon: Briefcase,
          title: "Dedicated Support",
          desc: "A professional account team that understands the demands of large-scale projects.",
        },
      ]}
      backgroundContent={
        <div className="p-12 max-w-3xl mx-auto space-y-8">
          <div className="h-12 bg-gray-200 rounded w-1/2" />
          <div className="space-y-3">
            <div className="h-4 bg-gray-200 rounded w-full" />
            <div className="h-4 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-4/6" />
          </div>
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-lg p-6 shadow-sm">
                <div className="h-8 w-8 bg-gray-200 rounded-full mb-4" />
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-full" />
              </div>
            ))}
          </div>
        </div>
      }
      notificationMessage="Be the first to access our professional trade program"
    />
  );
}
