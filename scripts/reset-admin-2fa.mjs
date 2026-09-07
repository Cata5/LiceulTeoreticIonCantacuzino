import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.sqlite");
const ENV_LOCAL_PATH = path.join(process.cwd(), ".env.local");

console.log("================================================================");
console.log("  RESET SECURITATE 2FA ADMINISTRATOR");
console.log("  Liceul Teoretic „Ion Cantacuzino”");
console.log("================================================================\n");

if (!existsSync(DB_PATH)) {
  console.log("ℹ Baza de date SQLite nu a fost inițializată încă.");
  console.log(`  Locație așteptată: ${DB_PATH}\n`);
} else {
  try {
    const db = new Database(DB_PATH);

    // Ensure metadata table exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);

    const deleteStmt = db.prepare(`
      DELETE FROM metadata 
      WHERE key IN (
        'admin_totp_secret',
        'admin_2fa_setup_completed',
        'admin_last_totp_step',
        'admin_failed_attempts',
        'admin_locked_until'
      )
    `);

    const result = deleteStmt.run();

    console.log("✓ Datele 2FA din baza de date au fost resetate cu succes!");
    console.log(`  Înregistrări curățate: ${result.changes}`);
    console.log("✓ Contorul de blocare a contului a fost resetat (cont deblocat).\n");
    db.close();
  } catch (error) {
    console.error("✗ Eroare la accesarea bazei de date:", error);
    process.exit(1);
  }
}

// Check if ADMIN_TOTP_SECRET is still hardcoded in .env.local
let hasEnvOverride = false;
if (existsSync(ENV_LOCAL_PATH)) {
  const envContent = readFileSync(ENV_LOCAL_PATH, "utf8");
  if (/^ADMIN_TOTP_SECRET\s*=\s*[^\s#]+/m.test(envContent)) {
    hasEnvOverride = true;
  }
}

if (hasEnvOverride || process.env.ADMIN_TOTP_SECRET) {
  console.log("⚠️  ATENȚIE - VARIABILĂ DE MEDIU DETECTATĂ:");
  console.log("----------------------------------------------------------------");
  console.log("Fișierul .env.local conține variabila ADMIN_TOTP_SECRET.");
  console.log("Dacă doriți ca la următoarea autentificare să apară ecranul");
  console.log("interactiv de configurare 2FA (cod QR în browser), ștergeți sau");
  console.log("comentați linia ADMIN_TOTP_SECRET din .env.local.");
  console.log("----------------------------------------------------------------\n");
} else {
  console.log("✓ La următoarea conectare a administratorului la /admin/login,");
  console.log("  va fi afișat automat ecranul interactiv de configurare 2FA cu cod QR.");
  console.log("  După scanare și confirmare cu codul de 6 cifre, ecranul de configurare");
  console.log("  NU va mai apărea niciodată (va fi solicitat doar codul de securitate).\n");
}

console.log("================================================================");
