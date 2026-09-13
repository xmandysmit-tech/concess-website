import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "concess.nl" },
      { protocol: "https", hostname: "pub-0a2268ca13214dd581503b40f591998c.r2.dev" },
    ],
  },
};

export default nextConfig;
