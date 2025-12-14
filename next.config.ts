import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Disable static generation for global-error page to avoid context issues
  experimental: {
    // Opt out of React strict mode for builds
  },
  // Configure turbopack root
  turbopack: {
    root: __dirname,
  },
  // Use dynamic rendering for pages with client-only hooks
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
  },
};

export default nextConfig;
