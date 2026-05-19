import TrackOrderClientWrapper from "@/components/track-order/TrackOrderClientWrapper";
import { generatePageMetadata } from "@/utils/seo";
import { Suspense } from "react";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return generatePageMetadata(
    "Track Your Order | SpaceMatch",
    "Look up the live status of your SpaceMatch order using your reference number and email address. No login required.",
    "/track-order"
  );
}

function TrackOrderSpinner() {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Loading order details...</p>
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<TrackOrderSpinner />}>
      <TrackOrderClientWrapper />
    </Suspense>
  );
}
