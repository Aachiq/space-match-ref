export const dynamic = 'force-dynamic';
import WishlistContent from "@/components/wishlist/WishlistContent";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | Wishlist",
    "Manage your wishlist on Spacematch, where you can save and organize your favorite luxury furniture items and designer collections. Easily move items to your cart, filter by type, and keep track of your saved pieces all in one place.",
    "/wishlist",
    "noindex, nofollow"
  );
}

export default function page() {
  return <WishlistContent/>
}
