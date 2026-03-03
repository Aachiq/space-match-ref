"use client"

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

export default function VirtualStoreTracker({ storeName }: { storeName: string }) {
  useEffect(() => {
    trackEvent('virtual_store_viewed', { store_name: storeName });
  }, [storeName]);

  return null;
}
