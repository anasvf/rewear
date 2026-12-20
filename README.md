# REWEAR — Pre-loved women's fashion marketplace

REWEAR is a marketplace prototype for pre-owned women's fashion. It includes product browsing, seller listing flows, condition grading, listing moderation, buyer issue reporting and demo order flows.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy free on GitHub Pages

This repository is configured for a static GitHub Pages project site at `https://anasvf.github.io/rewear/`.

1. In GitHub, open **Settings → Pages**.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to the `main` branch or run the **Deploy REWEAR to GitHub Pages** workflow manually under **Actions**.
4. When the workflow succeeds, open `https://anasvf.github.io/rewear/`.

Optional Supabase configuration: in **Settings → Secrets and variables → Actions**, add repository secrets `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. The public anon key is intended for browser use only when Supabase Row Level Security is correctly configured. Never add a service-role key to a `NEXT_PUBLIC_` variable or commit secrets. Without these secrets, the frontend runs in demo mode.

## Important hosting limitation

GitHub Pages hosts static files only. This project has been adapted to static route pages with query-string IDs so it can be served from GitHub Pages. Supabase remains a separate hosted backend for authentication, database and media storage. Server-side Next.js features, API routes and payment webhooks cannot run on GitHub Pages. Payment is currently simulated; no real payment is collected. Add a secure server backend/payment provider integration before accepting orders.

## Supabase setup

Run the SQL scripts in `supabase/` in the documented order using your Supabase SQL Editor. Configure the two public environment values above as GitHub Actions secrets. Review the RLS policies before allowing real users.

## Product photos

The public sample catalogue uses original drawn garment illustrations by default. Sellers' uploaded product photos are stored in Supabase Storage when Supabase is configured. Only publish images you own or have permission to use.

## Current scope

This is a prototype, not yet a fully audited production marketplace. Razorpay checkout, automated seller payouts, shipping carrier integration and legally reviewed return/refund operations are not implemented.
