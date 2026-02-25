import FramerMotion from "@/components/common/FramerMotion";
import Link from "next/link";
import Image from "next/image";
import { generatePageMetadata } from "@/utils/seo";
import { Trophy, BotMessageSquare, ShieldCheck, Bot } from "lucide-react";
import LuxuryFavorites from "@/components/home/LuxuryFavorites";
import TrendingSection from "@/components/home/TrendingSection";
import PartnersMarquee from "@/components/home/PartnersMarquee";
import NewsletterBar from "@/components/home/NewsletterBar";
import { roomTypes } from "@/data";

export async function generateMetadata() {
  return generatePageMetadata(
    "Home | Marahb",
    "Discover Marahb, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.",
    "/",
  );
}

const whyValues = [
  {
    icon: Trophy,
    title: "Curated Luxury Brands",
    desc: "Handpicked, premium, and verified sellers offering only the finest pieces.",
  },
  {
    icon: Bot,
    title: "AI-Powered Experience",
    desc: "Advanced AI and augmented reality for intelligent, personalized discovery.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Trusted Payments",
    desc: "Fully protected and guaranteed transactions with every order.",
  },
  {
    icon: BotMessageSquare,
    title: "Dedicated Support Team",
    desc: "24/7 personalized assistance whenever you need it.",
  },
];

export default function RootPage() {
  const duplicatedRoomTypes = [...roomTypes, ...roomTypes];
  return (
    <div className="bg-white">

      {/* SECTION 1 — Hero */}
      <section className="relative w-full h-screen overflow-hidden">
        <video
          src="/videos/home hero video.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-end justify-center pb-[18vh]">
          <Link
            href="/category/all"
            className="border border-[#d6ac60] text-white px-10 py-4 text-sm font-medium uppercase tracking-[0.2em] hover:bg-[#d6ac60] hover:text-gray-900 transition-all duration-300"
          >
            Shop Now
          </Link>
        </div>
      </section>

      {/* SECTION 2 --- CATEGORIES SECTION --- */}
      <FramerMotion className="py-20 overflow-hidden bg-white">
          <div className="text-center mb-12 px-4">
              <h2 className="text-3xl md:text-5xl font-serif text-gray-800 mb-4">Our Categories</h2>
              <p className="text-gray-500 italic text-sm">Discover our curated collections</p>
          </div>

          {/* Slider Container */}
          <div className="relative flex">
              <div className="flex gap-6 animate-infinite-scroll whitespace-nowrap">
                  {duplicatedRoomTypes.map((cat, index) => (
                      <Link
                          key={`${cat.id}-${index}`}
                          href={`/${cat.slug}`}
                          className="w-[280px] md:w-[320px] flex-shrink-0 group cursor-pointer"
                      >
                          <div className="relative aspect-[4/5] overflow-hidden bg-gray-100">
                              <img
                                  src={cat.image}
                                  alt={cat.name}
                                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                              />
                          </div>
                          <h3 className="mt-4 text-center font-serif text-xl text-gray-800">
                              {cat.name}
                          </h3>
                      </Link>
                  ))}
              </div>
          </div>
      </FramerMotion>
      
      {/* SECTION 3 — Luxury Favorites */}
      <LuxuryFavorites />

      {/* SECTION 4 — Trending */}
      <TrendingSection />

      {/* SECTION 5 — Virtual Store */}
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900 mb-4">
              Virtual Showrooms
            </h2>
            <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
              Experience our furniture in immersive virtual environments. Step into luxury from anywhere.
            </p>
          </div>
          <div className="border border-gray-200 overflow-hidden">
            <iframe
              src="https://360-test-rho.vercel.app/4/"
              width="100%"
              height="500"
              allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen"
              className="block"
            />
          </div>
        </div>
      </section>

      {/* SECTION 6 — Why Shop With Us */}
      <section className="py-20 bg-[#faf9f7]">
        <div className="container-custom">
          <div className="text-center mb-14">
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
              Why Shop With Us
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {whyValues.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="text-center group">
                <div className="inline-flex items-center justify-center w-14 h-14 border border-[#d6ac60]/40 mb-5 group-hover:border-[#d6ac60] group-hover:bg-[#d6ac60]/5 transition-all duration-300">
                  <Icon className="w-6 h-6 text-[#d6ac60]" fill="currentColor" strokeWidth={0} />
                </div>
                <h3 className="font-semibold text-gray-900 text-sm tracking-wide uppercase mb-2">
                  {title}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 7 — Transform Your Space with AI */}
      <section className="pt-20 pb-8 bg-white">
        <div className="container-custom mb-12 text-center">
          <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
            Transform Your Space with AI
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 w-full">
          <div className="bg-[#111110] p-10 md:p-14 flex flex-col justify-center">
            <h3 className="font-playfair text-3xl md:text-4xl font-semibold text-[#d6ac60] leading-tight mb-6">
              Unleash Your Vision: Instant AI Room Transformation
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-8">
              Experience intelligent design. Upload your space, and our AI will expertly analyze,
              recommend the finest products and decor — the perfect, personalized interior tailored to your style.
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
      </section>

      {/* SECTION 8 — Our Partners */}
      <PartnersMarquee />

      {/* SECTION 9 — Closing CTA Video */}
      <section className="relative w-full overflow-hidden" style={{ height: "65vh" }}>
        <video
          src="/videos/home contact section video.mp4"
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="absolute inset-0 flex items-center justify-center">
          <Link
            href="/how-it-works"
            className="border border-[#d6ac60] text-white px-10 py-4 text-sm font-medium uppercase tracking-[0.2em] hover:bg-[#d6ac60] hover:text-gray-900 transition-all duration-300"
          >
            How to Work With Us
          </Link>
        </div>
      </section>

      {/* SECTION 10 — Newsletter Bar */}
      <NewsletterBar />

    </div>
  );
}
