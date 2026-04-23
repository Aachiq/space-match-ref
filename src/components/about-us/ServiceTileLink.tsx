"use client";

import Link from "next/link";
import { ReactNode } from "react";
import { trackEvent } from "@/lib/analytics";

interface ServiceTileLinkProps {
  href: string;
  serviceName: string;
  className?: string;
  children: ReactNode;
}

export default function ServiceTileLink({
  href,
  serviceName,
  className,
  children,
}: ServiceTileLinkProps) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() =>
        trackEvent("about_service_tile_clicked", {
          service_name: serviceName,
          destination_url: href,
        })
      }
    >
      {children}
    </Link>
  );
}
