import Hero from "@/components/common/Hero";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LuxuryProductGrid from "@/components/home/LuxuryProductGrid";
import FramerMotion from "@/components/common/FramerMotion";
import NewsLetter from "@/components/home/NewsLetter";
import { seasonalCollections } from "@/data";
import { generatePageMetadata } from "@/utils/seo";
import { getBestSellersProductsService } from "@/services/product.service";
import RoomTypeSwiper from "@/components/home/RoomTypeSwiper";
import Image from "next/image";

export async function generateMetadata() {

  return generatePageMetadata(
    "Home | Marahb",
    "Discover Marahb, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.",
    "/",
  );
}

export default async function RootPage() {

  let bestSellerProducts;
  try {
    bestSellerProducts = await getBestSellersProductsService();
  } catch {
    bestSellerProducts = { data: [] };
  }
  return (
    <div className="bg-white">
      <Hero />
      {/* Room Types Categories - Horizontal Slider */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover our carefully curated collections designed for every space in your home
            </p>
          </FramerMotion>

          <RoomTypeSwiper />
        </div>
      </section>

      {/* Best Sellers */}
      <section className="py-16 bg-gray-50">
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <h2 className="font-serif text-3xl md:text-4xl mb-2">Best Sellers</h2>
              <p className="text-gray-600">Our most coveted pieces</p>
            </div>
            <Link
              href="/category/all"
              className="hidden md:flex items-center text-gray-600 hover:text-black transition-colors font-medium"
            >
              View All
              <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </FramerMotion>

          {/* Grille de produits style Louis Vuitton */}
          <LuxuryProductGrid bestSellerProds={bestSellerProducts.data} />
        </div>
      </section>

      {/* Majlis Feature */}
      <section className="relative py-24 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(https://images.pexels.com/photos/1080696/pexels-photo-1080696.jpeg?auto=compress&cs=tinysrgb&w=1920&h=1080)' }}
        >
          <div className="absolute inset-0 bg-black/40" />
        </div>

        <div className="relative z-10 container-custom text-center text-white">
          <FramerMotion
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <h2 className="font-serif text-4xl md:text-5xl mb-6">
              Create the Perfect
              <br />
              <span style={{ color: '#EED8C1' }}>Gathering Space</span>
            </h2>
            <p className="text-xl mb-8 text-white/90">
              Transform your home into a sanctuary of hospitality with our exclusive Majlis collection.
              Where tradition meets contemporary luxury.
            </p>
            <Link
              href="/category/living-room"
              style={{ backgroundColor: '#EED8C1' }}
              className="inline-flex items-center hover:opacity-90 text-gray-800 px-8 py-4 font-medium transition-all duration-300 uppercase tracking-wide"
            >
              Shop Majlis Collection
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </FramerMotion>
        </div>
      </section>

      {/* Seasonal Collection Grid */}
      <section className="py-16" style={{ backgroundColor: '#FAF6E7' }}>
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl mb-4 text-gray-800">Seasonal Collections</h2>
            <p className="text-gray-700 max-w-2xl mx-auto">
              Discover our carefully curated seasonal selections designed to refresh and inspire your living spaces
            </p>
          </FramerMotion>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {seasonalCollections.map((collection, index) => (
              <FramerMotion
                key={collection.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group cursor-pointer"
              >
                <Link href={`/category/${collection.id}`}>
                  <div className="relative aspect-[3/4] overflow-hidden rounded-lg mb-4">
                    <Image
                      src={collection.image}
                      alt={collection.name}
                      width={384}
                      height={512}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/30 transition-all duration-300" />
                    <div className="absolute bottom-6 left-6 text-white">
                      <h3 className="font-serif text-2xl mb-2 text-white font-bold">{collection.name}</h3>
                      <p className="text-white/80 mb-4">{collection.description}</p>
                      <div className="flex items-center text-sm font-medium">
                        <span>Explore Collection</span>
                        <ArrowRight className="w-4 h-4 ml-2 transition-transform duration-300 group-hover:translate-x-1" />
                      </div>
                    </div>
                  </div>
                </Link>
              </FramerMotion>
            ))}
          </div>
        </div>
      </section>

      {/* Virtual Showrooms */}
      <section className="py-16 bg-white">
        <div className="container-custom">
          <FramerMotion
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="font-serif text-3xl md:text-4xl mb-4">Virtual Showrooms</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Experience our furniture in immersive virtual environments. Step into luxury from anywhere.
            </p>
          </FramerMotion>


          <iframe
            src="https://360-test-rho.vercel.app/4/"
            width="100%"
            height="500"
            allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
          ></iframe>
        </div>
      </section>

      {/* Newsletter */}
      <NewsLetter />

    </div>
  );
}
