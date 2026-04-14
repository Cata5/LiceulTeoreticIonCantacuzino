import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getDb } from "@/lib/db";
import { logAdminContentChange } from "@/lib/server/security/audit-log";
import { requireAdminSession } from "@/lib/server/security/guard";
import { getClientIp, getUserAgent } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";

export const runtime = "nodejs";

const MESSAGE_MUTATION_LIMIT = 100;
const MESSAGE_MUTATION_WINDOW_MS = 5 * 60 * 1000;

const idString = z
  .string()
  .trim()
  .min(1)
  .max(120)
  .regex(/^[A-Za-z0-9_-]+$/);

const deleteMessageSchema = z
  .object({
    id: idString,
  })
  .strict();

const updateReadStateSchema = z
  .object({
    id: idString,
    isRead: z.boolean(),
  })
  .strict();

async function requireAdminWithRateLimit(request: NextRequest) {
  const auth = await requireAdminSession(request, { requireCsrf: true });

  if (!auth.ok) {
    return { ok: false as const, response: auth.response };
  }

  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  const rateLimit = checkRateLimit({
    key: `admin:messages:mutate:${auth.session.username}:${ip}`,
    limit: MESSAGE_MUTATION_LIMIT,
    windowMs: MESSAGE_MUTATION_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests. Try again later." },
      { status: 429, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    return { ok: false as const, response };
  }

  return {
    ok: true as const,
    auth,
    ip,
    userAgent,
    rateLimit,
  };
}

export async function PATCH(request: NextRequest) {
  const guard = await requireAdminWithRateLimit(request);

  if (!guard.ok) {
    return guard.response;
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsedPayload = updateReadStateSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid message update payload");
  }

  try {
    const result = getDb()
      .prepare(
        `
          UPDATE contact_messages
          SET is_read = ?
          WHERE id = ?
        `
      )
      .run(parsedPayload.data.isRead ? 1 : 0, parsedPayload.data.id);

    if (result.changes === 0) {
      return jsonError(404, "Message not found");
    }

    await logAdminContentChange({
      username: guard.auth.session.username,
      entity: "messages",
      ip: guard.ip,
      userAgent: guard.userAgent,
    });

    const response = NextResponse.json(
      {
        ok: true,
        id: parsedPayload.data.id,
        isRead: parsedPayload.data.isRead,
      },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, guard.rateLimit);

    return response;
  } catch (error) {
    logServerError("admin-messages-patch", error);
    return jsonError(500, "Unable to update message");
  }
}

export async function DELETE(request: NextRequest) {
  const guard = await requireAdminWithRateLimit(request);

  if (!guard.ok) {
    return guard.response;
  }

  let payload: unknown;

  try {
    payload = await request.json();
  } catch {
    return jsonError(400, "Invalid JSON body");
  }

  const parsedPayload = deleteMessageSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid message delete payload");
  }

  try {
    const result = getDb()
      .prepare(
        `
          DELETE FROM contact_messages
          WHERE id = ?
        `
      )
      .run(parsedPayload.data.id);

    if (result.changes === 0) {
      return jsonError(404, "Message not found");
    }

    await logAdminContentChange({
      username: guard.auth.session.username,
      entity: "messages",
      ip: guard.ip,
      userAgent: guard.userAgent,
    });

    const response = NextResponse.json(
      { ok: true, id: parsedPayload.data.id },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, guard.rateLimit);

    return response;
  } catch (error) {
    logServerError("admin-messages-delete", error);
    return jsonError(500, "Unable to delete message");
  }
}
