import BestSellersContent from "@/components/bestSellers/BestSellersContent";
import FramerMotion from "@/components/common/FramerMotion";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { getBestSellersCategoriesService } from "@/services/category.service";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | Best Sellers",
    "Discover our most popular and best-selling furniture pieces, loved by customers and proven by sales. These are the items that have won hearts and found homes across the UAE.",
    "/bestsellers",
    undefined,
    "/spacematch.png",
  );
}

export default async function page() {
  const bestSellersData = await getBestSellersCategoriesService();

  return (
    <>
     <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
    <div className="py-12 bg-primary-50">
      <div className="container-custom">
        {/* Title */}
        <FramerMotion
          className="text-center mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="font-hatton text-4xl md:text-5xl mb-4">
            Bestsellers
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover our most popular and best-selling furniture pieces, loved by customers and proven by sales. These are the items that have won hearts and found homes across the UAE.
          </p>
        </FramerMotion>

        <BestSellersContent bestSellersCategory={bestSellersData?.data} />

      </div>
    </div>
    </>
  )
}
