import type { NextConfig } from "next";
import hostDev from "../hostDev.json";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: [hostDev.host, "192.168.*.*", "172.*.*.*", "10.*.*.*"],
};

export default nextConfig;