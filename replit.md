# Marahb Site

## Overview
Marahb is a luxury furniture and home decor e-commerce frontend built with Next.js 16. It connects to an external backend API for products, authentication, orders, payments (Stripe), and real-time features (Socket.io).

## Recent Changes
- 2026-02-25: Completely rebuilt homepage from scratch with 10 sections
  - Section 1: Full-screen hero with video background (`/videos/home hero video.mp4`)
  - Section 2: Category slider (8 categories, horizontally scrollable)
  - Section 3: Luxury Favorites with tab filter (Living Room / Bedroom / Dining Room / Office), 3×3 grid
  - Section 4: Trending Now with tabs (New Arrivals / Best Seller / Most Popular), 4-column grid
  - Section 5: Virtual Showroom iframe (kept from original)
  - Section 6: Why Shop With Us — 4 value cards with lucide icons
  - Section 7: AI space transformation — split dark/image card
  - Section 8: Partners marquee with infinite scroll animation
  - Section 9: Closing CTA video (`/videos/home contact section video.mp4`)
  - Section 10: Newsletter bar (dark, restyled — functionality preserved)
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
