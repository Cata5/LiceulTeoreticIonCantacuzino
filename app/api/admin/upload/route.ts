import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { z } from "zod";

import { ADMIN_ENTITIES } from "@/lib/server/content-store";
import { logAdminUpload } from "@/lib/server/security/audit-log";
import {
  MAX_IMAGE_SIZE_BYTES,
  MAX_PDF_SIZE_BYTES,
  MAX_UPLOAD_BODY_BYTES,
} from "@/lib/server/security/constants";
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

const UPLOAD_LIMIT = 200;
const UPLOAD_WINDOW_MS = 5 * 60 * 1000;

const MIME_TO_EXTENSION = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "application/pdf": ".pdf",
} as const;

const EXTENSION_TO_MIME = new Map<string, keyof typeof MIME_TO_EXTENSION>([
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".gif", "image/gif"],
  [".pdf", "application/pdf"],
]);

const allowedUploadEntities = new Set<string>([...ADMIN_ENTITIES, "misc"]);

const uploadEntitySchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_-]{1,40}$/)
  .optional();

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

function sanitizeSegment(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9-_]/g, "-").replace(/-+/g, "-");
}

function hasValidMagicSignature(buffer: Buffer, mimeType: keyof typeof MIME_TO_EXTENSION) {
  if (mimeType === "application/pdf") {
    return (
      buffer.length >= 4 &&
      buffer[0] === 0x25 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x44 &&
      buffer[3] === 0x46
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === "image/gif") {
    if (buffer.length < 6) {
      return false;
    }

    const signature = buffer.subarray(0, 6).toString("ascii");
    return signature === "GIF87a" || signature === "GIF89a";
  }

  if (mimeType === "image/webp") {
    if (buffer.length < 12) {
      return false;
    }

    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }

  return false;
}

function isAllowedMimeType(mimeType: string): mimeType is keyof typeof MIME_TO_EXTENSION {
  return Object.hasOwn(MIME_TO_EXTENSION, mimeType);
}

function resolveSafeUploadDir(entitySegment: string, isPdf: boolean) {
  const baseUploadDir = path.resolve(process.cwd(), "public", isPdf ? "documents" : "uploads");
  const uploadDir = isPdf ? baseUploadDir : path.resolve(baseUploadDir, entitySegment);

  if (uploadDir !== baseUploadDir && !uploadDir.startsWith(`${baseUploadDir}${path.sep}`)) {
    throw new Error("Invalid upload path");
  }

  return uploadDir;
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminSession(request, { requireCsrf: true });

  if (!auth.ok) {
    return auth.response;
  }

  const ip = getClientIp(request);
  const userAgent = getUserAgent(request);

  const rateLimit = checkRateLimit({
    key: `admin:upload:${auth.session.username}:${ip}`,
    limit: UPLOAD_LIMIT,
    windowMs: UPLOAD_WINDOW_MS,
  });

  if (!rateLimit.allowed) {
    const response = NextResponse.json(
      { error: "Prea multe încărcări. Reîncercați mai târziu." },
      { status: 429, headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);
    return response;
  }

  if (isBodyTooLarge(request, MAX_UPLOAD_BODY_BYTES)) {
    return jsonError(
      413,
      `Dimensiunea fișierului depășește limita de ${Math.floor(MAX_UPLOAD_BODY_BYTES / (1024 * 1024))}MB`
    );
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch (error) {
    logServerError("admin-upload:form-data", error);
    return jsonError(
      413,
      "Corpul cererii este incomplet sau depășește limita de încărcare permisă."
    );
  }

  const maybeFile = formData.get("file");

  if (!(maybeFile instanceof File)) {
    return jsonError(400, "Fișierul lipsește");
  }

  const file = maybeFile;
  const extension = path.extname(file.name).toLowerCase();
  const mimeFromExtension = EXTENSION_TO_MIME.get(extension);

  if (!isAllowedMimeType(file.type)) {
    return jsonError(400, "Format de fișier neacceptat");
  }

  if (!mimeFromExtension || mimeFromExtension !== file.type) {
    return jsonError(400, "Extensia fișierului nu corespunde tipului MIME");
  }

  const maxFileSize =
    file.type === "application/pdf" ? MAX_PDF_SIZE_BYTES : MAX_IMAGE_SIZE_BYTES;

  if (file.size > maxFileSize) {
    const limitMb = Math.floor(maxFileSize / (1024 * 1024));
    const fileKind = file.type === "application/pdf" ? "Documentul PDF" : "Imaginea";
    return jsonError(400, `${fileKind} depășește limita de ${limitMb}MB`);
  }

  const entityRaw = formData.get("entity");
  const parsedEntity =
    typeof entityRaw === "string"
      ? uploadEntitySchema.safeParse(entityRaw)
      : uploadEntitySchema.safeParse(undefined);

  if (!parsedEntity.success) {
    return jsonError(400, "Segment de entitate invalid");
  }

  const entitySegment = sanitizeSegment(parsedEntity.data ?? "misc");

  if (!allowedUploadEntities.has(entitySegment)) {
    return jsonError(400, "Entitatea nu permite încărcări de fișiere");
  }

  const fileName = `${Date.now()}-${randomUUID()}${MIME_TO_EXTENSION[file.type]}`;

  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  if (!hasValidMagicSignature(fileBuffer, file.type)) {
    return jsonError(400, "Semnătura fișierului nu corespunde formatului declarat");
  }

  let uploadDir: string;
  const isPdf = file.type === "application/pdf";

  try {
    uploadDir = resolveSafeUploadDir(entitySegment, isPdf);
  } catch {
    return jsonError(400, "Destinație de încărcare invalidă");
  }

  await mkdir(uploadDir, { recursive: true });

  const destination = path.join(uploadDir, fileName);

  try {
    await writeFile(destination, fileBuffer, { flag: "wx" });

    await logAdminUpload({
      username: auth.session.username,
      entity: entitySegment,
      fileName,
      ip,
      userAgent,
    });

    const response = NextResponse.json(
      {
        ok: true,
        url: isPdf ? `/documents/${fileName}` : `/uploads/${entitySegment}/${fileName}`,
        size: file.size,
        mimeType: file.type,
      },
      { headers: noStoreHeaders() }
    );

    addRateLimitHeaders(response, rateLimit);

    return response;
  } catch (error) {
    logServerError("admin-upload", error);
    return jsonError(500, "Nu am putut salva fișierul încărcat");
  }
}
