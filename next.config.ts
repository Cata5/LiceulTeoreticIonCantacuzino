import type { NextConfig } from "next";

const isGithubPagesBuild = process.env.NEXT_DEPLOY_TARGET === "gh-pages";

const nextConfig: NextConfig = {
  ...(isGithubPagesBuild
    ? {
        output: "export",
        trailingSlash: true,
      }
    : {}),
  images: {
    unoptimized: isGithubPagesBuild,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "mozilla.github.io",
      },
    ],
  },
};

export default nextConfig;
