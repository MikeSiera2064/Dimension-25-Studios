import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  allowedDevOrigins: ["deflation-elongated-uniquely.ngrok-free.dev", "localhost:3000"],
  async redirects() {
    return [
      {
        source: "/portfolio",
        destination: "/work",
        permanent: true,
      },
      {
        source: "/about-us",
        destination: "/about",
        permanent: true,
      },
      {
        source: "/hire-us",
        destination: "/start-a-project",
        permanent: true,
      },
      {
        source: "/services/web-development",
        destination: "/services/technology",
        permanent: true,
      },
      {
        source: "/services/branding-and-design",
        destination: "/services/design",
        permanent: true,
      },
      {
        source: "/services/media-production",
        destination: "/services/media",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
