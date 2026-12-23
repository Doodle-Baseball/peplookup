/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Hides the dev-only floating route-info overlay ("Static route" badge etc.),
  // build tooling chrome, not part of the site itself. On Next 15.1 this is an
  // object; the bare `false` this used to be was rejected as invalid config and
  // silently ignored.
  devIndicators: { appIsrStatus: false, buildActivity: false },
  // Header Next adds to every response; nothing reads it.
  poweredByHeader: false,
  images: {
    // Supplier logos are fetched from vendor domains. Add each host explicitly.
    remotePatterns: [{ protocol: 'https', hostname: '**' }],
    // Optimised images are re-checked after 60s by default; these files change rarely, so keep them for 30 days.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  async redirects() {
    // 301 rather than `permanent: true` (a 308): search engines treat the two
    // alike, but SEO audit tools expect a 301 for a page that moved for good.
    return [
      // The plural section roots (/suppliers, /products, /coupons, /reviews, /guides) redirect to the singular
      // ones in src/middleware.ts, which also resolves a renamed slug in the same single hop.
      // Common misspelling of the community page's address.
      { source: '/comunity', destination: '/community', statusCode: 301 },
      // The payment thanks page lives at /thanks; /tanks is a likely typo for it.
      { source: '/vendor-listing/thanks', destination: '/thanks', statusCode: 301 },
      { source: '/tanks', destination: '/thanks', statusCode: 301 },
      // The supplier listing page used to live at /partners and at /vendor-listing.
      { source: '/partners', destination: '/supplier-listing', statusCode: 301 },
      { source: '/vendor-listing', destination: '/supplier-listing', statusCode: 301 },
      // Vendor coupon pages live under /coupon; this was their address at the site root first.
      { source: '/:slug-coupon-code', destination: '/coupon/:slug-coupon-code', statusCode: 301 },
      // Vendor reviews pages were folded into the supplier profile (see src/middleware.ts); the old root address goes straight there.
      { source: '/:slug-reviews', destination: '/supplier/:slug', statusCode: 301 },
      // The COA directory lived at /lab-reports until November 2026.
      { source: '/lab-reports', destination: '/coas', statusCode: 301 },
      // Retired supplier and coupon pages, sent to their section listings.
      { source: '/supplier/crystal-peptides', destination: '/supplier', statusCode: 301 },
      { source: '/supplier/refined-bio-labs', destination: '/supplier', statusCode: 301 },
      { source: '/supplier/main-peptides', destination: '/supplier', statusCode: 301 },
      // Old duplicate address of Pure Amino's profile.
      { source: '/supplier/pure-amino-2', destination: '/supplier/pure-amino', statusCode: 301 },
      // Puratek Peptides' profile moved from /supplier/puratek to /supplier/puratek-peptides.
      { source: '/supplier/puratek', destination: '/supplier/puratek-peptides', statusCode: 301 },
      { source: '/coupon/zestyrat-coupon-code', destination: '/coupon', statusCode: 301 },
    ];
  },
  async headers() {
    // These pages read their filters from the query string, so Next renders them
    // per request and marks the response `no-store`. They hold no per-visitor
    // data, so letting the CDN reuse a render for a few minutes means repeat
    // visits and crawlers don't each run the server. Each distinct query string
    // is cached on its own, so every filter, sort and tab still renders correctly.
    // Next overwrites Cache-Control on these dynamic pages with `no-store`, so on
    // its own the first header never reaches the CDN and every visit ran the
    // server. Vercel's CDN reads Vercel-CDN-Cache-Control instead, which Next
    // leaves alone and Vercel strips before the response reaches the browser.
    // A page is fresh for 5 minutes; after that the CDN keeps answering from its
    // copy for up to a day while it re-renders in the background. With only 10
    // minutes of that, most pages had no visitor inside the window, so nearly
    // every visit waited 0.8-2s for a full server render instead of ~0.3s.
    const sharedPageCache = [
      { key: 'Cache-Control', value: 'public, s-maxage=300, stale-while-revalidate=86400' },
      { key: 'Vercel-CDN-Cache-Control', value: 's-maxage=300, stale-while-revalidate=86400' },
    ];
    // Files served straight from /public are revalidated on every request by default; these change rarely.
    const staticAssetCache = [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }];
    return [
      { source: '/product/:slug', headers: sharedPageCache },
      { source: '/supplier', headers: sharedPageCache },
      { source: '/supplier/:slug', headers: sharedPageCache },
      { source: '/coas', headers: sharedPageCache },
      { source: '/coupon/:slug', headers: sharedPageCache },
      { source: '/review/:slug', headers: sharedPageCache },
      { source: '/compounds-images/:path*', headers: staticAssetCache },
      { source: '/favicon.png', headers: staticAssetCache },
    ];
  },
  experimental: {
    // The compound CSV import posts the whole file through a server action;
    // the 1 MB default is only a few hundred compounds with full content.
    serverActions: { bodySizeLimit: '5mb' },
  },
};

export default nextConfig;
