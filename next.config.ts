import type { NextConfig } from "next";

const isGithubPagesBuild = process.env.NEXT_DEPLOY_TARGET === "gh-pages";
const repositorySlug = process.env.GITHUB_REPOSITORY ?? "";
const [repositoryOwner, repositoryName] = repositorySlug.split("/");
const isUserOrOrgPagesRepo =
  Boolean(repositoryOwner) &&
  Boolean(repositoryName) &&
  repositoryName.toLowerCase() === `${repositoryOwner.toLowerCase()}.github.io`;

const githubPagesBasePath =
  isGithubPagesBuild && repositoryName && !isUserOrOrgPagesRepo
    ? `/${repositoryName}`
    : "";

const nextConfig: NextConfig = {
  ...(isGithubPagesBuild
    ? {
        output: "export",
        trailingSlash: true,
        ...(githubPagesBasePath
          ? {
              basePath: githubPagesBasePath,
              assetPrefix: githubPagesBasePath,
            }
          : {}),
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: githubPagesBasePath,
  },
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
