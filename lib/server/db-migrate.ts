import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type Database from "better-sqlite3";

import {
  ADMIN_ENTITIES,
  type AdminEntity,
  getEntityCounts,
  hasAnyContentRows,
  writeEntityToDb,
} from "@/lib/server/sqlite-content";

export const JSON_TO_SQLITE_MIGRATION_KEY = "json_to_sqlite_migration_v1";

type MigrationStatus =
  | "migrated"
  | "skipped-already-migrated"
  | "skipped-existing-db-content"
  | "skipped-missing-json-source";

export interface MigrationResult {
  status: MigrationStatus;
  counts: Record<AdminEntity, number>;
}

interface BaseMigrationOptions {
  db: Database.Database;
  sourceDir?: string;
  force?: boolean;
}

const ENTITY_FILE_NAMES: Record<AdminEntity, string> = {
  settings: "settings.json",
  news: "news.json",
  projects: "projects.json",
  classes: "classes.json",
  teachers: "teachers.json",
  gallery: "gallery.json",
  documents: "documents.json",
  results: "results.json",
  pages: "pages.json",
  messages: "messages.json",
  faqs: "faqs.json",
};

const OPTIONAL_ENTITY_DEFAULTS: Partial<Record<AdminEntity, unknown>> = {
  messages: [],
  faqs: [],
};

function readMetadataValue(db: Database.Database, key: string) {
  const row = db
    .prepare("SELECT value FROM metadata WHERE key = ?")
    .get(key) as { value: string } | undefined;

  return row?.value ?? null;
}

function upsertMetadataValue(db: Database.Database, key: string, value: string) {
  db.prepare(
    `
      INSERT INTO metadata (key, value)
      VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `
  ).run(key, value);
}

function getSourceDir(explicitSourceDir?: string) {
  if (explicitSourceDir) {
    return explicitSourceDir;
  }

  return path.join(process.cwd(), "data");
}

function readJsonSnapshot(
  sourceDir: string,
  options: {
    requireAllFiles: boolean;
  }
) {
  const snapshot: Partial<Record<AdminEntity, unknown>> = {};

  for (const entity of ADMIN_ENTITIES) {
    const fileName = ENTITY_FILE_NAMES[entity];
    const filePath = path.join(sourceDir, fileName);

    if (!existsSync(filePath)) {
      if (Object.hasOwn(OPTIONAL_ENTITY_DEFAULTS, entity)) {
        snapshot[entity] = OPTIONAL_ENTITY_DEFAULTS[entity] as unknown;
        continue;
      }

      if (options.requireAllFiles) {
        throw new Error(`Missing migration source file: ${fileName}`);
      }

      return null;
    }

    const raw = readFileSync(filePath, "utf8");

    try {
      snapshot[entity] = JSON.parse(raw) as unknown;
    } catch (error) {
      throw new Error(
        `Invalid JSON in ${fileName}: ${
          error instanceof Error ? error.message : "Unknown parse error"
        }`
      );
    }
  }

  return snapshot as Record<AdminEntity, unknown>;
}

function applySnapshotToDb(db: Database.Database, snapshot: Record<AdminEntity, unknown>) {
  const transaction = db.transaction(() => {
    for (const entity of ADMIN_ENTITIES) {
      writeEntityToDb(db, entity, snapshot[entity]);
    }
  });

  transaction();
}

function markerValue() {
  return JSON.stringify({
    migratedAt: new Date().toISOString(),
    version: 1,
  });
}

export function migrateJsonToSqlite(options: BaseMigrationOptions): MigrationResult {
  const db = options.db;
  const sourceDir = getSourceDir(options.sourceDir);
  const force = options.force ?? false;

  const migrationAlreadyRan = readMetadataValue(db, JSON_TO_SQLITE_MIGRATION_KEY) !== null;

  if (migrationAlreadyRan && !force) {
    return {
      status: "skipped-already-migrated",
      counts: getEntityCounts(db),
    };
  }

  const snapshot = readJsonSnapshot(sourceDir, { requireAllFiles: true });

  if (!snapshot) {
    return {
      status: "skipped-missing-json-source",
      counts: getEntityCounts(db),
    };
  }

  applySnapshotToDb(db, snapshot);
  upsertMetadataValue(db, JSON_TO_SQLITE_MIGRATION_KEY, markerValue());

  return {
    status: "migrated",
    counts: getEntityCounts(db),
  };
}

export function runRuntimeJsonMigrationIfNeeded(options: BaseMigrationOptions): MigrationResult {
  const db = options.db;
  const sourceDir = getSourceDir(options.sourceDir);

  const migrationAlreadyRan = readMetadataValue(db, JSON_TO_SQLITE_MIGRATION_KEY) !== null;

  if (migrationAlreadyRan) {
    return {
      status: "skipped-already-migrated",
      counts: getEntityCounts(db),
    };
  }

  if (hasAnyContentRows(db)) {
    upsertMetadataValue(
      db,
      JSON_TO_SQLITE_MIGRATION_KEY,
      JSON.stringify({
        migratedAt: new Date().toISOString(),
        version: 1,
        source: "existing-db-content",
      })
    );

    return {
      status: "skipped-existing-db-content",
      counts: getEntityCounts(db),
    };
  }

  const snapshot = readJsonSnapshot(sourceDir, { requireAllFiles: false });

  if (!snapshot) {
    return {
      status: "skipped-missing-json-source",
      counts: getEntityCounts(db),
    };
  }

  applySnapshotToDb(db, snapshot);
  upsertMetadataValue(db, JSON_TO_SQLITE_MIGRATION_KEY, markerValue());

  return {
    status: "migrated",
    counts: getEntityCounts(db),
  };
}
