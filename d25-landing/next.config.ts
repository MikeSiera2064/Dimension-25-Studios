import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    root: __dirname,
  },
  allowedDevOrigins: ["deflation-elongated-uniquely.ngrok-free.dev", "localhost:3000"],
};

export default nextConfig;
