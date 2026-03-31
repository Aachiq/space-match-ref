# SpaceMatch Site

## Overview
SpaceMatch is a luxury furniture and home decor e-commerce frontend built with Next.js 16. It connects to an external backend API for products, authentication, orders, payments (Stripe), and real-time features (Socket.io).

## Recent Changes
- 2026-03-31: New `/about-us` luxury brand page added
  - Route: `src/app/about-us/page.tsx` (8 sections, fully responsive)
  - Components: `src/components/about-us/` — HeroSection, IntroSection, DubaiSection, ServicesSection, StatementSection, CtaSplitSection, ValuesSection, FinalCtaSection
  - Includes SchemaMarkup (Organization + Website schemas), generatePageMetadata, FramerMotion scroll animations
  - Uses Pexels image URLs via `next/image`; gold accent `#d6ac60`, font-playfair headings, off-white/dark sections
- 2026-03-03: PostHog analytics fully integrated with session recording and comprehensive event tracking
  - Core: `src/lib/posthog.ts` (singleton init), `src/lib/analytics.ts` (trackEvent/identifyUser/resetUser), `src/components/providers/PostHogProvider.tsx`, `src/components/providers/PostHogPageView.tsx`
  - Env vars: `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST`
  - Events tracked: $pageview (auto), auth (sign_in/up/out, google, password reset), e-commerce (product_viewed/added_to_cart/removed/wishlist/color/image), checkout (started/form_submitted/payment_succeeded/failed), search & filters (product_searched, filter_applied/cleared), CTA (hero_shop_now_clicked, newsletter_subscribed, contact_form_submitted, booking_requested, virtual_store_viewed), navigation (nav_link_clicked, logo_clicked, footer_link_clicked, cart_opened), notifications (notification_opened, notifications_all_read), dashboard (order_details_viewed, order_cancelled, address_added/deleted/set_default, payment_method_added/deleted, profile_updated)
  - New components: `src/components/home/HeroShopNowLink.tsx`, `src/components/virtual-stores/VirtualStoreTracker.tsx`
- 2026-03-03: Logo replaced with new wide-format image (`spacematch-logo.png`, 1640x664) across all 8 occurrences (NavBar, Footer, SignIn, SignUp, ResetPassword, ForgetPassword, 404 page, order invoice)
- 2026-03-03: Favicon configured via `icons.icon` metadata in layout.tsx pointing to `/favicon.png`
- 2026-03-02: Company Profile page added at `/dashboard/company-profile`
  - Role-gated for admin/manager only (redirects others to /dashboard)
  - Three card sections: Company Overview (inline edit, logo upload), Branding Settings (color pickers, favicon upload, email signature), Team Management (CRUD with role selector)
  - Service: `src/services/companyProfile.service.ts` (calls external backend API)
  - Components: `src/components/dashboard/CompanyOverview.tsx`, `BrandingSettings.tsx`, `TeamManagement.tsx`
  - Company Profile link added to all dashboard sidebars (Building icon)
  - `manager` role added to Profile type
- 2026-03-02: Swapped slider behaviors between Categories and Luxury Favorites:
  - Categories now uses arrow-based infinite slider (`CategoriesSlider.tsx`) — 4 visible, left/right chevrons, 400ms CSS transform transition
  - Luxury Favorites now uses auto-scrolling continuous marquee (`favorites-marquee` CSS animation, 50s linear, pauses on hover)
- 2026-02-25: Homepage and NavBar second-pass improvements:
  - NavBar replaced with new version: Shop (megamenu), Virtual Stores, Custom Projects, Smart AI Design, MORE dropdown (About, How To Work With Us, FAQ, Contact). Socket.io dependency removed from NavBar; notifications now use `getNotificationsService` helper (`src/services/notification.service.ts`)
  - Categories section: each card is now a clickable Link to `/category/[slug]`
  - Luxury Favorites: full-width infinite slider with smooth CSS transform 400ms transition, 4 tall portrait-ratio cards, centered chevron arrows
  - Product card buttons inverted: black bg + white text by default, white bg + black text on hover (LuxuryFavorites & TrendingSection)
  - Why Shop With Us: horizontal trust-badge strip (icon left, text right), stroked icons (Crown, Cpu, ShieldCheck, Headphones), no fill
  - AI Transform section: full viewport width, min-h-[520px], increased padding
  - Spacing between AI section and Our Partners reduced
  - Partners marquee fixed: uses 2 copies + -50% translate for seamless loop (`partners-marquee-track` CSS class)
- 2026-02-25: Completely rebuilt homepage from scratch with 10 sections
- 2026-02-25: Added Playfair Display font via next/font/google + tailwind `font-playfair` class
- 2026-02-16: Imported from GitHub and configured for Replit environment

## Project Architecture
- **Framework**: Next.js 16 with Turbopack, TypeScript, Tailwind CSS 3
- **Frontend Port**: 5000 (dev: `next dev -H 0.0.0.0 -p 5000`)
- **External Backend**: Configured via `NEXT_PUBLIC_BACKEND_URL` env var
- **Auth**: Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- **Payments**: Stripe (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`)
- **Real-time**: Socket.io client (`NEXT_PUBLIC_SOCKET_URL`)
- **Email**: Brevo API (`BREVO_API_KEY`)
- **Brand accent color**: `#d6ac60` (warm gold)

## Key Directories
- `src/app/` — Next.js App Router pages
- `src/components/home/` — Homepage components (LuxuryFavorites, TrendingSection, PartnersMarquee, NewsletterBar, etc.)
- `src/components/` — Shared React components
- `src/services/` — API service layer (calls external backend)
- `src/utils/` — Utilities and constants
- `src/types/` — TypeScript type definitions
- `public/videos/` — Local video files for hero sections

## Environment Variables
See `.env.template` for required variables. The app requires an external backend to be fully functional.

## Deployment
Configured for autoscale deployment. Build: `npm run build`, Run: `npm run start` (on 0.0.0.0:5000).
