import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/holomap',
  images: { unoptimized: true },
};

export default nextConfig;
