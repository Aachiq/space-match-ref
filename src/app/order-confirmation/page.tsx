import OrderConfirmClientWrapper from "@/components/order-confirmation/OrderConfirmClientWrapper";
import { Suspense } from "react";

export default function page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OrderConfirmClientWrapper />
    </Suspense>
  )
}
