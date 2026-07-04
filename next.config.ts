import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Crests/banderas servidos por football-data.org (vía nuestra API)
    remotePatterns: [
      {
        protocol: "https",
        hostname: "crests.football-data.org",
      },
      // Fotos de jugadores (backfill desde Wikipedia)
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
    ],
  },
};

export default nextConfig;
