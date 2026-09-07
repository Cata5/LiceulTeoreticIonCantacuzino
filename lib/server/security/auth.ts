import "server-only";

import { createHash, randomBytes } from "node:crypto";

import type { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

import {
  CSRF_COOKIE_NAME,
  SESSION_COOKIE_NAME,
} from "@/lib/server/security/constants";
import { getAuthConfig, isProductionEnvironment } from "@/lib/server/security/env";

declare global {
  var __adminSessionEpoch: string | undefined;
}

function getSessionEpoch(): string {
  if (!globalThis.__adminSessionEpoch) {
    globalThis.__adminSessionEpoch = `epoch_${Date.now()}`;
  }
  return globalThis.__adminSessionEpoch;
}

export function invalidateAllAdminSessions(): void {
  globalThis.__adminSessionEpoch = `epoch_${Date.now()}_${randomBytes(8).toString("hex")}`;
}

export function getClientFingerprint(userAgent?: string): string {
  if (!userAgent || userAgent.trim().length === 0) {
    return "none";
  }
  return createHash("sha256").update(userAgent.trim()).digest("hex").slice(0, 16);
}

export type AdminSession = {
  username: string;
  role: "admin";
  csrfToken: string;
  issuedAt: number;
  expiresAt: number;
  fingerprint?: string;
};

type AdminJwtPayload = {
  username: string;
  role: "admin";
  csrf: string;
  epoch: string;
  fp?: string;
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
  userAgent?: string;
}) {
  const config = getAuthConfig();
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = nowSeconds + config.sessionDurationSeconds;
  const fp = getClientFingerprint(input.userAgent);

  const token = await new SignJWT({
    username: input.username,
    role: "admin",
    csrf: input.csrfToken,
    epoch: getSessionEpoch(),
    fp,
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

export async function verifyAdminSessionToken(
  token: string,
  options?: { userAgent?: string }
): Promise<AdminSession | null> {
  try {
    const { payload } = await jwtVerify(token, getSigningKey(), {
      algorithms: ["HS256"],
    });

    const username = typeof payload.username === "string" ? payload.username : null;
    const role = payload.role === "admin" ? "admin" : null;
    const csrfToken = typeof payload.csrf === "string" ? payload.csrf : null;
    const epoch = typeof payload.epoch === "string" ? payload.epoch : null;
    const issuedAt = typeof payload.iat === "number" ? payload.iat : null;
    const expiresAt = typeof payload.exp === "number" ? payload.exp : null;
    const fingerprint = typeof payload.fp === "string" ? payload.fp : undefined;

    if (!username || !role || !csrfToken || !issuedAt || !expiresAt || !epoch) {
      return null;
    }

    if (epoch !== getSessionEpoch()) {
      return null;
    }

    if (options?.userAgent && fingerprint && fingerprint !== "none") {
      const expectedFingerprint = getClientFingerprint(options.userAgent);
      if (fingerprint !== expectedFingerprint) {
        return null;
      }
    }

    return {
      username,
      role,
      csrfToken,
      issuedAt,
      expiresAt,
      fingerprint,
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

export type TotpSetupPayload = {
  username: string;
  secret: string;
};

export async function createTotpSetupToken(input: TotpSetupPayload): Promise<string> {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const expiresAt = nowSeconds + 10 * 60; // 10 minutes valid

  return new SignJWT({
    type: "totp_setup",
    username: input.username,
    secret: input.secret,
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt(nowSeconds)
    .setExpirationTime(expiresAt)
    .sign(getSigningKey());
}

export async function verifyTotpSetupToken(token: string): Promise<TotpSetupPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSigningKey(), {
      algorithms: ["HS256"],
    });

    if (
      payload.type === "totp_setup" &&
      typeof payload.username === "string" &&
      typeof payload.secret === "string"
    ) {
      return {
        username: payload.username,
        secret: payload.secret,
      };
    }

    return null;
  } catch {
    return null;
  }
}

