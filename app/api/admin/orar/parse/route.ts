import path from "node:path";
import { readFile } from "node:fs/promises";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { getAllClasses, getAllTeachers, getScheduleBlocks } from "@/lib/content";
import { parseOrarPdf } from "@/lib/server/orar-parser";
import { MAX_JSON_BODY_BYTES } from "@/lib/server/security/constants";
import { requireAdminSession } from "@/lib/server/security/guard";
import { getClientIp } from "@/lib/server/security/request";
import { checkRateLimit } from "@/lib/server/security/rate-limit";
import {
  addRateLimitHeaders,
  jsonError,
  logServerError,
  noStoreHeaders,
} from "@/lib/server/security/response";

export const runtime = "nodejs";

const ORAR_PARSE_LIMIT = 20;
const ORAR_PARSE_WINDOW_MS = 5 * 60 * 1000;

const parsePayloadSchema = z
  .object({
    pdfUrl: z.string().trim().min(1).max(500),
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

function resolvePdfPath(pdfUrl: string) {
  if (!pdfUrl.startsWith("/documents/")) {
    return null;
  }

  const rawFileName = decodeURIComponent(pdfUrl.slice("/documents/".length)).trim();

  if (!/^[A-Za-z0-9._-]+\.pdf$/i.test(rawFileName)) {
    return null;
  }

  const documentsDir = path.resolve(process.cwd(), "public", "documents");
  const pdfPath = path.resolve(documentsDir, rawFileName);

  if (!pdfPath.startsWith(`${documentsDir}${path.sep}`)) {
    return null;
  }

  return pdfPath;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request, { requireCsrf: true });

  if (!auth.ok) {
    return auth.response;
  }

  const ip = getClientIp(request);

  const rateLimit = checkRateLimit({
    key: `admin:orar:parse:${auth.session.username}:${ip}`,
    limit: ORAR_PARSE_LIMIT,
    windowMs: ORAR_PARSE_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Too many parse requests. Try again later." },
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

  const parsedPayload = parsePayloadSchema.safeParse(payload);

  if (!parsedPayload.success) {
    return jsonError(400, "Invalid parse payload");
  }

  const pdfPath = resolvePdfPath(parsedPayload.data.pdfUrl);

  if (!pdfPath) {
    return jsonError(400, "Invalid PDF URL");
  }

  let pdfBuffer: Buffer;

  try {
    pdfBuffer = await readFile(pdfPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return jsonError(404, "PDF file not found");
    }

    logServerError("admin-orar-parse-read", error);
    return jsonError(500, "Unable to read PDF file");
  }

  try {
    const teachers = getAllTeachers();

    const result = await parseOrarPdf({
      buffer: pdfBuffer,
      classes: getAllClasses().map((item) => ({ id: item.id, name: item.name })),
      teachers: teachers.map((item) => ({ name: item.name, subject: item.subject })),
      scheduleBlocks: getScheduleBlocks(),
      maxRows: 20000,
    });

    const response = NextResponse.json(
      {
        ok: true,
        pdfUrl: parsedPayload.data.pdfUrl,
        rows: result.rows,
        warnings: result.warnings,
        summary: {
          totalLines: result.totalLines,
          parsedLines: result.parsedLines,
          rowCount: result.rows.length,
        },
        diagnostics: {
          tableCount: result.tableCount,
          skippedSamples: result.skippedSamples,
        },
        teacherCatalog: teachers.map((teacher) => ({
          name: teacher.name,
          subject: teacher.subject,
        })),
      },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);
    return response;
  } catch (error) {
    logServerError("admin-orar-parse", error);
    return jsonError(500, "Unable to parse timetable PDF");
  }
}
