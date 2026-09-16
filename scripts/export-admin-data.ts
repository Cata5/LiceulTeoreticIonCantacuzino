import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getDb } from "../lib/db";
import { ADMIN_ENTITIES, readEntityFromDb } from "../lib/server/sqlite-content";

function main() {
  const publicOutputDir = path.join(process.cwd(), "public", "admin-data");
  const tempOutputDir = path.join(process.cwd(), "data", "temp");
  const outDir = path.join(process.cwd(), "out", "admin-data");

  mkdirSync(publicOutputDir, { recursive: true });
  mkdirSync(tempOutputDir, { recursive: true });

  const hasOut = existsSync(path.join(process.cwd(), "out"));
  if (hasOut) {
    mkdirSync(outDir, { recursive: true });
  }

  const db = getDb();

  // Force checkpoint WAL so all pending transactions are flushed to db.sqlite
  try {
    db.pragma("wal_checkpoint(TRUNCATE)");
  } catch (checkpointError) {
    console.warn("  ! WAL checkpoint warning:", checkpointError);
  }

  console.log(`Exporting ${ADMIN_ENTITIES.length} admin entities to ${publicOutputDir}...`);

  for (const entity of ADMIN_ENTITIES) {
    try {
      const data = readEntityFromDb(db, entity);
      const jsonStr = JSON.stringify(data, null, 2);

      const publicPath = path.join(publicOutputDir, `${entity}.json`);
      writeFileSync(publicPath, jsonStr, "utf8");

      const tempPath = path.join(tempOutputDir, `${entity}.json`);
      writeFileSync(tempPath, jsonStr, "utf8");

      if (hasOut) {
        const outPath = path.join(outDir, `${entity}.json`);
        writeFileSync(outPath, jsonStr, "utf8");
      }

      console.log(`  ✓ Exported ${entity} -> ${publicPath}`);
    } catch (error) {
      console.error(`  ✗ Failed to export ${entity}:`, error);
    }
  }

  console.log("Admin data export completed successfully.");
}

main();

