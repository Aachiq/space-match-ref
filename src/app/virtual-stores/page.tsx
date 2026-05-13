export const dynamic = 'force-dynamic';
import FramerMotion from "@/components/common/FramerMotion";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import VirtualStoresList from "@/components/virtual-stores/VirtualStoresList";
import { getVirtualStoresService } from "@/services/virtualStore.service";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Virtual Furniture Showroom UAE | Explore Luxury 3D Interiors | SpaceMatch",
    "Explore SpaceMatch immersive digital platform for luxury furniture in the UAE. Discover a curated selection of premium pieces presented inside 360° virtual showrooms, where refined aesthetics, smart technology, and a realistic shopping journey come together.",
    "/virtual-stores",
  );
}

export default async function page() {
  // fetch virtual stores data
  const storesData = await getVirtualStoresService();

  return (
    <>
      <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
      <div className="min-h-screen bg-gray-50 relative">
        <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
          <div className="container-custom">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <h1 className="font-serif text-4xl md:text-5xl mb-4 text-gray-900">
                Virtual Furniture Showroom Dubai
              </h1>
              <h2 className="text-gray-600 max-w-2xl mx-auto">
                Our 3D virtual showrooms take you from inspiration to purchase confidence , see exactly how each luxury piece performs inside a complete, composed Dubai interior.
              </h2>
            </FramerMotion>

            {/* Show Virtual Stores List*/}
            <VirtualStoresList stores={storesData} />
          </div>
        </div>
      </div>
    </>
  );
}
