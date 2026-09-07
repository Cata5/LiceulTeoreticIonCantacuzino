import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  clearAdminSessionCookies,
  invalidateAllAdminSessions,
} from "@/lib/server/security/auth";
import { logLogout } from "@/lib/server/security/audit-log";
import { requireAdminSession } from "@/lib/server/security/guard";
import { getClientIp, getUserAgent } from "@/lib/server/security/request";
import { noStoreHeaders } from "@/lib/server/security/response";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request, { requireCsrf: true });

  if (!auth.ok) {
    return auth.response;
  }

  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  invalidateAllAdminSessions();

  const response = NextResponse.json({ ok: true }, { headers: noStoreHeaders() });
  clearAdminSessionCookies(response);

  await logLogout({
    username: auth.session.username,
    ip,
    userAgent,
  });

  return response;
}
