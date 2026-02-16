import Hero from "@/components/common/Hero";
import CollectionGrid from "@/components/home/CollectionGrid";
import FavoritesSection from "@/components/home/FavoritesSection";
import FeaturedSection from "@/components/home/FeaturedSection";
import HowWeWork from "@/components/home/HowWeWork";
import OurStory from "@/components/home/OurStory";
import GallerySection from "@/components/home/GallerySection";
import NewsLetter from "@/components/home/NewsLetter";
import { generatePageMetadata } from "@/utils/seo";
import { getBestSellersProductsService } from "@/services/product.service";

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
      <CollectionGrid />
      <FavoritesSection bestSellerProds={bestSellerProducts.data} />
      <FeaturedSection />
      <HowWeWork />
      <OurStory />
      <GallerySection />
      <NewsLetter />
    </div>
  );
}
