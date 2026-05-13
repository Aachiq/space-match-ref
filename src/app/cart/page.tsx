export const dynamic = 'force-dynamic';
import CartContent from "@/components/cart/CartContent";
import { generatePageMetadata } from "@/utils/seo";

export async function generateMetadata() {
  return generatePageMetadata(
    "Spacematch | Cart",
    "Review your selected furniture items, adjust quantities, and proceed to a secure checkout. Enjoy a seamless shopping experience with detailed order summaries and easy access to customer support.",
    "/cart",
    "noindex, nofollow",
  );
}
export default function page() {
  return <CartContent />;
}
