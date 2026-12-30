import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * React Compiler — stable in Next.js 16.
   * Automatically memoizes components and hooks.
   * Eliminates the need for useCallback, useMemo, React.memo.
   * Uses SWC-optimized analysis: only compiles relevant files.
   */
  reactCompiler: true,

  typedRoutes: true,

  // For the Docker image: the server with only what it uses.
  output: "standalone",

  // The welcome page became a window of the dashboard. "/bienvenue" is its former address.
  redirects: async () =>
    ["/welcome", "/bienvenue"].map((source) => ({ source, destination: "/dashboard", permanent: false })),

  images: {
    remotePatterns: [
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "media.licdn.com" },
    ],
  },
};

export default nextConfig;
