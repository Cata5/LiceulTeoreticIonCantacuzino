import "server-only";

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

import { SESSION_DURATION_SECONDS } from "@/lib/server/security/constants";

type AuthConfig = {
  adminUsername: string;
  adminPasswordHash: string;
  jwtSecret: string;
  sessionDurationSeconds: number;
  adminTotpSecret?: string;
};

let cachedAuthConfig: AuthConfig | null = null;

function getEnvValue(name: string): string | undefined {
  const envVal = process.env[name]?.trim();

  // If valid and starts with $2 for password hash, return directly
  if (envVal && (name !== "ADMIN_PASSWORD_HASH" || envVal.startsWith("$2"))) {
    return envVal;
  }

  // Next.js dotenv-expand expands $ in .env files, which can strip $2b$ from bcrypt hashes.
  // Read directly from .env.local or .env as a fallback to preserve raw bcrypt hash.
  try {
    const envFiles = [".env.local", ".env"];
    for (const file of envFiles) {
      const filePath = path.join(process.cwd(), file);
      if (existsSync(filePath)) {
        const content = readFileSync(filePath, "utf8");
        const match = content.match(new RegExp(`^${name}\\s*=\\s*["']?([^"'\\r\\n]+)["']?`, "m"));
        if (match && match[1]) {
          const val = match[1].trim();
          if (name !== "ADMIN_PASSWORD_HASH" || val.startsWith("$2")) {
            return val;
          }
        }
      }
    }
  } catch {
    // Ignore filesystem read error
  }

  return envVal;
}

function getRequiredEnv(name: string): string {
  const value = getEnvValue(name);

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getAuthConfig(): AuthConfig {
  if (cachedAuthConfig && isProductionEnvironment()) {
    return cachedAuthConfig;
  }

  const adminUsername = getRequiredEnv("ADMIN_USERNAME");
  const adminPasswordHash = getRequiredEnv("ADMIN_PASSWORD_HASH");
  const jwtSecret = getRequiredEnv("ADMIN_JWT_SECRET");

  if (!adminPasswordHash.startsWith("$2")) {
    throw new Error("ADMIN_PASSWORD_HASH must be a bcrypt hash");
  }

  if (jwtSecret.length < 32) {
    throw new Error("ADMIN_JWT_SECRET must be at least 32 characters long");
  }

  const rawTotpSecret = getEnvValue("ADMIN_TOTP_SECRET")?.trim();
  const adminTotpSecret =
    rawTotpSecret && /^[A-Z2-7]{16,64}$/i.test(rawTotpSecret)
      ? rawTotpSecret.toUpperCase()
      : undefined;

  cachedAuthConfig = {
    adminUsername,
    adminPasswordHash,
    jwtSecret,
    sessionDurationSeconds: SESSION_DURATION_SECONDS,
    adminTotpSecret,
  };

  return cachedAuthConfig;
}

export function isProductionEnvironment() {
  return process.env.NODE_ENV === "production";
}
