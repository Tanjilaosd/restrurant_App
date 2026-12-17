import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // শুধু dev মোডে: ফোন/অন্য ডিভাইস থেকে LAN IP দিয়ে খুললে Next.js যেন ব্লক না করে
  allowedDevOrigins: ["192.168.0.111"],
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
