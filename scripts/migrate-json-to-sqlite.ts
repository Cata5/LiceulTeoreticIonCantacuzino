import { getDb, getDbPath } from "../lib/db";
import { migrateJsonToSqlite } from "../lib/server/db-migrate";

function formatCounts(counts: Record<string, number>) {
  return Object.entries(counts)
    .map(([key, value]) => `${key}=${value}`)
    .join(", ");
}

async function main() {
  const force = process.argv.includes("--force");

  try {
    const db = getDb();
    const result = migrateJsonToSqlite({ db, force });

    console.log(`SQLite file: ${getDbPath()}`);
    console.log(`Migration status: ${result.status}`);
    console.log(`Entity counts: ${formatCounts(result.counts)}`);

    if (result.status === "migrated") {
      console.log("Migration finished successfully.");
      return;
    }

    if (result.status === "skipped-already-migrated") {
      console.log("Migration already ran. Use --force to run again.");
      return;
    }

    if (result.status === "skipped-existing-db-content") {
      console.log("Database already has content. Use --force if you need to overwrite it.");
      return;
    }

    console.log("Migration skipped because JSON source files were not found.");
  } catch (error) {
    console.error("Migration failed.");
    console.error(error);
    process.exitCode = 1;
  }
}

void main();
