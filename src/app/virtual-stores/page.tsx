import FramerMotion from "@/components/common/FramerMotion";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import VirtualStoresList from "@/components/virtual-stores/VirtualStoresList";
import { getVirtualStoresService } from "@/services/virtualStore.service";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Virtual Store List: SpaceMatch Online Store Dubai & UAE",
    "Explore virtual stores at Spacematch, featuring immersive 3D environments where you can browse and visualize our luxury furniture collections.",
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
                Virtual Showrooms
              </h1>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Experience our furniture collections in immersive virtual
                environments. Browse different styles and visualize how our pieces
                work together in realistic settings.
              </p>
            </FramerMotion>

            {/* Show Virtual Stores List*/}
            <VirtualStoresList stores={storesData} />
          </div>
        </div>
      </div>
    </>
  );
}
