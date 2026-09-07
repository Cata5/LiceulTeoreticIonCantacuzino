import "server-only";

import type { NextRequest } from "next/server";

import {
  type AdminSession,
  verifyAdminSessionToken,
} from "@/lib/server/security/auth";
import { SESSION_COOKIE_NAME } from "@/lib/server/security/constants";
import { isValidCsrfRequest } from "@/lib/server/security/csrf";
import { jsonError } from "@/lib/server/security/response";

export type AdminGuardResult =
  | {
      ok: true;
      session: AdminSession;
    }
  | {
      ok: false;
      response: Response;
    };

export async function requireAdminSession(
  request: NextRequest,
  options: { requireCsrf?: boolean } = {}
): Promise<AdminGuardResult> {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return {
      ok: false,
      response: jsonError(401, "Unauthorized"),
    };
  }

  const userAgent = request.headers.get("user-agent") ?? undefined;
  const session = await verifyAdminSessionToken(token, { userAgent });

  if (!session || session.role !== "admin") {
    return {
      ok: false,
      response: jsonError(401, "Unauthorized"),
    };
  }

  if (options.requireCsrf && !isValidCsrfRequest(request, session)) {
    return {
      ok: false,
      response: jsonError(403, "Forbidden"),
    };
  }

  return {
    ok: true,
    session,
  };
}
