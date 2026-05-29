# SpaceMatch Site

## Overview
SpaceMatch is a luxury furniture and home decor e-commerce frontend built with Next.js 16. It connects to an external backend API for products, authentication, orders, payments (Stripe), and real-time features (Socket.io).

## Recent Changes
- 2026-05-29: LCP/FCP optimization on Projects + Virtual Stores routes (Task #195)
  - `/projects/[category]` (`src/app/projects/[category]/page.tsx`): converted from client-fetched component to a **Server Component** with `export const revalidate = 300` (removed `force-dynamic`). Fetches filters + first page of projects server-side via `Promise.all` (each guarded with `.catch(() => null)`), renders hero/intro/static sections in server HTML, and passes initial data to a new client island `src/components/projects/ProjectsBrowser.tsx` (filter toolbar + grid + pagination via `useTransition` + `router.push`, hydrating from props). First 4 cards get `priority`. (Route still lists as `ƒ` because filtering uses `searchParams` — acceptable; grid is in initial HTML.)
  - `ProjectCard` (`src/components/projects/ProjectCard.tsx`): added optional `priority` prop → forwards `priority`/eager loading to `next/image` for above-the-fold cards.
  - `/projects/[category]/[id]` (`src/app/projects/[category]/[id]/page.tsx`): rewrote the 700-line client component as a **Server Component** (`export const revalidate = 300`). Removed the `useEffect` client fetch + `force-dynamic`; project is fetched server-side via `fetchProject`, `notFound()` on 404, all static markup (concept, story, features, materials, sidebar, info) rendered server-side. Interactive image gallery extracted to client island `src/components/projects/ProjectGallery.tsx` (main image `priority` + thumbnail switching + wishlist). Inline JS hover handlers on the WhatsApp/Supplier buttons converted to Tailwind CSS hover classes so the page stays a Server Component.
  - `src/lib/api.ts`: wrapped `fetchProject` in React `cache()` (dedupes the fetch shared by the layout's `generateMetadata` and the page render) and switched it from `no-store` to `next: { revalidate: 300 }` so the detail route is ISR-cached. Added `ProjectSummary` import.
  - `/virtual-stores/[id]` (`src/app/virtual-stores/[id]/page.tsx`): replaced the CSS `background-image` banner div with `next/image` (`fill` + `priority` + `sizes="100vw"`) — banner is now an optimized, preloadable LCP element. Removed the `opacity:0` Framer Motion wrapper on the banner card. Iframe is no longer in initial HTML — extracted to a click-to-launch client island `src/components/virtual-stores/VirtualTourFrame.tsx` (renders a lazy poster + "Launch Virtual Tour" button; mounts the iframe only on click). `force-dynamic` → `export const revalidate = 3600` (route now SSG via existing `generateStaticParams`). Removed now-unused `FramerMotion` import.
  - `/virtual-stores` (`src/app/virtual-stores/page.tsx`): `force-dynamic` → `export const revalidate = 3600` (now Static). Unwrapped the LCP `<h1>` from its `opacity:0` Framer Motion container (plain `div` now) so the heading paints immediately.
  - `VirtualStoresList` (`src/components/virtual-stores/VirtualStoresList.tsx`): added `sizes` to all card images and `priority`/eager loading to the first store card image (LCP candidate on the listing grid).
  - `ProfileSection` (`src/components/interior-design/ProfileSection.tsx`) [light]: gated the mousemove 3D-tilt behind `(pointer: fine)` + `prefers-reduced-motion` checks so it no-ops on touch / reduced-motion. NOTE (drift): full de-hydration of the interior-design Framer Motion `whileInView` sections was intentionally skipped — high risk for the perf gain, would require rewriting all scroll-reveal animations.
  - Validation: `npm run build` succeeds. `/virtual-stores` now `○` (Static), `/virtual-stores/[id]` `●` (SSG), banner/iframe verified (launch button server-rendered, `<iframe>` absent from initial HTML). Live Lighthouse not runnable in-sandbox (no Chrome) — user should re-run pagespeed.web.dev after redeploy.
- 2026-05-29: Lighthouse follow-up fixes (cache policy, dead webfont, raw img)
  - `next.config.ts`: added `headers()` block setting `Cache-Control: public, max-age=31536000, immutable` for static `/public` assets (svg/jpg/jpeg/png/webp/avif/gif/ico/woff/woff2/ttf/otf/mp4/webm). `/_next/static` is already immutable by default; this targets `/public` (videos, posters, favicon, `/ed.png`, fonts) which previously had no long cache → fixes "efficient cache policy" + helps repeat-view offscreen images. Verified live via `next start`: assets now return the immutable header.
  - `src/app/globals.css`: removed the `@font-face` for `'Hatton'`. Its `src` (`fonts.cdnfonts.com/s/86895/...woff2`) returns **HTTP 404** — the webfont was already dead in production and `font-hatton` was silently falling back to `serif`. Removing the rule eliminates a render-blocking external request with zero visual change (tailwind `hatton: ['Hatton','serif']` still resolves to serif). NOTE: if a real Hatton/PP-Hatton license file is obtained, self-host it via `next/font/local` and restore the family.
  - `src/components/product/ProductCard.tsx`: converted raw `<img>` → `next/image` for the product image (now `fill` + `sizes`, served as WebP/AVIF, lazy below fold), the fabric color swatch `side_png`, and the `/ed.png` currency glyph (50 KB PNG now optimized/resized). Fixes "serve images in modern formats" / "efficiently encode images" on product & category pages (shared component). Empty-image case renders a gray placeholder instead of a broken image.
  - TTFB / cold-start (Render free tier, ~335 ms): this is infra, not code. Recommendation order: (1) **redeploy current code** — the audited deployment likely predates passes #187/#190, so the 4.7s LCP reflects stale code; current homepage preloads a ~4 KB mobile poster as LCP. (2) Keep the dyno warm (cron/uptime ping) or front the static/ISR HTML with a CDN that honors `s-maxage`. (3) Upgrade off the free tier. Homepage confirmed Static/ISR (`○ /`, 1h revalidate) so it is CDN-cacheable.
  - Validation: `npm run build` succeeds, homepage remains `○ /` (Static/ISR), no `cdnfonts` reference remains, static assets carry immutable Cache-Control. A live Lighthouse re-run was not possible in-sandbox (no Chrome; PageSpeed API quota exhausted) — user should re-run pagespeed.web.dev after redeploy.
- 2026-05-29: Homepage performance optimization (LCP/FCP/Lighthouse)
  - `src/app/page.tsx`: removed `export const dynamic = 'force-dynamic'` → `export const revalidate = 3600` (homepage now prerendered Static/ISR, build shows `○ /` with 1h revalidate; was per-request SSR). Removed dead server-side `isMobile`/`window` check.
  - `src/components/home/HeroVideo.tsx`: hero `VIDEO_SRC` now points at `hero_demo_compressed.mp4` (~11 MB) instead of `hero_demo.mp4` (~60 MB). Poster-as-LCP + lazy-load-after-`load` strategy unchanged.
  - `src/app/layout.tsx`: removed unused `Geist` and `Syne` font families (never applied via any class; `sans` maps to Inter). Kept Playfair (trimmed to 400/600/700 + italic), Montserrat, DM_Sans, all with `display: swap`. Removed duplicate inline Ahrefs loader (now loaded once). Moved Ahrefs, GA4, and Facebook Pixel scripts from `afterInteractive` → `lazyOnload` to cut Total Blocking Time.
  - `tailwind.config.js`: removed unused `syne` font-family entry.
  - `src/components/home/LuxuryFavorites.tsx`: tightened product image `sizes` from `100vw/50vw` to `(max-width: 768px) 260px, 300px` to match rendered card width.
  - `public/videos/`: deleted unused `hero_demo.mp4` (60 MB) and `home contact section video.mp4` (7.7 MB).
  - Note: a live Lighthouse mobile run could not be captured in the Replit sandbox (no Chrome binary; PageSpeed API quota exhausted). Verified via production build instead: homepage is Static/ISR, total `public/videos` weight dropped from ~88 MB to ~20 MB, font families reduced 5→3, single Ahrefs script, analytics deferred to idle.
- 2026-05-12: Project Reviews feature added to project detail pages (`/projects/[category]/[id]`)
  - Completely separate from product reviews — no shared code
  - New files: `src/services/projectReview.service.ts`, `src/components/projects/ProjectReviewsModal.tsx`, `src/components/projects/ProjectReviewsSection.tsx`
  - `ProjectReviewsSection` added to the right sidebar of project detail page (below Project Information card)
  - Shows avg rating + review count; "See all reviews & write a review" button opens side modal
  - Modal: rating breakdown, review list, paginated load-more, create/edit/delete, auth gating via WishlistAuthModal
  - One review per user per project enforced (409 → auto-switch to edit mode)
  - Only published reviews shown (`status=published` query param)
  - Backend endpoints needed: `GET/POST /api/project-reviews`, `GET /api/project-reviews/check`, `PATCH/DELETE /api/project-reviews/:id`
- 2026-04-14: New `/projects` B2B showcase page for interior design portfolio
  - Route: `src/app/projects/page.tsx` + `src/app/projects/layout.tsx` (SEO metadata)
  - Components: `src/components/projects/` ProjectsNavbar, HeroSection, AboutSection, CategoriesSection, CompletedProjectsSection, ProcessSection, PartnersSection, TestimonialsSection, CTASection, ProjectsFooter
  - 9 sections: Hero (Gulf cityscape), About (value prop), Categories (3×2 grid), Completed Projects (6 cards with image carousels), Process (4-step timeline), Partners (6 brand names), Testimonials (3 cards), CTA, Footer
  - Self-contained page navbar with transparent-to-solid scroll behavior, mobile hamburger menu
  - Framer Motion scroll-triggered animations, hover effects on cards, gold accent #c9a96e
  - Uses Inter font for body text, Playfair Display for headings
  - LayoutGuard updated to hide global NavBar/Footer on `/projects` path
  - All images via Unsplash placeholders using Next.js Image component
- 2026-04-09: Blog revalidation and caching fix for faster Sanity updates
  - Replaced `force-cache` with 60-second ISR + `sanity-posts` cache tag on all Sanity fetch calls in `post.service.ts`
  - Set `export const revalidate = 60` on both `/blogs` and `/blogs/[slug]` pages
  - Created `/api/revalidate` webhook endpoint for on-demand cache purging (protected by `SANITY_REVALIDATION_SECRET`)
  - Env var `SANITY_REVALIDATION_SECRET` set; Sanity webhook should POST `{"secret":"<value>"}` to `https://<domain>/api/revalidate`
- 2026-04-08: MDX rendering pipeline for Sanity blog posts
  - Sanity stores blog content as MDX (JSX with inline `style={{...}}` objects)
  - Created `src/lib/sanity/mdx-preprocessor.ts`: safe regex-based preprocessor converts JSX style objects to HTML style strings (no `new Function`/eval)
  - Created `src/components/blog/MdxArticleBody.tsx`: client component using `react-markdown` + `rehype-raw` to render preprocessed HTML
  - `blogs/[slug]/page.tsx` calls `preprocessMdxToHtml()` server-side, passes result as `html` prop to `MdxArticleBody`
  - Renders all MDX sections: gradient hero banners, stat card grids, FAQ accordions (`<details>`), CloudFront images, gold-themed typography
  - Falls back to `ArticleBody` for posts using ContentBlock[] format
- 2026-04-08: Enhanced blog markdown renderer for rich Sanity content
  - Replaced regex-based `MarkdownContent` parser with `react-markdown` + `remark-gfm` + `rehype-raw`
  - Custom styled components: headings (Playfair), blockquotes (gold border), images (full-width figures), links (gold underline), tables, code blocks, horizontal rules
  - YouTube embed support via `<YouTubeEmbed videoId="..." title="..." />` pattern → responsive 16:9 iframes
  - Handles edge cases: empty markdown, block elements inside paragraphs (figure/div in p → div wrapper)
  - Packages added: `react-markdown`, `remark-gfm`, `rehype-raw`
  - File: `src/components/blog/ArticleBody.tsx` (MarkdownContent component)
- 2026-03-31: New `/about-us` luxury brand page added
  - Route: `src/app/about-us/page.tsx` (8 sections, fully responsive)
  - Components: `src/components/about-us/` HeroSection, IntroSection, DubaiSection, ServicesSection, StatementSection, CtaSplitSection, ValuesSection, FinalCtaSection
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
  - Categories now uses arrow-based infinite slider (`CategoriesSlider.tsx`) 4 visible, left/right chevrons, 400ms CSS transform transition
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

## Testing
- **Unit Tests**: Jest + React Testing Library, config in `jest.config.ts`, setup in `jest.setup.ts`
  - Run: `npm test`
  - Test files: `__tests__/unit/` (schema exports, ProductAccordion SSR, ProductFaq SSR)
  - 24 tests, 2 snapshots
- **E2E Tests**: Playwright test files in `__tests__/e2e/` (browse flow, blog SEO, robots/sitemap)
  - Run: `npm run test:e2e` (requires Playwright browsers installed with system deps)
  - Config: `playwright.config.ts`, targets localhost:5000
  - Note: E2E tests require system libraries not available in Replit; use `runTest()` subagent for E2E validation in this environment, or run in CI/CD

## Key Directories
- `src/app/` Next.js App Router pages
- `src/components/home/` Homepage components (LuxuryFavorites, TrendingSection, PartnersMarquee, NewsletterBar, etc.)
- `src/components/` Shared React components
- `src/services/` API service layer (calls external backend)
- `src/utils/` Utilities and constants
- `src/types/` TypeScript type definitions
- `public/videos/` Local video files for hero sections

## Environment Variables
See `.env.template` for required variables. The app requires an external backend to be fully functional.

## Deployment
Configured for autoscale deployment. Build: `npm run build`, Run: `npm run start` (on 0.0.0.0:5000).
