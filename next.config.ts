import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['https://*.replit.dev', 'https://*.spock.replit.dev', 'https://*.kirk.replit.dev', 'https://*.picard.replit.dev'],
  turbopack: {},
  typescript: {
    ignoreBuildErrors: true,
  },
  // Image optimizations
  images: {
    formats: ['image/avif', 'image/webp'],
    unoptimized: false,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
    minimumCacheTTL: 60 * 60 * 24 * 7, // 7 days cache
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  // Permanent redirect: the legacy /custom-projects page is superseded by
  // the /projects showcase. Catches the old URL plus any stray/bookmarked links.
  async redirects() {
    return [
      {
        source: "/custom-projects",
        destination: "/projects",
        permanent: true,
      },
    ];
  },
  // Long-lived immutable caching for static /public assets (videos, posters,
  // images, favicon, fonts). /_next/static is already immutable by default.
  async headers() {
    return [
      {
        source:
          "/:all*(svg|jpg|jpeg|png|webp|avif|gif|ico|woff|woff2|ttf|otf|mp4|webm)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
