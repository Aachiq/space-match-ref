export const dynamic = 'force-dynamic';
import HomeWrapper from "../../components/home/HomeWrapper";
import { generatePageMetadata } from "@/utils/seo";
import FramerMotion from "@/components/common/FramerMotion";
import { Star } from "lucide-react";
import { roomTypes } from "@/data/home";
import RoomTypeSwiper from "@/components/home/RoomTypeSwiper";
import { getAllProductsService } from "@/services/product.service";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Furniture",
    "Discover our curated selection of premium furniture pieces, each designed to transform your space into a sanctuary of style and comfort.",
    "/home",
  );
}

export const revalidate = 60; // ISR: regenerate page every 60 seconds

export default async function page() {
  const productsListResult = await getAllProductsService();
  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="min-h-screen bg-gray-50">
        {/* Hero Section */}
        <section className="relative py-20 bg-white">
          <div className="container-custom">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center max-w-4xl mx-auto"
            >
              <h1 className="font-serif text-4xl md:text-6xl text-gray-900 mb-6">
                Furniture Collections
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Discover our curated selection of premium furniture pieces, each
                designed to transform your space into a sanctuary of style and
                comfort.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex items-center text-gray-600">
                  <Star className="w-5 h-5 text-yellow-500 fill-current mr-2" />
                  <span className="font-medium">4.8 Average Rating</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
                <div className="text-gray-600">
                  <span className="font-medium">
                    {roomTypes.length}+ Categories
                  </span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
                <div className="text-gray-600">
                  <span className="font-medium">Free Delivery</span>
                </div>
              </div>
            </FramerMotion>
          </div>
        </section>

        {/* Shop by Category - Horizontal Slider from HomePage */}
        <section className="py-16 bg-gray-50">
          <div className="container-custom">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="font-serif text-3xl md:text-4xl mb-4">
                Shop by Category
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Discover our carefully curated collections designed for every
                space in your home
              </p>
            </FramerMotion>

            {/* call swiper component */}
            <RoomTypeSwiper />
          </div>
        </section>

        {/* Call Client Wrapper */}
        <HomeWrapper initialProductsList={productsListResult?.data || []} />
      </div>
    </>
  );
}
