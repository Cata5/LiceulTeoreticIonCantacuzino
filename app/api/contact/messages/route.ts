import { randomUUID } from "node:crypto";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { getDb } from "@/lib/db";
import { MAX_JSON_BODY_BYTES } from "@/lib/server/security/constants";
import { getClientIp } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";
import { parseContactMessagePayload } from "@/lib/server/validation/contact-message";

export const runtime = "nodejs";

const CONTACT_MESSAGE_LIMIT = 6;
const CONTACT_MESSAGE_WINDOW_MS = 15 * 60 * 1000;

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

  const rateLimit = checkRateLimit({
    key: `contact:messages:submit:${ip}`,
    limit: CONTACT_MESSAGE_LIMIT,
    windowMs: CONTACT_MESSAGE_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Too many messages. Try again later." },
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

  const parsedPayload = parseContactMessagePayload(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid contact message payload");
  }

  const sentAt = new Date().toISOString();
  const messageId = `msg_${Date.now()}_${randomUUID().replace(/-/g, "")}`;

  try {
    getDb()
      .prepare(
        `
          INSERT INTO contact_messages (
            id,
            sender_name,
            sender_email,
            subject,
            body,
            sent_at,
            is_read
          )
          VALUES (?, ?, ?, ?, ?, ?, 0)
        `
      )
      .run(
        messageId,
        parsedPayload.data.name,
        parsedPayload.data.email,
        parsedPayload.data.subject,
        parsedPayload.data.message,
        sentAt
      );

    const response = NextResponse.json(
      { ok: true, id: messageId, sentAt },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    return response;
  } catch (error) {
    logServerError("contact-message-create", error);
    return jsonError(500, "Unable to send message");
  }
}
