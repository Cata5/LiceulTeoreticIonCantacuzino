import type { NextRequest } from "next/server";

import {
  getAdminEntities,
  isAdminEntity,
  readEntity,
  writeEntity,
} from "@/lib/server/content-store";

export const runtime = "nodejs";

const ARRAY_ENTITIES = new Set([
  "news",
  "projects",
  "classes",
  "teachers",
  "gallery",
]);

function responseHeaders() {
  return {
    "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  };
}

function isValidPayload(entity: string, data: unknown) {
  if (ARRAY_ENTITIES.has(entity)) {
    return Array.isArray(data);
  }

  return typeof data === "object" && data !== null && !Array.isArray(data);
}

export async function GET(request: NextRequest) {
  const entity = request.nextUrl.searchParams.get("entity");

  if (!entity) {
    return Response.json(
      { entities: getAdminEntities() },
      { headers: responseHeaders() }
    );
  }

  if (!isAdminEntity(entity)) {
    return Response.json(
      { error: `Unknown entity: ${entity}` },
      { status: 400, headers: responseHeaders() }
    );
  }

  try {
    const data = await readEntity<unknown>(entity);

    return Response.json(
      { entity, data },
      { headers: responseHeaders() }
    );
  } catch (error) {
    console.error(`Failed to read ${entity}`, error);

    return Response.json(
      { error: `Unable to read entity ${entity}` },
      { status: 500, headers: responseHeaders() }
    );
  }
}

type UpdatePayload = {
  entity?: string;
  data?: unknown;
};

export async function PUT(request: NextRequest) {
  let payload: UpdatePayload;

  try {
    payload = (await request.json()) as UpdatePayload;
  } catch {
    return Response.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: responseHeaders() }
    );
  }

  const entity = payload.entity;

  if (!entity || !isAdminEntity(entity)) {
    return Response.json(
      { error: "Missing or invalid entity" },
      { status: 400, headers: responseHeaders() }
    );
  }

  if (!isValidPayload(entity, payload.data)) {
    return Response.json(
      { error: "Payload shape does not match entity type" },
      { status: 400, headers: responseHeaders() }
    );
  }

  try {
    await writeEntity(entity, payload.data);

    return Response.json(
      { ok: true, entity },
      { headers: responseHeaders() }
    );
  } catch (error) {
    console.error(`Failed to write ${entity}`, error);

    return Response.json(
      { error: `Unable to save entity ${entity}` },
      { status: 500, headers: responseHeaders() }
    );
  }
}
