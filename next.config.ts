import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  async redirects() {
    // NOTE: /quiz must NOT be redirected here — config redirects run before
    // filesystem routes, so an entry for /quiz would shadow
    // src/app/(en)/quiz/page.tsx and its UTM-forwarding redirect to
    // app.senkulab.com (which is exactly what happened until 2026-07-26).
    return [
      {
        // Legacy combined URL — the service is now split into two dedicated
        // pages (/deck-staining + /fence-staining). Point the old URL at deck
        // staining (the primary term; it cross-links fence staining), not the
        // unrelated /shed-restoration it was wrongly sent to.
        source: "/deck-fence-staining",
        destination: "/deck-staining",
        permanent: true,
      },
      // One bathroom job was posted twice under the wrong towns (Linwood and
      // Somers Point). Brandon confirmed Dec 22, 2026 it is in Ocean View; the old
      // image URLs (possibly in Google Images) go to the single renamed file.
      ...[
        "/bathroom-painting-blue-before-after-linwood-nj.webp",
        "/bathroom-beadboard-ceiling-painting-before-after-somers-point-nj.webp",
        "/before/bathroom-painting-blue-linwood-nj.webp",
        "/before/bathroom-painting-blue-linwood-nj.jpg",
      ].map((source) => ({
        source,
        destination: "/projects/bathroom-white-to-blue-before-after-upper-township-nj.webp",
        permanent: true,
      })),
      // Dec 26, 2026: Brandon's photo review. Old image URLs with a wrong town, a stamp or
      // black bars go to his clean photo of the same job (possibly in Google Images).
      ...([
        ["/basement-drywall-painting-before-after-pleasantville-nj.webp", "/projects/basement-drywall-and-paint-before-after-egg-harbor-township-nj.webp"],
        ["/bathroom-drywall-repair-painting-before-after-mays-landing-nj.webp", "/projects/bathroom-drywall-and-paint-before-after-egg-harbor-township-nj.webp"],
        ["/bathroom-beadboard-ceiling-painting-before-after-ocean-view-nj.webp", "/projects/bathroom-white-to-blue-before-after-upper-township-nj.webp"],
        ["/projects/bathroom-repaint.webp", "/projects/bathroom-white-to-blue-before-after-upper-township-nj.webp"],
        ["/bedroom-repaint-blue-to-white-before-after-pleasantville-nj.webp", "/projects/bedroom-blue-to-white-before-after-egg-harbor-township-nj.webp"],
        ["/radiator-painting-before-after-somers-point-nj.webp", "/projects/bedroom-floor-painted-black-before-after-linwood-nj.webp"],
        ["/hardwood-floor-painting-refinish-before-after-northfield-nj.webp", "/projects/bedroom-floor-painted-black-before-after-linwood-nj.webp"],
        ["/bedroom-flooring-installation-painting-before-after-egg-harbor-township-nj.webp", "/projects/bedroom-painting-before-after-egg-harbor-township-nj.webp"],
        ["/projects/bedroom-painting-green-to-white-before-after-estell-manor-nj.webp", "/projects/bedroom-painting-before-after-estell-manor-nj.webp"],
        ["/ceiling-drywall-patch-repair-before-after-galloway-nj.webp", "/projects/ceiling-drywall-repair-before-after-absecon-nj.webp"],
        ["/projects/exterior-repaint-white-to-green-before-after-hamilton-township-nj.webp", "/projects/exterior-house-painting-before-after-hamilton-township-nj.webp"],
        ["/projects/garage-door-painting-white-to-black-before-after-smithville-galloway-nj.webp", "/projects/garage-door-painting-before-after-smithville-nj.webp"],
        ["/projects/garage-floor-epoxy-flake-before-after-linwood-nj.webp", "/projects/garage-floor-epoxy-before-after-linwood-nj.webp"],
        ["/projects/two-story-foyer-painting-before-after-northfield-nj.webp", "/projects/interior-painting-foyer-before-after-northfield-nj.webp"],
        ["/projects/great-room-painting-before-after-northfield-nj.webp", "/projects/interior-painting-great-room-before-after-northfield-nj.webp"],
        ["/projects/home-office-painting-before-after-northfield-nj.webp", "/projects/interior-painting-home-office-before-after-northfield-nj.webp"],
        ["/kitchen-ceiling-water-damage-drywall-repair-before-after-galloway-nj.webp", "/projects/kitchen-ceiling-water-damage-repair-before-after-egg-harbor-township-nj.webp"],
        ["/projects/garden-lighthouse-refinish-before-after-somers-point-nj.webp", "/projects/lighthouse-refinish-before-after-somers-point-nj.webp"],
        ["/sunroom-ceiling-insulation-drywall-before-after-brigantine-nj.webp", "/projects/new-textured-ceiling-before-after-egg-harbor-township-nj.webp"],
        ["/fence-gate-painting-black-northfield-nj.webp", "/projects/fence-painting-black-before-after-linwood-nj.webp"],
        ["/garage-door-painting-wood-stain-before-after-brigantine-nj.webp", "/projects/garage-door-white-to-brown-before-after-northfield-nj.webp"],
        ["/front-door-refinishing-before-after-somers-point-nj.webp", "/projects/front-door-refinish-before-after-northfield-nj.webp"],
        ["/bathroom-wallpaper-removal-painting-before-after-absecon-nj.webp", "/projects/bathroom-wallpaper-removal-before-after-linwood-nj.webp"],
        ["/living-room-ceiling-drywall-repair-before-after-absecon-nj.webp", "/projects/textured-ceiling-repair-before-after-linwood-nj.webp"],
        ["/basement-floor-epoxy-coating-before-after-galloway-nj.webp", "/projects/basement-floor-painting-before-after-linwood-nj.webp"],
        ["/vaulted-ceiling-drywall-repair-before-after-pleasantville-nj.webp", "/projects/vaulted-ceiling-crack-repair-before-after-brigantine-nj.webp"],
        ["/drywall-ceiling-repair-before-after-mays-landing-nj.webp", "/projects/vaulted-ceiling-crack-repair-before-after-brigantine-nj.webp"],
        ["/skylight-drywall-repair-painting-before-after-margate-nj.webp", "/projects/skylight-wall-water-damage-repair-before-after-ventnor-city-nj.webp"],
        ["/shed-exterior-painting-before-after-mays-landing-nj.webp", "/projects/shed-painting-before-after-hamilton-township-nj.webp"],
        ["/exterior-siding-staining-before-after-egg-harbor-township-nj.webp", "/projects/gable-siding-repaint-before-after-northfield-nj.webp"],
        ["/deck-exterior-painting-before-after-south-jersey-nj.webp", "/projects/porch-floor-painting-before-after-mullica-township-nj.webp"],
        ["/basement-stairway-renovation-before-after-hammonton-nj.webp", "/projects/basement-stairs-before-after-linwood-nj.webp"],
        ["/projects/nursery-purple-to-green-before-after-egg-harbor-township-nj.webp", "/projects/nursery-green-to-purple-before-after-egg-harbor-township-nj.webp"],
        ["/projects/popcorn-ceiling-removal-before-mays-landing-nj.webp", "/projects/popcorn-ceiling-removal-before-egg-harbor-township-nj.webp"],
        ["/projects/popcorn-ceiling-removal-demo-mays-landing-nj.webp", "/projects/popcorn-ceiling-removal-demo-egg-harbor-township-nj.webp"],
        ["/projects/popcorn-ceiling-removal-drywall-mays-landing-nj.webp", "/projects/popcorn-ceiling-removal-drywall-egg-harbor-township-nj.webp"],
        ["/projects/popcorn-ceiling-removal-after-mays-landing-nj.webp", "/projects/popcorn-ceiling-removal-after-egg-harbor-township-nj.webp"],
        ["/videos/brush-cut-in-vineland-nj.mp4", "/videos/cutting-in-by-hand-vineland-nj.mp4"],
        // Dec 30, 2026: the kitchen drywall repair is in Somers Point, not Northfield. Both old
        // files (small logo, wrong town) go to Brandon's plain photo.
        ["/kitchen-drywall-repair-painting-before-after-northfield-nj.webp", "/projects/kitchen-drywall-repair-painting-before-after-somers-point-nj.webp"],
        ["/projects/kitchen-drywall-repair.webp", "/projects/kitchen-drywall-repair-painting-before-after-somers-point-nj.webp"],
      ] as const).map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  async headers() {
    // Content-Security-Policy listing the actual third parties we use:
    // - Google Tag Manager / Analytics (GA4)
    // - Facebook Pixel
    // - Vercel Analytics
    // - Semetry (SJ Tech analytics: semetry.vercel.app tracker + /api/events)
    // - Google Maps iframe (on /contact)
    // 'unsafe-inline' on script-src + style-src is required because Next.js
    // emits inline hydration scripts and Tailwind injects inline styles.
    const csp = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://connect.facebook.net https://va.vercel-scripts.com https://www.google-analytics.com https://semetry.vercel.app",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "img-src 'self' data: blob: https://www.facebook.com https://www.google-analytics.com https://www.googletagmanager.com https://*.google-analytics.com",
      "font-src 'self' data: https://fonts.gstatic.com",
      "connect-src 'self' https://www.google-analytics.com https://www.facebook.com https://connect.facebook.net https://vitals.vercel-insights.com https://*.google-analytics.com https://semetry.vercel.app",
      "frame-src https://www.google.com https://www.facebook.com",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "object-src 'none'",
      "upgrade-insecure-requests",
    ].join("; ");

    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
          { key: "Content-Security-Policy", value: csp },
        ],
      },
      {
        // public/ filenames are stable (not content-hashed) and photos DO get
        // swapped in place — `immutable` would pin stale images in browsers/CDN
        // for a year with no way to bust them. Next serves its own immutable
        // header for hashed /_next/static assets, so this rule only covers
        // public/ and must stay revalidatable.
        source: "/(.*)\\.(jpg|jpeg|png|gif|ico|svg|webp|woff|woff2)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default nextConfig;
