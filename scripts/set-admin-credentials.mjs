import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import Database from "better-sqlite3";

const ENV_LOCAL_PATH = path.join(process.cwd(), ".env.local");
const DB_PATH = path.join(process.cwd(), "data", "db.sqlite");

console.log("================================================================");
console.log("  SETARE / RESETARE CREDENȚIALE ADMINISTRATOR");
console.log("  Liceul Teoretic „Ion Cantacuzino”");
console.log("================================================================\n");

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) =>
    rl.question(query, (ans) => {
      rl.close();
      resolve(ans.trim());
    })
  );
}

async function main() {
  let username = process.argv[2];
  let password = process.argv[3];

  if (!username) {
    const inputUser = await askQuestion("Introduceți noul utilizator (implicit: admin): ");
    username = inputUser || "admin";
  }

  if (!password) {
    password = await askQuestion("Introduceți noua parolă (minim 8 caractere): ");
  }

  if (!password || password.length < 8) {
    console.error("\n❌ Parola trebuie să aibă minim 8 caractere!");
    process.exit(1);
  }

  console.log("\nSe generează hash-ul bcrypt (cost factor 12)...");
  const passwordHash = await bcrypt.hash(password, 12);

  // Read existing .env.local or prepare new content
  let envContent = "";
  let existingJwtSecret = "";

  if (existsSync(ENV_LOCAL_PATH)) {
    envContent = readFileSync(ENV_LOCAL_PATH, "utf8");
    const jwtMatch = envContent.match(/^ADMIN_JWT_SECRET\s*=\s*([^\r\n#]+)/m);
    if (jwtMatch && jwtMatch[1].trim().length >= 32) {
      existingJwtSecret = jwtMatch[1].trim();
    }
  }

  const jwtSecret = existingJwtSecret || randomBytes(32).toString("hex");

  // Helper to upsert key in .env content
  function upsertEnvVar(content, key, value) {
    const regex = new RegExp(`^${key}\\s*=.*$`, "m");
    const line = `${key}=${value}`;
    if (regex.test(content)) {
      return content.replace(regex, line);
    }
    return content ? `${content.trim()}\n${line}\n` : `${line}\n`;
  }

  envContent = upsertEnvVar(envContent, "ADMIN_USERNAME", username);
  envContent = upsertEnvVar(envContent, "ADMIN_PASSWORD_HASH", passwordHash);
  envContent = upsertEnvVar(envContent, "ADMIN_JWT_SECRET", jwtSecret);

  writeFileSync(ENV_LOCAL_PATH, envContent, "utf8");

  console.log("✓ Fișierul .env.local a fost actualizat cu noile credențiale!");

  // Also reset 2FA & Lockout so login works smoothly
  if (existsSync(DB_PATH)) {
    try {
      const db = new Database(DB_PATH);
      db.exec(`
        CREATE TABLE IF NOT EXISTS metadata (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
      `);
      db.prepare(`
        DELETE FROM metadata 
        WHERE key IN (
          'admin_totp_secret',
          'admin_2fa_setup_completed',
          'admin_last_totp_step',
          'admin_failed_attempts',
          'admin_locked_until'
        )
      `).run();
      db.close();
      console.log("✓ Datele 2FA vechi și eventualele blocări de cont au fost resetate în baza de date.");
    } catch (dbErr) {
      console.warn("ℹ Notă la curățarea metadatelor DB:", dbErr.message);
    }
  }

  console.log("\n================================================================");
  console.log("🎉 CREDENȚIALELE AU FOST CONFIGURATE CU SUCCES!");
  console.log("----------------------------------------------------------------");
  console.log(`  Utilizator: ${username}`);
  console.log(`  Parolă:     ${password}`);
  console.log("----------------------------------------------------------------");
  console.log("⚠️  IMPORTANT: Dacă serverul dev rulează deja, reporniți-l (Ctrl+C urmat de 'npm run dev')");
  console.log("pentru ca noile variabile de mediu din .env.local să fie încărcate în memorie.");
  console.log("================================================================\n");
}

main().catch((err) => {
  console.error("Eroare la setarea credențialelor:", err);
  process.exit(1);
});
