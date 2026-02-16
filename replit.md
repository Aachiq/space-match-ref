# Marahb Site

## Overview
Marahb is a luxury furniture and home decor e-commerce frontend built with Next.js 16. It connects to an external backend API for products, authentication, orders, payments (Stripe), and real-time features (Socket.io).

## Recent Changes
- 2026-02-16: Complete homepage redesign matching The Design House Dubai
  - Global design system: Playfair Display + Inter fonts, 1400px max-width, 120px section spacing, luxury minimalist color palette (#111/#666/#e5e5e5)
  - Header: 70px height, centered uppercase menu (13px, 0.08em tracking), full-width mega menu with 4-column grid on hover, mobile accordion menu
  - Hero: 80vh with transparent bordered CTA button
  - Shop by Collection: 3-column grid, 4:3 landscape cards, bordered "Shop Now" buttons, hover zoom
  - Favorites/Products: 4-column product grid, clean cards with "View Options" button, no shadows
  - Featured Collection: two-column text+image layout
  - How We Work: 3 bordered cards (Curated Selection, Expert Consultation, White Glove Delivery)
  - Our Story: two-column image+text layout on #fafafa background
  - Instagram Gallery: 6-column seamless grid of square images
  - Newsletter: minimal centered layout
  - Footer: dark newsletter bar above, 4-column layout, small clean typography
- 2026-02-16: Imported from GitHub and configured for Replit environment
  - Bound dev server to 0.0.0.0:5000
  - Added allowedDevOrigins for Replit proxy
  - Added graceful error handling for missing backend on homepage

## Project Architecture
- **Framework**: Next.js 16 with Turbopack, TypeScript, Tailwind CSS 3
- **Frontend Port**: 5000
- **External Backend**: Configured via `NEXT_PUBLIC_BACKEND_URL` env var
- **Auth**: Supabase (configured via `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
- **Payments**: Stripe (configured via `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`)
- **Real-time**: Socket.io client (configured via `NEXT_PUBLIC_SOCKET_URL`)
- **Email**: Brevo API (configured via `BREVO_API_KEY`)

## Design System
- **Headings**: Playfair Display (serif) via next/font/google
- **Body**: Inter (sans-serif) via next/font/google
- **Colors**: Primary #111, Secondary #666, Borders #e5e5e5, Background #fff
- **Container**: max-width 1400px, 40px horizontal padding
- **Section Spacing**: 120px vertical padding
- **Grid Gaps**: 32-40px

## Key Directories
- `src/app/` - Next.js App Router pages
- `src/components/` - React components
  - `src/components/common/Hero.tsx` - Full-width hero image section
  - `src/components/common/NavBar.tsx` - Header with mega menu
  - `src/components/common/Footer.tsx` - Footer with dark newsletter bar
  - `src/components/home/CollectionGrid.tsx` - 3-column shop by collection grid
  - `src/components/home/FavoritesSection.tsx` - 4-column product grid with tabs
  - `src/components/home/FeaturedSection.tsx` - Two-column featured collection
  - `src/components/home/HowWeWork.tsx` - 3-card services section
  - `src/components/home/OurStory.tsx` - Two-column story section
  - `src/components/home/GallerySection.tsx` - Instagram-style image grid
  - `src/components/home/NewsLetter.tsx` - Newsletter subscription section
- `src/services/` - API service layer (calls external backend)
- `src/utils/` - Utilities and constants
- `src/types/` - TypeScript type definitions
- `public/` - Static assets

## Environment Variables
See `.env.template` for required variables. The app requires an external backend to be fully functional.
