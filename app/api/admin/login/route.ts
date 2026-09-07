import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createAdminSessionToken,
  createCsrfToken,
  createTotpSetupToken,
  setAdminSessionCookies,
  verifyTotpSetupToken,
} from "@/lib/server/security/auth";
import { logLoginAttempt } from "@/lib/server/security/audit-log";
import { MAX_LOGIN_BODY_BYTES } from "@/lib/server/security/constants";
import { getAuthConfig } from "@/lib/server/security/env";
import {
  getAccountLockoutStatus,
  getLastUsedTotpStep,
  recordFailedLoginAttempt,
  recordUsedTotpStep,
  resetAccountLockout,
} from "@/lib/server/security/lockout";
import { getClientIp, getUserAgent } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";
import {
  generateTotpQrDataUrl,
  generateTotpSecret,
  generateTotpUri,
  getActiveTotpSecret,
  saveTotpSecret,
  verifyTotp,
} from "@/lib/server/security/totp";

export const runtime = "nodejs";

const LOGIN_ATTEMPT_LIMIT = 5;
const LOGIN_ATTEMPT_WINDOW_MS = 10 * 60 * 1000;
const DUMMY_BCRYPT_HASH = "$2b$12$4S71rH2AykIcmYv9L7zs6OC7a8BvN7fCGDVx6u7H3X4z4ArYdA6x2";

const standardLoginSchema = z
  .object({
    action: z.literal("login").optional(),
    username: z.string().trim().min(1).max(64),
    password: z.string().min(8).max(200),
    totpCode: z.string().trim().max(10).optional(),
  })
  .strict();

const confirmSetupSchema = z
  .object({
    action: z.literal("confirm-setup"),
    setupToken: z.string().min(20),
    totpCode: z.string().trim().min(6).max(10),
  })
  .strict();

const loginRequestSchema = z.union([standardLoginSchema, confirmSetupSchema]);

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

