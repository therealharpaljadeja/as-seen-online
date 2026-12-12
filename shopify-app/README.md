# As Seen Online — Shopify App & Theme App Extension

Installable Shopify Online Store 2.0 App with two zero-code Theme Editor App Blocks powered by your deployed `as-seen-online` Vercel app:

1. **As Seen Online Video Wall** (`blocks/video-wall.liquid`) — Pinterest-style creator review video masonry from TikTok, Instagram, and YouTube.
2. **Creator Coupon Codes** (`blocks/creator-coupons.liquid`) — Collapsible dropdown of verified creator promo codes with one-click copy, designed to sit right below Add to Cart.

Both blocks load from your database-cached `/api/public/walls/[slug]` endpoint via `embed.js` (0 Oriane API calls on shopper loads).

## Setup (3 Steps)

1. **Deploy the main Next.js app to Vercel** (with Neon Postgres + `ORIANE_API_KEY` + `AUTH_SECRET` + `NEXT_PUBLIC_APP_URL`).
2. **Link to your Shopify Partners App**:
   ```bash
   cd shopify-app
   npm install -g @shopify/cli
   shopify app config link
   ```
   Update `application_url` and `auth.redirect_urls` in `shopify.app.toml` to your Vercel URL (`https://<your-app>.vercel.app/shopify`).
3. **Preview on a Development Store or Deploy**:
   ```bash
   shopify app dev      # live preview on a Shopify Dev Store
   shopify app deploy   # publish Theme App Extension version
   ```

Inside Shopify Admin → **Online Store → Themes → Customize** → Product template → **Add block → Apps**, pick **As Seen Online Video Wall** or **Creator Coupon Codes** and paste your Wall Slug.
