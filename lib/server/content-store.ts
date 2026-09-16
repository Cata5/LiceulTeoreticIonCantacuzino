import "server-only";

import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { getDb } from "@/lib/db";
import { runRuntimeJsonMigrationIfNeeded } from "@/lib/server/db-migrate";
import {
  ADMIN_ENTITIES,
  type AdminEntity,
  getAdminEntities as listAdminEntities,
  isAdminEntity as isKnownAdminEntity,
  readEntityFromDb,
  writeEntityToDb,
} from "@/lib/server/sqlite-content";

export { ADMIN_ENTITIES };
export type { AdminEntity };

let runtimeMigrationChecked = false;

function ensureRuntimeMigrationCheck() {
  if (runtimeMigrationChecked) {
    return;
  }

  runtimeMigrationChecked = true;

  try {
    runRuntimeJsonMigrationIfNeeded({ db: getDb() });
  } catch (error) {
    console.error("SQLite runtime migration check failed:", error);
  }
}

export function isAdminEntity(value: string): value is AdminEntity {
  return isKnownAdminEntity(value);
}

export function readEntitySync<T>(entity: AdminEntity): T {
  ensureRuntimeMigrationCheck();
  return readEntityFromDb(getDb(), entity) as T;
}

export async function readEntity<T>(entity: AdminEntity): Promise<T> {
  return readEntitySync<T>(entity);
}

export async function writeEntity<T>(entity: AdminEntity, data: T): Promise<void> {
  ensureRuntimeMigrationCheck();
  const db = getDb();
  writeEntityToDb(db, entity, data);

  // Checkpoint WAL so changes are immediately persisted to db.sqlite binary file
  try {
    db.pragma("wal_checkpoint(TRUNCATE)");
  } catch (err) {
    console.warn("WAL checkpoint failed:", err);
  }

  // Automatically sync to static admin-data JSON files so static admin on GitHub Pages is always up to date
  try {
    const exportedData = readEntityFromDb(db, entity);
    const jsonStr = JSON.stringify(exportedData, null, 2);

    const publicAdminDir = path.join(process.cwd(), "public", "admin-data");
    mkdirSync(publicAdminDir, { recursive: true });
    writeFileSync(path.join(publicAdminDir, `${entity}.json`), jsonStr, "utf8");

    const tempDir = path.join(process.cwd(), "data", "temp");
    mkdirSync(tempDir, { recursive: true });
    writeFileSync(path.join(tempDir, `${entity}.json`), jsonStr, "utf8");
  } catch (exportErr) {
    console.warn(`Auto-export of static admin data for ${entity} failed:`, exportErr);
  }
}

export function getAdminEntities() {
  return listAdminEntities();
}

