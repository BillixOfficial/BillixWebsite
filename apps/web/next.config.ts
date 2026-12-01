import type { NextConfig } from "next";
import { features } from "./src/config/site";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Paid ebooks live outside public/ and ship only with the route that checks the order.
  outputFileTracingIncludes: { '/api/shop/ebook': ['./private/ebooks/**'] },
  images: {
    // 90 is used for Alice's illustrations so her pencil texture stays crisp.
    qualities: [75, 90],
    // Thumbnails for channel uploads that don't have their own page yet (src/lib/youtube.ts).
    remotePatterns: [{ protocol: 'https', hostname: 'i.ytimg.com', pathname: '/vi/**' }],
    formats: ['image/avif', 'image/webp'],
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      // The relief-program software page moved under /organizations; keep old links and bookmarks working.
      { source: "/business", destination: "/organizations/utility-assistance", permanent: true },
      { source: "/for-organizations", destination: "/organizations", permanent: true },
      // Videos are hidden while they're redone (features.videos). Temporary, so search
      // engines keep the old pages; thumbnails (files with a dot) still load.
      ...(features.videos ? [] : [
        { source: "/videos", destination: "/learn", permanent: false },
        { source: "/videos/:slug([^.]+)", destination: "/learn", permanent: false },
      ]),
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
