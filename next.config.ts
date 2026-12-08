import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: ["api", "dicebear", "com"].join("."),
      },
      {
        protocol: "https",
        hostname: ["avatars", "githubusercontent", "com"].join("."),
      },
      {
        protocol: "https",
        hostname: ["lh3", "googleusercontent", "com"].join("."),
      },
    ],
  },
};

export default nextConfig;
