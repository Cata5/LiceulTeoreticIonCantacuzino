import "server-only";

import path from "node:path";
import { appendFile, mkdir } from "node:fs/promises";

const AUDIT_DIR = path.join(process.cwd(), "data", "_audit");
const ADMIN_AUDIT_FILE = path.join(AUDIT_DIR, "admin-audit.log");
const AUTH_AUDIT_FILE = path.join(AUDIT_DIR, "admin-auth.log");

const writeQueue = new Map<string, Promise<void>>();

async function withFileLock(filePath: string, operation: () => Promise<void>) {
  const previous = writeQueue.get(filePath) ?? Promise.resolve();

  const next = previous
    .catch(() => undefined)
    .then(operation)
    .finally(() => {
      if (writeQueue.get(filePath) === next) {
        writeQueue.delete(filePath);
      }
    });

  writeQueue.set(filePath, next);
  await next;
}

async function appendJsonLine(filePath: string, payload: Record<string, unknown>) {
  await withFileLock(filePath, async () => {
    await mkdir(AUDIT_DIR, { recursive: true });
    await appendFile(filePath, `${JSON.stringify(payload)}\n`, "utf8");
  });
}

export async function logAdminContentChange(input: {
  username: string;
  entity: string;
  ip: string;
  userAgent: string;
}) {
  await appendJsonLine(ADMIN_AUDIT_FILE, {
    at: new Date().toISOString(),
    event: "content_update",
    username: input.username,
    entity: input.entity,
    ip: input.ip,
    userAgent: input.userAgent,
  });
}

export async function logAdminUpload(input: {
  username: string;
  entity: string;
  fileName: string;
  ip: string;
  userAgent: string;
}) {
  await appendJsonLine(ADMIN_AUDIT_FILE, {
    at: new Date().toISOString(),
    event: "file_upload",
    username: input.username,
    entity: input.entity,
    fileName: input.fileName,
    ip: input.ip,
    userAgent: input.userAgent,
  });
}

export async function logLoginAttempt(input: {
  username: string;
  success: boolean;
  ip: string;
  userAgent: string;
  reason?: string;
}) {
  await appendJsonLine(AUTH_AUDIT_FILE, {
    at: new Date().toISOString(),
    event: "login_attempt",
    username: input.username,
    success: input.success,
    reason: input.reason,
    ip: input.ip,
    userAgent: input.userAgent,
  });
}

export async function logLogout(input: {
  username: string;
  ip: string;
  userAgent: string;
}) {
  await appendJsonLine(AUTH_AUDIT_FILE, {
    at: new Date().toISOString(),
    event: "logout",
    username: input.username,
    ip: input.ip,
    userAgent: input.userAgent,
  });
}
