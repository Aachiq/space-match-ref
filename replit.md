# Marahb Site

## Overview
Marahb is a luxury furniture and home decor e-commerce frontend built with Next.js 16. It connects to an external backend API for products, authentication, orders, payments (Stripe), and real-time features (Socket.io).

## Recent Changes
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

## Key Directories
- `src/app/` - Next.js App Router pages
- `src/components/` - React components
- `src/services/` - API service layer (calls external backend)
- `src/utils/` - Utilities and constants
- `src/types/` - TypeScript type definitions
- `public/` - Static assets

## Environment Variables
See `.env.template` for required variables. The app requires an external backend to be fully functional.
