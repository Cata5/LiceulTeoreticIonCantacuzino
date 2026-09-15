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

const isProduction = process.env.NODE_ENV === "production";

const scriptSrcDirective = isProduction
  ? "script-src 'self' 'unsafe-inline'"
  : "script-src 'self' 'unsafe-inline' 'unsafe-eval'";

const cspDirectives = [
  "default-src 'self'",
  scriptSrcDirective,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://images.unsplash.com https://liceulteoreticioncantacuzino.ro",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' https://mozilla.github.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

if (isProduction) {
  cspDirectives.push("upgrade-insecure-requests");
}

const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: cspDirectives.join("; "),
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "X-DNS-Prefetch-Control",
    value: "off",
  },
];

type ProxyBodySizeLimit = NonNullable<
  NonNullable<NextConfig["experimental"]>["proxyClientMaxBodySize"]
>;

const proxyClientMaxBodySize: ProxyBodySizeLimit =
  (process.env.ADMIN_PROXY_CLIENT_MAX_BODY_SIZE as
    | ProxyBodySizeLimit
    | undefined) ?? "40mb";

if (isProduction) {
  securityHeaders.push({
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains; preload",
  });
}

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    proxyClientMaxBodySize,
  },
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
  images: {
    unoptimized: isGithubPagesBuild,
    maximumRedirects: 0,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
        search: "?auto=format&fit=crop&w=1200&q=80",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
        search: "?auto=format&fit=crop&w=1600&q=80",
      },
      {
        protocol: "https",
        hostname: "liceulteoreticioncantacuzino.ro",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/public/:path*",
        destination: "/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
