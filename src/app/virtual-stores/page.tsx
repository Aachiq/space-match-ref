export const revalidate = 3600;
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
      <div className="bg-gray-50">
        <div className="py-8 md:py-12 px-4">
          <div className="container-custom">
            <div className="text-center mb-8 md:mb-10">
              <h1 className="font-playfair text-3xl md:text-4xl font-semibold text-gray-900 mb-3 md:mb-4">
                Virtual Furniture Showroom Dubai
              </h1>
              <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
                Our 3D virtual showrooms take you from inspiration to purchase confidence. See exactly how each luxury piece performs inside a complete, composed Dubai interior.
              </p>
            </div>

            {/* Show Virtual Stores List*/}
            <VirtualStoresList stores={storesData} />
            <div className="pb-16 md:pb-20" />
          </div>
        </div>
      </div>
    </>
  );
}
