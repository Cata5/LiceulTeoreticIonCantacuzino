import { randomUUID } from "node:crypto";
import path from "node:path";
import { mkdir, writeFile } from "node:fs/promises";

import type { NextRequest } from "next/server";

export const runtime = "nodejs";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

function sanitizeSegment(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9-_]/g, "-").replace(/-+/g, "-");
}

function getExtension(fileName: string, mimeType: string) {
  const ext = path.extname(fileName).toLowerCase();

  if (ext) {
    return ext;
  }

  if (mimeType === "image/png") return ".png";
  if (mimeType === "image/jpeg") return ".jpg";
  if (mimeType === "image/webp") return ".webp";
  if (mimeType === "image/gif") return ".gif";

  return ".bin";
}

function responseHeaders() {
  return {
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  };
}

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const maybeFile = formData.get("file");

  if (!(maybeFile instanceof File)) {
    return Response.json(
      { error: "Missing file" },
      { status: 400, headers: responseHeaders() }
    );
  }

  const file = maybeFile;

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return Response.json(
      { error: "Unsupported image type. Use PNG, JPG, WEBP, or GIF." },
      { status: 400, headers: responseHeaders() }
    );
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return Response.json(
      { error: "Image exceeds 5MB limit" },
      { status: 400, headers: responseHeaders() }
    );
  }

  const entityRaw = formData.get("entity");
  const entitySegment =
    typeof entityRaw === "string" && entityRaw.trim().length > 0
      ? sanitizeSegment(entityRaw)
      : "misc";

  const extension = getExtension(file.name, file.type);
  const fileName = `${Date.now()}-${randomUUID()}${extension}`;

  const uploadDir = path.join(process.cwd(), "public", "uploads", entitySegment);
  await mkdir(uploadDir, { recursive: true });

  const arrayBuffer = await file.arrayBuffer();
  const fileBuffer = Buffer.from(arrayBuffer);

  const destination = path.join(uploadDir, fileName);
  await writeFile(destination, fileBuffer);

  return Response.json(
    {
      ok: true,
      url: `/uploads/${entitySegment}/${fileName}`,
      size: file.size,
      mimeType: file.type,
    },
    { headers: responseHeaders() }
  );
}
