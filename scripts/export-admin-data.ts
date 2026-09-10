import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getDb } from "../lib/db";
import { ADMIN_ENTITIES, readEntityFromDb } from "../lib/server/sqlite-content";

function main() {
  const outputDir = path.join(process.cwd(), "public", "admin-data");
  mkdirSync(outputDir, { recursive: true });

  const db = getDb();
  console.log(`Exporting ${ADMIN_ENTITIES.length} admin entities to ${outputDir}...`);

  for (const entity of ADMIN_ENTITIES) {
    try {
      const data = readEntityFromDb(db, entity);
      const filePath = path.join(outputDir, `${entity}.json`);
      writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
      console.log(`  ✓ Exported ${entity} -> ${filePath}`);
    } catch (error) {
      console.error(`  ✗ Failed to export ${entity}:`, error);
    }
  }

  console.log("Admin data export completed successfully.");
}

main();
