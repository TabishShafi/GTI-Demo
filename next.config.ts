import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PDF uploads go through a Server Action (default limit 1MB). Vercel caps request bodies at 4.5MB.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
};

export default nextConfig;
