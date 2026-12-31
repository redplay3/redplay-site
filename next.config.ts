import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/links", destination: "/links.html" }];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "vpsocmwsvwyavrmduzth.supabase.co" },
      { protocol: "https", hostname: "i.ytimg.com" },
    ],
  },
  async redirects() {
    return [
      { source: "/news/:key", destination: "/#news/:key", permanent: false },
      {
        source: "/publications/main-replica",
        destination: "/lineage-2/main/updates/replica",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
