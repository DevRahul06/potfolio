import type { NextConfig } from "next";

const backendApiBase = (
  process.env.NEXT_PUBLIC_API_BASE ??
  "https://blog-backend-srur.onrender.com/api/v1"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${backendApiBase}/:path*`,
      },
    ];
  },
};

export default nextConfig;
