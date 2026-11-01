import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: [
    ...(process.env.DEV_HOST ? [process.env.DEV_HOST] : []),
    "192.168.*.*",
    "172.*.*.*",
    "10.*.*.*",
  ],
};

export default nextConfig;