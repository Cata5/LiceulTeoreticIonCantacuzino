import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import {
  clearAdminSessionCookies,
  verifyAdminSessionToken,
} from "@/lib/server/security/auth";
import { SESSION_COOKIE_NAME } from "@/lib/server/security/constants";

const ADMIN_LOGIN_PAGE_PATH = "/admin/login";
const ADMIN_LOGIN_API_PATH = "/api/admin/login";
const IMAGE_OPTIMIZER_PATH = "/_next/image";
const NEXT_STATIC_PREFIX = "/_next/static/";
const MAX_IMAGE_URL_LENGTH = 2048;
const IMAGE_WIDTH_MIN = 16;
const IMAGE_WIDTH_MAX = 3840;
const IMAGE_QUALITY_MIN = 1;
const IMAGE_QUALITY_MAX = 100;
const publicBasePath = process.env.__NEXT_ROUTER_BASEPATH ?? "";
const ALLOWED_UNSPLASH_SEARCH_VALUES = new Set([
  "?auto=format&fit=crop&w=1200&q=80",
  "?auto=format&fit=crop&w=1600&q=80",
]);
const ALLOWED_LOCAL_IMAGE_PATHS = ["/favicon.ico", "/icon.png"];
const ALLOWED_LOCAL_IMAGE_PREFIXES = ["/images/", "/uploads/", "/logo/"];

function stripBasePath(pathname: string) {
  if (!publicBasePath || publicBasePath === "/") {
    return pathname;
  }

  if (pathname === publicBasePath) {
    return "/";
  }

  if (pathname.startsWith(`${publicBasePath}/`)) {
    return pathname.slice(publicBasePath.length);
  }

  return pathname;
}

function addBasePath(pathname: string) {
  if (!publicBasePath || publicBasePath === "/") {
    return pathname;
  }

  return `${publicBasePath}${pathname}`;
}

function isAdminApiRoute(pathname: string) {
  return pathname.startsWith("/api/admin/");
}

function isAdminPageRoute(pathname: string) {
  return pathname === "/admin" || pathname.startsWith("/admin/");
}

function isPublicAdminRoute(pathname: string) {
  return pathname === ADMIN_LOGIN_PAGE_PATH || pathname === ADMIN_LOGIN_API_PATH;
}

function isMalformedStaticAssetPath(pathname: string) {
  return (
    pathname.startsWith(NEXT_STATIC_PREFIX) &&
    pathname.endsWith("/") &&
    /\.[a-z0-9]+\/$/i.test(pathname)
  );
}

function isValidImageWidth(widthValue: string | null) {
  if (!widthValue || !/^\d{1,4}$/.test(widthValue)) {
    return false;
  }

  const width = Number(widthValue);
  return Number.isInteger(width) && width >= IMAGE_WIDTH_MIN && width <= IMAGE_WIDTH_MAX;
}

function isValidImageQuality(qualityValue: string | null) {
  if (!qualityValue || !/^\d{1,3}$/.test(qualityValue)) {
    return false;
  }

  const quality = Number(qualityValue);
  return (
    Number.isInteger(quality) &&
    quality >= IMAGE_QUALITY_MIN &&
    quality <= IMAGE_QUALITY_MAX
  );
}

function isAllowedLocalImagePath(urlValue: string) {
  const normalizedUrlValue = stripBasePath(urlValue);

  if (!normalizedUrlValue.startsWith("/") || normalizedUrlValue.startsWith("//")) {
    return false;
  }

  if (normalizedUrlValue.includes("..") || /%(2e|2f|5c)/i.test(normalizedUrlValue)) {
    return false;
  }

  if (ALLOWED_LOCAL_IMAGE_PATHS.includes(normalizedUrlValue)) {
    return true;
  }

  return ALLOWED_LOCAL_IMAGE_PREFIXES.some((prefix) => normalizedUrlValue.startsWith(prefix));
}

function isAllowedImageOptimizerUrl(urlValue: string) {
  if (urlValue.length > MAX_IMAGE_URL_LENGTH) {
    return false;
  }

  if (/[<>"'`]/.test(urlValue)) {
    return false;
  }

  if (urlValue.startsWith("/")) {
    return isAllowedLocalImagePath(urlValue);
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(urlValue);
  } catch {
    return false;
  }

  return (
    parsedUrl.protocol === "https:" &&
    parsedUrl.username.length === 0 &&
    parsedUrl.password.length === 0 &&
    parsedUrl.hostname === "images.unsplash.com" &&
    parsedUrl.pathname.startsWith("/photo-") &&
    parsedUrl.hash.length === 0 &&
    ALLOWED_UNSPLASH_SEARCH_VALUES.has(parsedUrl.search)
  );
}

function getInvalidImageResponse() {
  const response = NextResponse.json(
    { error: "Invalid image optimization parameters" },
    { status: 400 },
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function getStaticAssetNotFoundResponse() {
  return new NextResponse("Not Found", {
    status: 404,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function getUnauthorizedResponse(request: NextRequest, isApiRoute: boolean) {
  if (isApiRoute) {
    const response = NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    clearAdminSessionCookies(response);
    return response;
  }

  const response = NextResponse.redirect(new URL(addBasePath(ADMIN_LOGIN_PAGE_PATH), request.url));
  clearAdminSessionCookies(response);
  return response;
}

export async function proxy(request: NextRequest) {
  const pathname = stripBasePath(request.nextUrl.pathname);

  if (isMalformedStaticAssetPath(pathname)) {
    return getStaticAssetNotFoundResponse();
  }

  if (pathname === IMAGE_OPTIMIZER_PATH) {
    const imageUrl = request.nextUrl.searchParams.get("url");
    const width = request.nextUrl.searchParams.get("w");
    const quality = request.nextUrl.searchParams.get("q");

    if (
      !imageUrl ||
      !isAllowedImageOptimizerUrl(imageUrl) ||
      !isValidImageWidth(width) ||
      !isValidImageQuality(quality)
    ) {
      return getInvalidImageResponse();
    }

    return NextResponse.next();
  }

  const adminApiRoute = isAdminApiRoute(pathname);
  const adminPageRoute = isAdminPageRoute(pathname);

  if (!adminApiRoute && !adminPageRoute) {
    return NextResponse.next();
  }

  if (isPublicAdminRoute(pathname)) {
    if (pathname === ADMIN_LOGIN_PAGE_PATH) {
      const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

      if (!token) {
        return NextResponse.next();
      }

      const session = await verifyAdminSessionToken(token);

      if (!session || session.role !== "admin") {
        const response = NextResponse.next();
        clearAdminSessionCookies(response);
        return response;
      }

      return NextResponse.redirect(new URL(addBasePath("/admin"), request.url));
    }

    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return getUnauthorizedResponse(request, adminApiRoute);
  }

  const session = await verifyAdminSessionToken(token);

  if (!session || session.role !== "admin") {
    return getUnauthorizedResponse(request, adminApiRoute);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-admin-user", session.username);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/_next/image",
    "/_next/static/:path*",
  ],
};
