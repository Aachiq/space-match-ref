import CheckoutContent from "@/components/checkout/CheckoutContent";
import { generatePageMetadata } from "@/utils/seo";

export const dynamic = 'force-dynamic';

export async function generateMetadata() {

  return generatePageMetadata(
    "Spacematch | Checkout",
    "Complete your purchase with our secure and easy-to-use checkout process. Enter your shipping details, choose your preferred payment method, and review your order before placing it. Enjoy fast shipping options and a seamless shopping experience.",
    "/checkout",
    "noindex, nofollow"
  );
}

export default function page() {
  return <CheckoutContent />
}
