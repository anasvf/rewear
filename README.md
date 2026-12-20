# REWEAR

## Run (Stage 1)
    npm install
    npm run dev   # http://localhost:3000

## Architecture
    app/            routes (App Router): /, /shop, /product?id=..., /checkout?id=...
                    order details: /orders/view?id=..., seller edits: /seller/edit?id=...
    components/     Header, ProductCard, ConditionBadge (reusable UI)
    lib/            sample-data.ts (DEV ONLY), later: supabase/{client,server}.ts, razorpay.ts, validators.ts
    supabase/       migrations + RLS policies (Stage 2)

## Stages
1 Setup, brand, homepage, catalogue, product page  <- done
2 Supabase auth, DB + RLS, buyer/seller dashboards, multi-step upload
3 Admin, moderation, inspections, returns/refunds
4 Razorpay (Route for seller settlement), orders, tracking, notifications, reviews
5 Tests, security and performance

## Connect Supabase (free plan)
1. supabase.com > New project (free). Wait for it to finish setting up.
2. SQL Editor > paste `supabase/schema.sql` > Run, then paste `supabase/schema-seller.sql` > Run (seller profiles, avatars, videos). This creates the products table, security rules and the `product-images` bucket.
3. Project Settings > API: copy the Project URL and the anon public key into `.env.local` (copy `.env.example`).
4. Authentication > Providers > Email is on by default. For quick testing turn off "Confirm email".
5. `npm install` then `npm run dev`. Sign up at /login, then list a dress at /sell.

## Deploy on GitHub Pages
The repository workflow builds a static export and deploys it to https://anasvf.github.io/rewear/. Keep GitHub Pages set to **GitHub Actions** in Settings → Pages. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as repository Actions secrets to enable real accounts and uploads. The workflow sets the `/rewear` base path for production.

## Orders (demo mode)
Buy now > /checkout?id=... (address, shipping, platform fee) > /orders/view?id=... (tracking timeline). Orders are stored in this browser (localStorage) and payment is simulated. Fees live in `lib/orders.ts`. Stage 4 moves orders to Supabase and adds Razorpay.

## Admin, editing and returns
1. Run `supabase/schema-admin.sql` once (after the other two SQL files).
2. Make yourself admin: uncomment and run the last statement in that file with your email.
3. Open /admin: approve listings or send them back with a note; handle issue reports (approve, reject with reason, mark received, mark refunded).
4. New and edited listings go to review first. Sellers edit at /seller/edit?id=....
5. Buyers report issues from the order page once an order is delivered (the 24-hour window is shown; late reports are still accepted).

## Sample photos
Illustrations are used by default. To show photos, add images you own or have a licence for to `public/samples/` and list them in `sampleImages` in `lib/sample-data.ts`. Do not copy product photos from other shops.

## Sample photos in /public/samples (read before going public)
s1.webp to s20.webp are placeholder photos supplied for local development of the sample catalogue. They appear to come from third-party seller listings (some show listing IDs), so they are not licensed for REWEAR. Keep them to local demos, and replace them with photos you own or are licensed to use before sharing the site publicly. Delete the files and the `images` line in `lib/sample-data.ts` to go back to the drawn illustrations.

## Animation and sound
Page transitions, hanging dress rail (homepage), dress rain on order confirmation, heart burst on wishlist, card hover lift. Sound effects are generated in the browser (lib/sound.ts), with a mute button in the header (saved in the browser). Animations follow the visitor's "reduce motion" setting.

## Hanging rail (homepage)
components/HangingRail.tsx shows dress photos with the background removed (public/rail/r1.webp to r7.webp) hanging from a rail. Click one to bring it forward (others blur behind), move the pointer to turn it, arrows or arrow keys to change dress, Esc to close.
The photos are SAMPLES for local demos. Three of the rail images carry a visible PNGtree watermark, and the sample catalogue images are from third-party seller listings. They are not cleared for commercial use: replace them with photos you own or have licensed before launching REWEAR publicly. To swap, put new transparent images in public/rail/ and edit the ITEMS list (aspect = width / height).
