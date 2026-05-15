export const dynamic = 'force-dynamic';
import { Award, TrendingUp, Star } from "lucide-react";
import Link from "next/link";
import BestsellersPageContent from "@/components/bestSellers/BestsellersPageContent";
import FramerMotion from "@/components/common/FramerMotion";
import { getBestsellersPageService } from "@/services/product.service";
import { generatePageMetadata } from "@/utils/seo";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { Suspense } from "react";
import CategoryPageSkeleton from "@/components/category/CategoryPageSkeleton";
import NewsletterBar from "@/components/home/NewsletterBar";

interface IBestsellersPageParams {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Best Sellers",
    "Explore our most popular and best-selling furniture pieces, loved by customers and proven by sales. Discover the items that have won hearts and found homes across the UAE.",
    "/category/bestsellers",
    "noindex, nofollow",
  );
}

export default async function page({ searchParams }: IBestsellersPageParams) {
  const queryParams = searchParams ? await searchParams : undefined;
  const bestsellersData = await getBestsellersPageService(queryParams);

  const totalBestsellers =
    bestsellersData?.meta?.statistics?.total_bestsellers ??
    bestsellersData?.meta?.total ??
    bestsellersData?.data?.length ??
    0;
  const totalFills = bestsellersData?.meta?.statistics?.total_fills ?? 0;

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
              <div className="flex items-center justify-center mb-6">
                {/* <Award className="w-8 h-8 text-yellow-500 mr-3" /> */}
                <h1 className="font-serif text-4xl md:text-6xl text-gray-900">
                  Best Sellers
                </h1>
                {/* <Award className="w-8 h-8 text-yellow-500 ml-3" /> */}
              </div>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Discover our most popular furniture pieces, loved by customers and proven by sales.
                These are the items that have won hearts and found homes across the UAE.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <div className="flex items-center text-gray-600">
                  <TrendingUp className="w-5 h-5 text-green-500 mr-2" />
                  <span className="font-medium">Top Ranked</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
                <div className="flex items-center text-gray-600">
                  <Star className="w-5 h-5 text-yellow-500 fill-current mr-2" />
                  <span className="font-medium">Customer Favorites</span>
                </div>
                <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
                <div className="text-gray-600">
                  <span className="font-medium">Proven Quality</span>
                </div>
              </div>
            </FramerMotion>
          </div>
        </section>

        {/* Stats derived from API response */}
        {/* <section className="py-12 bg-gradient-to-r from-gray-900 to-gray-800 text-white">
          <div className="container-custom">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              <FramerMotion initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
                <div className="text-3xl font-bold mb-2">{totalBestsellers.toLocaleString()}</div>
                <div className="text-gray-300">Bestsellers</div>
              </FramerMotion>
              <FramerMotion initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
                <div className="text-3xl font-bold mb-2">{totalFills > 0 ? totalFills.toLocaleString() : "—"}</div>
                <div className="text-gray-300">{totalFills > 0 ? "Curated Picks" : "Top Selections"}</div>
              </FramerMotion>
              <FramerMotion initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
                <div className="text-3xl font-bold mb-2">Free</div>
                <div className="text-gray-300">Delivery Available</div>
              </FramerMotion>
            </div>
          </div>
        </section> */}

        {/* Products + Filters */}
        <Suspense fallback={<CategoryPageSkeleton showTitle={false} />}>
          <BestsellersPageContent
            productsByCategory={bestsellersData?.data}
            meta={bestsellersData?.meta}
          />
        </Suspense>

        {/* Newsletter */}
        <NewsletterBar />

        {/* Call to Action */}
        <section className="py-16 bg-white">
          <div className="container-custom">
            <FramerMotion
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto"
            >
              <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">
                Looking for Something New?
              </h2>
              <p className="text-gray-600 text-lg mb-8">
                Explore our latest arrivals or browse the full collection to find pieces
                that perfectly complement your space.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/new"
                  className="bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
                >
                  New Arrivals
                </Link>
                <Link
                  href="/category/all"
                  className="border border-black text-black px-8 py-4 font-medium hover:bg-black hover:text-white transition-colors uppercase tracking-wide"
                >
                  Browse All Furniture
                </Link>
              </div>
            </FramerMotion>
          </div>
        </section>
      </div>
    </>
  );
}