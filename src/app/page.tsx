import Link from "next/link";
import Image from "next/image";
import { generatePageMetadata } from "@/utils/seo";
import { Trophy, Bot, ShieldCheck, MessageCircle } from "lucide-react";
import LuxuryFavorites from "@/components/home/LuxuryFavorites";
import TrendingSection from "@/components/home/TrendingSection";
import PartnersMarquee from "@/components/home/PartnersMarquee";
import NewsletterBar from "@/components/home/NewsletterBar";

export async function generateMetadata() {
  return generatePageMetadata(
    "Home | Marahb",
    "Discover Marahb, your premier destination for luxury furniture and home decor. Explore our curated collections, seasonal selections, and exclusive virtual showrooms to transform your living spaces with elegance and style.",
    "/",
  );
}

const categories = [
  { label: "Living Room", slug: "living-room", image: "https://images.unsplash.com/photo-1631679706909-1844bbd07221?q=80&w=1092&auto=format&fit=crop" },
  { label: "Bedroom", slug: "bedroom", image: "https://images.unsplash.com/photo-1615874959474-d609969a20ed?q=80&w=880&auto=format&fit=crop" },
  { label: "Dining Room", slug: "dining-room", image: "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=1632&auto=format&fit=crop" },
  { label: "Office", slug: "office", image: "https://images.unsplash.com/photo-1497215728101-856f4ea42174?q=80&w=1170&auto=format&fit=crop" },
  { label: "Kitchen", slug: "kitchen", image: "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=1568&auto=format&fit=crop" },
  { label: "Entryway", slug: "entryway", image: "https://images.unsplash.com/photo-1600494448868-9fbd1ac2d9f5?q=80&w=1074&auto=format&fit=crop" },
  { label: "Outdoor", slug: "outdoor", image: "https://images.unsplash.com/photo-1467385829985-2b0fb82b5193?q=80&w=1171&auto=format&fit=crop" },
  { label: "Toilet", slug: "toilet", image: "https://images.unsplash.com/photo-1631889993959-41b4e9c6e3c5?q=80&w=1074&auto=format&fit=crop" },
];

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
    icon: MessageCircle,
    title: "Dedicated Support Team",
    desc: "24/7 personalized assistance whenever you need it.",
  },
];

export default function RootPage() {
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

      {/* SECTION 2 — Our Categories */}
      <section className="py-20 bg-[#faf9f7]">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900 mb-4">
              Our Categories
            </h2>
            <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
              Discover our curated collections across all your favourite brands
            </p>
          </div>

          <div className="overflow-x-auto pb-4 -mx-4 px-4">
            <div className="flex gap-4" style={{ width: "max-content" }}>
              {categories.map((cat) => (
                <Link
                  key={cat.slug}
                  href={`/category/${cat.slug}`}
                  className="group relative block flex-shrink-0 w-56 md:w-64 aspect-[3/4] overflow-hidden bg-gray-100"
                >
                  <Image
                    src={cat.image}
                    alt={cat.label}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                    sizes="256px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-white font-medium text-sm tracking-wide uppercase group-hover:text-[#d6ac60] transition-colors duration-200">
                      {cat.label}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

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
                  <Icon className="w-6 h-6 text-[#d6ac60]" strokeWidth={1.5} />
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
      <section className="py-20 bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <h2 className="font-playfair text-4xl md:text-5xl font-semibold text-gray-900">
              Transform Your Space with AI
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 border border-gray-200 overflow-hidden">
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
