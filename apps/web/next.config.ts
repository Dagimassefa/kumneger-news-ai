import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: ".next-runtime",
  experimental: {
    typedRoutes: true
  }
};

export default nextConfig;
