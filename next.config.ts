import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const apiOrigin = (() => {
  try {
    const parsed = new URL(
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
      "http://next.local",
    );
    return parsed.origin === "http://next.local" ? "'self'" : parsed.origin;
  } catch {
    return "'self'";
  }
})();
const cspReportOnly = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin}`,
].join("; ");

const nextConfig: NextConfig = {
  /* config options here */
  // Izinkan hostname acak Quick Tunnel mengakses aset dan endpoint dev Next.js.
  allowedDevOrigins: ["*.trycloudflare.com"],
  poweredByHeader: false,
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "X-Frame-Options", value: "DENY" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        { key: "Content-Security-Policy-Report-Only", value: cspReportOnly },
      ],
    }];
  },
  // Relative API URLs use the same-origin proxy in development and production.
  async rewrites() {
    const publicApiUrl = process.env.NEXT_PUBLIC_API_URL ?? "/api/v1";
    if (!publicApiUrl.startsWith("/")) return [];
    const apiProxyTarget = (process.env.API_PROXY_TARGET ?? "http://localhost:4000").replace(/\/$/, "");

    return [
      {
        source: "/api/:path*",
        destination: `${apiProxyTarget}/api/:path*`,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default withBundleAnalyzer(nextConfig);
