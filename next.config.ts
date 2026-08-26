import type { NextConfig } from "next";

const isExport = process.env.BUILD_TARGET === "mobile" || process.env.NEXT_EXPORT === "true";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  ...(isExport ? { output: "export" } : {}),
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
