import type { NextResponse } from "next/server";

import type { RateLimitResult } from "@/lib/server/security/rate-limit";

const BASE_NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
};

export function noStoreHeaders(extraHeaders: Record<string, string> = {}) {
  return {
    ...BASE_NO_STORE_HEADERS,
    ...extraHeaders,
  };
}

export function jsonError(status: number, message: string, headers: Record<string, string> = {}) {
  return Response.json(
    { error: message },
    {
      status,
      headers: noStoreHeaders(headers),
    }
  );
}

export function addRateLimitHeaders(
  response: NextResponse | Response,
  rateLimit: RateLimitResult
) {
  response.headers.set("X-RateLimit-Limit", String(rateLimit.limit));
  response.headers.set("X-RateLimit-Remaining", String(rateLimit.remaining));
  response.headers.set("Retry-After", String(rateLimit.retryAfterSeconds));
}

export function logServerError(context: string, error: unknown) {
  console.error(`[${context}]`, error);
}
