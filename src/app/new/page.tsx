import { Clock, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import NewArrivalProducts from "@/components/newArrivals/NewArrivalProducts";
import FramerMotion from "@/components/common/FramerMotion";
import { getNewArrivalsService } from "@/services/newArrivals.service";
import { generatePageMetadata } from "@/utils/seo";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";
import SchemaMarkup from "@/components/common/SchemaMarkup";

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | New Arrivals",
    "Explore the latest additions to our luxury furniture collection. Discover new designs, premium quality, and limited stock items to elevate your living spaces with elegance and style.",
    "/new",
  );
}

export default async function page() {

  // fetch data as SSR
  const arrivalProductsData = await getNewArrivalsService();
  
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
              <Sparkles className="w-8 h-8 text-yellow-500 mr-3" />
              <h1 className="font-serif text-4xl md:text-6xl text-gray-900">
                New Arrivals
              </h1>
              <Sparkles className="w-8 h-8 text-yellow-500 ml-3" />
            </div>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Discover the latest additions to our collection. Fresh designs and innovative pieces 
              that define contemporary luxury living.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="flex items-center text-gray-600">
                <Clock className="w-5 h-5 text-green-500 mr-2" />
                <span className="font-medium">Just Added</span>
              </div>
              <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
              <div className="flex items-center text-gray-600">
                <Star className="w-5 h-5 text-yellow-500 fill-current mr-2" />
                <span className="font-medium">Premium Quality</span>
              </div>
              <div className="hidden sm:block w-1 h-1 bg-gray-400 rounded-full" />
              <div className="text-gray-600">
                <span className="font-medium">Limited Stock</span>
              </div>
            </div>
          </FramerMotion>
        </div>
      </section>

      {/* call client content */}
      <NewArrivalProducts newArrivals={arrivalProductsData} />

      {/* Newsletter Signup STATIC */}
      <section className="py-16" style={{ backgroundColor: '#FAF6E7' }}>
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">
              Stay Updated
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Be the first to know about our latest arrivals, exclusive offers, and design inspiration. 
              Join our community of style enthusiasts.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-black"
              />
              <button className="bg-black text-white px-6 py-3 font-medium hover:bg-gray-900 transition-colors whitespace-nowrap">
                Subscribe
              </button>
            </div>
          </FramerMotion>
        </div>
      </section>

      {/* Call to Action STATIC*/}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="font-serif text-3xl md:text-4xl text-gray-900 mb-6">
              Need Design Inspiration?
            </h2>
            <p className="text-gray-600 text-lg mb-8">
              Explore our virtual showrooms or speak with our design experts to see how 
              these new pieces can transform your space.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/virtual-stores"
                className="bg-black text-white px-8 py-4 font-medium hover:bg-gray-900 transition-colors uppercase tracking-wide"
              >
                Virtual Showrooms
              </Link>
              <Link
                href="/furniture"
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
  )
}
