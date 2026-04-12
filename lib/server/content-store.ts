import "server-only";

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { copyFile, mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const ADMIN_ENTITIES = [
  "settings",
  "news",
  "projects",
  "classes",
  "teachers",
  "gallery",
  "documents",
  "results",
  "pages",
] as const;

export type AdminEntity = (typeof ADMIN_ENTITIES)[number];

const ENTITY_FILES: Record<AdminEntity, string> = {  settings: "settings.json",  news: "news.json",
  projects: "projects.json",
  classes: "classes.json",
  teachers: "teachers.json",
  gallery: "gallery.json",
  documents: "documents.json",
  results: "results.json",
  pages: "pages.json",
};

const DATA_DIR = path.join(process.cwd(), "data");
const BACKUP_DIR = path.join(DATA_DIR, "_backups");

const writeQueue = new Map<AdminEntity, Promise<void>>();

function getEntityPath(entity: AdminEntity) {
  return path.join(DATA_DIR, ENTITY_FILES[entity]);
}

function ensureDirectoriesSync() {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!existsSync(BACKUP_DIR)) {
    mkdirSync(BACKUP_DIR, { recursive: true });
  }
}

export function isAdminEntity(value: string): value is AdminEntity {
  return ADMIN_ENTITIES.includes(value as AdminEntity);
}

export function readEntitySync<T>(entity: AdminEntity): T {
  ensureDirectoriesSync();

  const filePath = getEntityPath(entity);
  const raw = readFileSync(filePath, "utf8");
  return JSON.parse(raw) as T;
}

export async function readEntity<T>(entity: AdminEntity): Promise<T> {
  await mkdir(DATA_DIR, { recursive: true });
  const raw = await readFile(getEntityPath(entity), "utf8");
  return JSON.parse(raw) as T;
}

async function withEntityLock(entity: AdminEntity, operation: () => Promise<void>) {
  const previous = writeQueue.get(entity) ?? Promise.resolve();

  const next = previous
    .catch(() => undefined)
    .then(operation)
    .finally(() => {
      if (writeQueue.get(entity) === next) {
        writeQueue.delete(entity);
      }
    });

  writeQueue.set(entity, next);
  await next;
}

export async function writeEntity<T>(entity: AdminEntity, data: T): Promise<void> {
  await withEntityLock(entity, async () => {
    await mkdir(DATA_DIR, { recursive: true });
    await mkdir(BACKUP_DIR, { recursive: true });

    const filePath = getEntityPath(entity);
    const tempPath = `${filePath}.tmp`;

    if (existsSync(filePath)) {
      const backupName = `${entity}-${Date.now()}.json`;
      await copyFile(filePath, path.join(BACKUP_DIR, backupName));
    }

    await writeFile(tempPath, `${JSON.stringify(data, null, 2)}\n`, "utf8");
    await rename(tempPath, filePath);
  });
}

export function getAdminEntities() {
  return [...ADMIN_ENTITIES];
}
