import type { Metadata } from "next";
import { Geist, Playfair_Display, Montserrat, Syne, DM_Sans } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Footer from "@/components/common/Footer";
import NavBar from "@/components/common/NavBar";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { LayoutGuard } from "@/components/common/LayoutGuard";
import PostHogProvider from "@/components/providers/PostHogProvider";
import FloatingContact from "@/components/common/FloatingContact";
import GoogleOneTap from "@/components/common/GoogleOneTap";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_WEBSITE_URL || "https://www.spacematch.ae",
  ),
  title: {
    default: "Spacematch Luxury Furniture & Home Decor in Dubai, UAE",
    // template: "%s | Spacematch",
  },
  description:
    "Discover Spacematch Dubai's premier destination for luxury furniture and home decor. Shop curated collections, explore virtual showrooms, and transform your space with elegance.",
  icons: {
    icon: "/favicon.png",
  },
  openGraph: {
    siteName: "Spacematch",
    images: [
      {
        url: "/favicon.png",
        width: 1200,
        height: 630,
        alt: "Spacematch Luxury Furniture & Home Decor",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* Preload hero video poster it is the LCP element on the homepage */}
        <link rel="preload" as="image" href="/videos/poster_1.webp" fetchPriority="high" />
      </head>
      
      <Script
        src="https://analytics.ahrefs.com/analytics.js" 
        data-key="qsCdm1GzdgtQf5f4sudUFg" 
        strategy="afterInteractive"
      />
      <Script id="ahrefs-analytics" strategy="afterInteractive">
        {`
          var ahrefs_analytics_script = document.createElement('script');
          ahrefs_analytics_script.async = true;
          ahrefs_analytics_script.src = 'https://analytics.ahrefs.com/analytics.js';
          ahrefs_analytics_script.setAttribute('data-key', 'qsCdm1GzdgtQf5f4sudUFg');
          document.getElementsByTagName('head')[0].appendChild(ahrefs_analytics_script);
        `}
      </Script>

      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-L3LJ2CGQ3J"
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-L3LJ2CGQ3J');
        `}
      </Script>
      <Script id="facebook-pixel" strategy="afterInteractive">
        {`
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod ?
            n.callMethod.apply(n, arguments) : n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}
          (window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');

          fbq('init', '1199678018702615');
          fbq('track', 'PageView');
        `}
      </Script>
      <body
        className={`${geistSans.variable} ${playfair.variable} ${montserrat.variable} ${syne.variable} ${dmSans.variable} antialiased`}
      >
        <PostHogProvider>
          <AuthProvider>
            <CartProvider>
              <WishlistProvider>
                <div className="min-h-screen bg-white flex flex-col ">
                  <LayoutGuard>
                    <NavBar />
                  </LayoutGuard>

                  {/* Google One Tap */}
                  <GoogleOneTap />

                  <main className="flex-1">{children}</main>
                  <LayoutGuard>
                    <Footer />
                  </LayoutGuard>
                  <FloatingContact />
                </div>
              </WishlistProvider>
            </CartProvider>
          </AuthProvider>
        </PostHogProvider>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=1199678018702615&ev=PageView&noscript=1"
          />
        </noscript>
      </body>
    </html>
  );
}
