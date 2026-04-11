import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createAdminSessionToken,
  createCsrfToken,
  setAdminSessionCookies,
} from "@/lib/server/security/auth";
import { logLoginAttempt } from "@/lib/server/security/audit-log";
import { MAX_LOGIN_BODY_BYTES } from "@/lib/server/security/constants";
import { getAuthConfig } from "@/lib/server/security/env";
import { getClientIp, getUserAgent } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";

export const runtime = "nodejs";

const LOGIN_ATTEMPT_LIMIT = 5;
const LOGIN_ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const DUMMY_BCRYPT_HASH = "$2b$12$4S71rH2AykIcmYv9L7zs6OC7a8BvN7fCGDVx6u7H3X4z4ArYdA6x2";

const loginPayloadSchema = z
  .object({
    username: z.string().trim().min(1).max(64),
    password: z.string().min(8).max(200),
  })
  .strict();

function isBodyTooLarge(request: NextRequest, maxBytes: number) {
  const contentLengthHeader = request.headers.get("content-length");

  if (!contentLengthHeader) {
    return false;
  }

  const contentLength = Number(contentLengthHeader);

  if (!Number.isFinite(contentLength) || contentLength < 0) {
    return true;
  }

  return contentLength > maxBytes;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  const rateLimit = checkRateLimit({
    key: `admin:login:${ip}`,
    limit: LOGIN_ATTEMPT_LIMIT,
    windowMs: LOGIN_ATTEMPT_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Too many login attempts. Try again later." },
      { status: 429, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    await logLoginAttempt({
      username: "unknown",
      success: false,
      ip,
      userAgent,
      reason: "rate_limited",
    });

    return response;
  }

  if (isBodyTooLarge(request, MAX_LOGIN_BODY_BYTES)) {
    return jsonError(413, "Request body too large");
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsedPayload = loginPayloadSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid login payload");
  }

  let authConfig: ReturnType<typeof getAuthConfig>;

  try {
    authConfig = getAuthConfig();
  } catch (error) {
    logServerError("admin-login-config", error);
    return jsonError(500, "Authentication is not configured");
  }

  const username = parsedPayload.data.username;

  const passwordHashToCompare =
    username === authConfig.adminUsername
      ? authConfig.adminPasswordHash
      : DUMMY_BCRYPT_HASH;

  let isPasswordValid = false;

  try {
    isPasswordValid = await bcrypt.compare(
      parsedPayload.data.password,
      passwordHashToCompare
    );
  } catch (error) {
    logServerError("admin-login-compare", error);
    return jsonError(500, "Unable to complete login");
  }

  if (username !== authConfig.adminUsername || !isPasswordValid) {
    const response = NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    await logLoginAttempt({
      username,
      success: false,
      ip,
      userAgent,
      reason: "invalid_credentials",
    });

    return response;
  }

  try {
    const csrfToken = createCsrfToken();
    const session = await createAdminSessionToken({
      username: authConfig.adminUsername,
      csrfToken,
    });

    const response = NextResponse.json(
      { ok: true, username: authConfig.adminUsername },
      { headers: noStoreHeaders() }
    );

    setAdminSessionCookies(response, session.token, csrfToken);
    addRateLimitHeaders(response, rateLimit);

    await logLoginAttempt({
      username: authConfig.adminUsername,
      success: true,
      ip,
      userAgent,
    });

    return response;
  } catch (error) {
    logServerError("admin-login", error);
    return jsonError(500, "Unable to complete login");
  }
}
