export const dynamic = 'force-dynamic';
import Link from "next/link";
import { generatePageMetadata } from "@/utils/seo";
import LuxuryFavorites from "@/components/home/LuxuryFavorites";
import TrendingSection from "@/components/home/TrendingSection";
import PartnersMarquee from "@/components/home/PartnersMarquee";
import NewsletterBar from "@/components/home/NewsletterBar";
import CategoriesSlider from "@/components/home/CategoriesSlider";
import { roomTypes } from "@/data";
import ShopWithUs from "@/components/home/ShopWithUs";
import HeroShopNowLink from "@/components/home/HeroShopNowLink";
import HeroVideo from "@/components/home/HeroVideo";
import LazyIframe from "@/components/home/LazyIframe";
import SchemaMarkup from "@/components/common/SchemaMarkup";
import { generateOrganizationSchema, generateWebsiteSchema } from "@/utils/schema";

export async function generateMetadata() {
  return generatePageMetadata(
    "Luxury Furniture Dubai & UAE | SpaceMatch",
    "Discover Spacematch, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.",
    "/",
  );
}

export default function RootPage() {

  const isMobile =
  typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <>
    {/* Viewport-aware preload of hero video poster (LCP). React 19 hoists into <head>. */}
    <link
      rel="preload"
      as="image"
      href="/videos/poster_1.webp"
      fetchPriority="high"
      media="(min-width: 768px)"
    />
    <link
      rel="preload"
      as="image"
      href="/videos/poster_mobile.webp"
      fetchPriority="high"
      media="(max-width: 767px)"
    />
    <SchemaMarkup
        schema={[generateOrganizationSchema(), generateWebsiteSchema()]}
      />
    <div className="bg-white">
      {/* Hidden H1 for SEO */}
      <h1 className="sr-only">Luxury Furniture for Elegant Modern Living</h1>

      {/* SECTION 1 Hero */}
      <section className="relative w-full h-[45vh] md:h-[60vh] lg:h-[80vh] overflow-hidden">
        <HeroVideo />
        <div className="absolute bottom-8 left-0 right-0 flex justify-center md:bottom-[30%]">
          <HeroShopNowLink />
        </div>
      </section>

      {/* SECTION 2 --- CATEGORIES SECTION --- */}
      <section className="py-8 md:py-14 overflow-hidden bg-white">
        <div className="text-center mb-6 md:mb-12 px-4">
          <h2 className="text-2xl md:text-5xl font-serif text-gray-800 mb-2 md:mb-4">
            Our Categories
          </h2>
          <p className="text-gray-500 italic text-sm">
            Discover our curated collections
          </p>
        </div>

        <CategoriesSlider categories={roomTypes} />
      </section>

      {/* SECTION 3 Luxury Favorites */}
      <LuxuryFavorites />

      {/* SECTION 4 Trending */}
      <TrendingSection />

      {/* SECTION 5 Virtual Store */}
      <section className="py-8 md:py-14 bg-white">
        <div className="container-custom">
          <div className="text-center mb-6 md:mb-12">
            <h2 className="font-playfair text-3xl md:text-5xl font-semibold text-gray-900 mb-3 md:mb-4">
              Virtual Showrooms
            </h2>
            <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
              Step into curated luxury where distinctive furniture and refined
              accessories define elevated living today with style.
            </p>
          </div>
          <div className="border border-gray-200 overflow-hidden">
            <LazyIframe
              src="https://360-test-rho.vercel.app/3/"
              title="SpaceMatch Virtual Showroom"
              height={500}
              allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
            />
          </div>
        </div>
      </section>

      {/* SECTION 6 Why Shop With Us */}
      <ShopWithUs />

      {/* SECTION 7 Transform Your Space with AI */}
      {/* <section className="pt-20 bg-white">
        <div className="container-custom mb-12 text-center">
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
            Transform Your Space with AI
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 w-full min-h-[520px]">
          <div className="bg-[#111110] p-10 md:p-16 lg:p-20 flex flex-col justify-center">
            <h3 className="font-playfair text-3xl md:text-4xl font-semibold text-[#d6ac60] leading-tight mb-6">
              Unleash Your Vision: Instant AI Room Transformation
            </h3>
            <p className="text-gray-400 text-sm md:text-[22px] leading-relaxed mb-14">
              Experience intelligent design. Upload your space, and our AI will
              expertly analyze, recommend the finest products and decor, the
              perfect, personalized interior tailored to your style.
            </p>
            <Link
              href="/category/all"
              className="self-start border border-[#d6ac60] text-white px-8 py-3 text-sm font-medium uppercase tracking-widest hover:bg-[#d6ac60] hover:text-gray-900 transition-all duration-300"
            >
              Design Your Space Now
            </Link>
          </div>
          <div className="relative min-h-[320px] md:min-h-0">
            <Image
              src="https://resources.spacely.ai/content/images/size/w1200/2025/05/Marketing-Chat-Living-Room-Color-CTA.png"
              alt="AI Room Design"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          </div>
        </div>
      </section> */}

      {/* SECTION 8 Our Partners */}
      <PartnersMarquee />

      {/* SECTION 9 Closing CTA Video */}
      <section
        className="relative w-full overflow-hidden"
        style={{ height: "65vh" }}
      >
        <video
          src="/videos/demo_2.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          preload="none"
          poster="/videos/poster_2.webp"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Link
            href="/about-us"
            className="border border-[#d6ac60] text-white px-10 py-4 text-sm font-medium uppercase tracking-[0.2em] hover:bg-[#d6ac60] hover:text-gray-900 transition-all duration-300"
          >
            How to Work With Us
          </Link>
        </div>
      </section>

      {/* SECTION 10 Newsletter Bar */}
      <NewsletterBar />
    </div>
    </>
  );
}
