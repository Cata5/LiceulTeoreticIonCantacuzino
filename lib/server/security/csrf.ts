import "server-only";

import { timingSafeEqual } from "node:crypto";

import type { NextRequest } from "next/server";

import type { AdminSession } from "@/lib/server/security/auth";
import { CSRF_COOKIE_NAME } from "@/lib/server/security/constants";

function safeEquals(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function isValidCsrfRequest(request: NextRequest, session: AdminSession) {
  const csrfFromHeader = request.headers.get("x-csrf-token");
  const csrfFromCookie = request.cookies.get(CSRF_COOKIE_NAME)?.value;

  if (!csrfFromHeader || !csrfFromCookie) {
    return false;
  }

  return (
    safeEquals(csrfFromHeader, csrfFromCookie) &&
    safeEquals(csrfFromHeader, session.csrfToken)
  );
}
