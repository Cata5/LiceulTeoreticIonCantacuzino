import "server-only";

import { randomBytes } from "node:crypto";

import type { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/server/security/constants";
import { getAuthConfig, isProductionEnvironment } from "@/lib/server/security/env";

export type AdminSession = {
  username: string;
  role: "admin";
  csrfToken: string;
  issuedAt: number;
  expiresAt: number;
};

type AdminJwtPayload = {
  username: string;
  role: "admin";
  csrf: string;
};

const textEncoder = new TextEncoder();

function getSigningKey() {
  return textEncoder.encode(getAuthConfig().jwtSecret);
}

export function createCsrfToken() {
  return randomBytes(32).toString("hex");
}

export async function createAdminSessionToken(input: {
  username: string;
  csrfToken: string;
}) {
  const config = getAuthConfig();
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = nowSeconds + config.sessionDurationSeconds;

  const token = await new SignJWT({
    username: input.username,
    role: "admin",
    csrf: input.csrfToken,
  } satisfies AdminJwtPayload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt(nowSeconds)
    .setExpirationTime(expiresAt)
    .sign(getSigningKey());

  return {
    token,
    expiresAt,
  };
}

export async function verifyAdminSessionToken(token: string): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSigningKey(), {
      algorithms: ["HS256"],
    });

    const username = typeof payload.username === "string" ? payload.username : null;
    const role = payload.role === "admin" ? "admin" : null;
    const csrfToken = typeof payload.csrf === "string" ? payload.csrf : null;
    const issuedAt = typeof payload.iat === "number" ? payload.iat : null;
    const expiresAt = typeof payload.exp === "number" ? payload.exp : null;

    if (!username || !role || !csrfToken || !issuedAt || !expiresAt) {
      return null;
    }

    return {
      username,
      role,
      csrfToken,
      issuedAt,
      expiresAt,
    };
  } catch {
    return null;
  }
}

function sharedCookieOptions() {
  return {
    path: "/",
    sameSite: "strict" as const,
    secure: isProductionEnvironment(),
  };
}

export function setAdminSessionCookies(
  response: NextResponse,
  sessionToken: string,
  csrfToken: string
) {
  const options = sharedCookieOptions();
  const { sessionDurationSeconds } = getAuthConfig();

  response.cookies.set({
    ...options,
    name: SESSION_COOKIE_NAME,
    value: sessionToken,
    httpOnly: true,
    maxAge: sessionDurationSeconds,
  });

  response.cookies.set({
    ...options,
    name: CSRF_COOKIE_NAME,
    value: csrfToken,
    httpOnly: false,
    maxAge: sessionDurationSeconds,
  });
}

export function clearAdminSessionCookies(response: NextResponse) {
  const options = sharedCookieOptions();

  response.cookies.set({
    ...options,
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    maxAge: 0,
  });

  response.cookies.set({
    ...options,
    name: CSRF_COOKIE_NAME,
    value: "",
    httpOnly: false,
    maxAge: 0,
  });
}
