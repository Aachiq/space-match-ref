export const dynamic = 'force-dynamic';
import HeroSection from "@/components/common/HeroSection";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import DeliveryProcess from "@/components/shipping/DeliveryProcess";
import ShippingDeliveryTimeFrames from "@/components/shipping/DeliveryTimeFrames";
import ShippingContact from "@/components/shipping/ShippingContact";
import ShippingCosts from "@/components/shipping/ShippingCosts";
import ShippingFaq from "@/components/shipping/ShippingFaq";
import ShippingImportantInfo from "@/components/shipping/ShippingImportantInfo";
import ShippingMethods from "@/components/shipping/ShippingMethods";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Shipping & Delivery",
    "Discover everything you need to know about our shipping and delivery services. From shipping methods and costs to delivery timeframes and processes, we ensure a smooth experience for your orders at SpaceMatch.",
    "/shipping-delivery",
  );
}

export default function page() {
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="bg-white">
        {/* Hero Section */}
        <HeroSection
          title="Shipping & Delivery"
          description="Information about our shipping methods, delivery timeframes, and what to expect when your order arrives."
          updatedAt="Last Updated: July 1, 2025"
        />

        {/* Shipping Methods */}
        <ShippingMethods />

        {/* Delivery Timeframes */}
        <ShippingDeliveryTimeFrames />

        {/* Shipping Costs */}
        <ShippingCosts />

        {/* Delivery Process */}
        <DeliveryProcess />

        {/* Important Information */}
        <ShippingImportantInfo />

        {/* FAQ */}
        <ShippingFaq />

        {/* Contact */}
        <ShippingContact />
      </div>
    </>
  );
}
