export const dynamic = 'force-dynamic';
import { Mail, Phone } from "lucide-react";
import FramerMotion from "@/components/common/FramerMotion";
import FaqContent from "@/components/faq/FaqContent";
import { generatePageMetadata } from "@/utils/seo";
import { faqCategories, faqItems } from "@/data/faq";
import ContactCard from "@/components/faq/ContactCard";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import {
  generateOrganizationSchema,
  generateWebsiteSchema,
} from "@/utils/schema";

export async function generateMetadata() {
  return generatePageMetadata(
    "SpaceMatch FAQs | Luxury Furniture UAE",
    "Find answers to common questions about our products, ordering process, shipping, returns, and more. Our comprehensive FAQ page is designed to help you with all your inquiries and provide the information you need for a seamless shopping experience.",
    "/faq",
  );
}

export default function page() {
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="bg-white">
        <FaqContent faqCategories={faqCategories} faqItems={faqItems} />

        {/* Still Have Questions */}
        <section className="py-16 bg-gray-50">
          <div className="container-custom">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h2 className="font-serif text-3xl text-gray-900 mb-4">
                Still Have Questions?
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Our customer service team is here to help. Reach out to us
                through any of the following channels.
              </p>
            </FramerMotion>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <ContactCard
                icon={<Mail className="w-6 h-6 text-white" />}
                title="Email Us"
                description="Send us an email and we'll get back to you within 24 hours."
                contactInfo="contact@spacematch.ae"
              />

              <ContactCard
                icon={<Phone className="w-6 h-6 text-white" />}
                title="Call Us"
                description="Speak with our customer service team directly."
                contactInfo="+971 50 671 6344"
                openingDate="Mon-Fri: 9AM-6PM GST"
              />
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
