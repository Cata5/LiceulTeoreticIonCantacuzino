import "server-only";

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
  writeEntityToDb(getDb(), entity, data);
}

export function getAdminEntities() {
  return listAdminEntities();
}