export async function GET() {
  const activeTotp = getActiveTotpSecret();
  const lockout = getAccountLockoutStatus();

  return NextResponse.json(
    {
      totpRequired: Boolean(activeTotp),
      isSetupRequired: !activeTotp,
      isLocked: lockout.isLocked,
      remainingSeconds: lockout.remainingSeconds,
    },
    { headers: noStoreHeaders() }
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  // 1. Persistent account lockout verification
  const initialLockout = getAccountLockoutStatus();
  if (initialLockout.isLocked) {
    const minutes = Math.ceil(initialLockout.remainingSeconds / 60);
    return NextResponse.json(
      {
        error: `Contul este temporar blocat din cauza încercărilor multiple eșuate. Reîncercați peste ${minutes} ${minutes === 1 ? "minut" : "minute"}.`,
        isLocked: true,
        remainingSeconds: initialLockout.remainingSeconds,
      },
      {
        status: 423,
        headers: noStoreHeaders({ "Retry-After": String(initialLockout.remainingSeconds) }),
      }
    );
  }

  // 2. IP-based rate limiting
  const rateLimit = checkRateLimit({
    key: `admin:login:ip:${ip}`,
    limit: LOGIN_ATTEMPT_LIMIT,
    windowMs: LOGIN_ATTEMPT_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Prea multe încercări de conectare. Reîncercați mai târziu." },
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
    return jsonError(413, "Corpul cererii este prea mare");
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError(400, "Format JSON invalid");
  }

  const parsedPayload = loginRequestSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Date de autentificare invalide");
  }

  const requestData = parsedPayload.data;

  // --------------------------------------------------------------------------
  // BRANCH A: Confirm First-Time 2FA Setup
  // --------------------------------------------------------------------------
  if (requestData.action === "confirm-setup") {
    const setupData = await verifyTotpSetupToken(requestData.setupToken);

    if (!setupData) {
      return NextResponse.json(
        { error: "Sesiunea de configurare 2FA a expirat. Autentificați-vă din nou." },
        { status: 400, headers: noStoreHeaders() }
      );
    }

    const totpResult = verifyTotp(requestData.totpCode, setupData.secret, { window: 1 });

    if (!totpResult.valid) {
      const lockoutStatus = recordFailedLoginAttempt();

      await logLoginAttempt({
        username: setupData.username,
        success: false,
        ip,
        userAgent,
        reason: "invalid_setup_totp",
      });

      const response = NextResponse.json(
        {
          error: "Codul de verificare 2FA este incorect. Asigurați-vă că ceasul dispozitivului este sincronizat și reîncercați.",
          isLocked: lockoutStatus.isLocked,
          remainingSeconds: lockoutStatus.remainingSeconds,
        },
        { status: 401, headers: noStoreHeaders() }
      );

      addRateLimitHeaders(response, rateLimit);
      return response;
    }

    // Save secret permanently to SQLite metadata
    saveTotpSecret(setupData.secret);
    recordUsedTotpStep(totpResult.step);
    resetAccountLockout();

    try {
      const csrfToken = createCsrfToken();
      const session = await createAdminSessionToken({
        username: setupData.username,
        csrfToken,
        userAgent,
      });

      const response = NextResponse.json(
        { ok: true, username: setupData.username },
        { headers: noStoreHeaders() }
      );

      setAdminSessionCookies(response, session.token, csrfToken);
      addRateLimitHeaders(response, rateLimit);

      await logLoginAttempt({
        username: setupData.username,
        success: true,
        ip,
        userAgent,
        reason: "2fa_setup_completed",
      });

      return response;
    } catch (error) {
      logServerError("admin-setup-session", error);
      return jsonError(500, "Eroare la crearea sesiunii de administrare");
    }
  }

  // --------------------------------------------------------------------------
  // BRANCH B: Standard Login / Credential Verification
  // --------------------------------------------------------------------------
  let authConfig: ReturnType<typeof getAuthConfig>;

  try {
    authConfig = getAuthConfig();
  } catch (error) {
    logServerError("admin-login-config", error);
    return jsonError(500, "Autentificarea nu este configurată pe server");
  }

  const username = requestData.username;

  // 3. Username-based rate limiting
  const userRateLimit = checkRateLimit({
    key: `admin:login:user:${username.toLowerCase()}`,
    limit: LOGIN_ATTEMPT_LIMIT,
    windowMs: LOGIN_ATTEMPT_WINDOW_MS,
  });

  if (!userRateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Prea multe încercări pentru acest cont. Reîncercați mai târziu." },
      { status: 429, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, userRateLimit);

    await logLoginAttempt({
      username,
      success: false,
      ip,
      userAgent,
      reason: "user_rate_limited",
    });

    return response;
  }

  // 4. Password comparison
  const passwordHashToCompare =
    username === authConfig.adminUsername
      ? authConfig.adminPasswordHash
      : DUMMY_BCRYPT_HASH;

  let isPasswordValid = false;

  try {
    isPasswordValid = await bcrypt.compare(
      requestData.password,
      passwordHashToCompare
    );
  } catch (error) {
    logServerError("admin-login-compare", error);
    return jsonError(500, "Eroare la procesarea autentificării");
  }

  if (username !== authConfig.adminUsername || !isPasswordValid) {
    const lockoutStatus = recordFailedLoginAttempt();

    await logLoginAttempt({
      username,
      success: false,
      ip,
      userAgent,
      reason: "invalid_credentials",
    });

    const errorMessage = lockoutStatus.isLocked
      ? `Credențiale invalide. Contul a fost blocat pentru ${Math.ceil(lockoutStatus.remainingSeconds / 60)} minute.`
      : "Utilizator sau parolă incorectă.";

    const response = NextResponse.json(
      {
        error: errorMessage,
        isLocked: lockoutStatus.isLocked,
        remainingSeconds: lockoutStatus.remainingSeconds,
      },
      { status: 401, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);
    return response;
  }

  // 5. Check if 2FA is active
  const activeTotpSecret = getActiveTotpSecret();

  // CASE 1: 2FA is NOT yet configured -> Trigger First-Time Setup Screen
  if (!activeTotpSecret) {
    const tempSecret = generateTotpSecret(20);
    const otpauthUri = generateTotpUri({
      username: authConfig.adminUsername,
      secretBase32: tempSecret,
    });
    const qrCodeDataUrl = await generateTotpQrDataUrl(otpauthUri);
    const setupToken = await createTotpSetupToken({
      username: authConfig.adminUsername,
      secret: tempSecret,
    });

    return NextResponse.json(
      {
        isSetupRequired: true,
        setup: {
          secret: tempSecret,
          qrCodeDataUrl,
          otpauthUri,
          setupToken,
        },
      },
      { headers: noStoreHeaders() }
    );
  }

  // CASE 2: 2FA IS already configured -> Verify 6-digit TOTP code
  const totpCode = requestData.totpCode?.trim() ?? "";

  if (!totpCode) {
    return NextResponse.json(
      {
        error: "Introduceți codul 2FA din aplicația de autentificare.",
        totpRequired: true,
      },
      { status: 400, headers: noStoreHeaders() }
    );
  }

  const lastUsedStep = getLastUsedTotpStep();
  const totpResult = verifyTotp(totpCode, activeTotpSecret, {
    lastUsedStep,
    window: 1,
  });

  if (!totpResult.valid) {
    const lockoutStatus = recordFailedLoginAttempt();

    await logLoginAttempt({
      username,
      success: false,
      ip,
      userAgent,
      reason: "invalid_totp",
    });

    const response = NextResponse.json(
      {
        error: "Codul 2FA este incorect sau a expirat.",
        totpRequired: true,
        isLocked: lockoutStatus.isLocked,
        remainingSeconds: lockoutStatus.remainingSeconds,
      },
      { status: 401, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);
    return response;
  }

  recordUsedTotpStep(totpResult.step);

  // 6. Successful authentication
  resetAccountLockout();

  try {
    const csrfToken = createCsrfToken();
    const session = await createAdminSessionToken({
      username: authConfig.adminUsername,
      csrfToken,
      userAgent,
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
    return jsonError(500, "Eroare la generarea sesiunii");
  }
}
