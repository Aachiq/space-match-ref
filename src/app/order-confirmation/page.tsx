import OrderConfirmClientWrapper from "@/components/order-confirmation/OrderConfirmClientWrapper";
import { Suspense } from "react";

export const dynamic = 'force-dynamic';

export default function page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OrderConfirmClientWrapper />
    </Suspense>
  )
}
