import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import {
  getAdminEntities,
  isAdminEntity,
  readEntity,
  writeEntity,
} from "@/lib/server/content-store";
import { logAdminContentChange } from "@/lib/server/security/audit-log";
import { MAX_JSON_BODY_BYTES } from "@/lib/server/security/constants";
import { requireAdminSession } from "@/lib/server/security/guard";
import { getClientIp, getUserAgent } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";
import {
  parseAdminUpdatePayload,
  parseAndSanitizeEntityData,
} from "@/lib/server/validation/admin-content";

export const runtime = "nodejs";

const CONTENT_WRITE_LIMIT = 30;
const CONTENT_WRITE_WINDOW_MS = 5 * 60 * 1000;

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

export async function GET(request: NextRequest) {
  const auth = await requireAdminSession(request);

  if (!auth.ok) {
    return auth.response;
  }

  const entity = request.nextUrl.searchParams.get("entity");

  if (!entity) {
    return Response.json(
      { entities: getAdminEntities() },
      { headers: noStoreHeaders() }
    );
  }

  if (!isAdminEntity(entity)) {
    return jsonError(400, "Unknown entity");
  }

  try {
    const data = await readEntity<unknown>(entity);

    return Response.json({ entity, data }, { headers: noStoreHeaders() });
  } catch (error) {
    logServerError(`admin-content-read:${entity}`, error);
    return jsonError(500, "Unable to read content");
  }
}

export async function PUT(request: NextRequest) {
  const auth = await requireAdminSession(request, { requireCsrf: true });

  if (!auth.ok) {
    return auth.response;
  }

  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  const rateLimit = checkRateLimit({
    key: `admin:content:write:${auth.session.username}:${ip}`,
    limit: CONTENT_WRITE_LIMIT,
    windowMs: CONTENT_WRITE_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);
    return response;
  }

  if (isBodyTooLarge(request, MAX_JSON_BODY_BYTES)) {
    return jsonError(413, "Request body too large");
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsedPayload = parseAdminUpdatePayload(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid request payload");
  }

  const { entity, data } = parsedPayload.data;

  if (!isAdminEntity(entity)) {
    return jsonError(400, "Missing or invalid entity");
  }

  const parsedData = parseAndSanitizeEntityData(entity, data);

  if (!parsedData.success) {
    return jsonError(400, "Payload does not match required schema");
  }

  try {
    await writeEntity(entity, parsedData.data);

    await logAdminContentChange({
      username: auth.session.username,
      entity,
      ip,
      userAgent,
    });

    const response = NextResponse.json(
      { ok: true, entity },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    return response;
  } catch (error) {
    logServerError(`admin-content-write:${entity}`, error);
    return jsonError(500, "Unable to save content");
  }
}
