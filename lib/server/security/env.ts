import "server-only";

import { SESSION_DURATION_SECONDS } from "@/lib/server/security/constants";

type AuthConfig = {
  adminUsername: string;
  adminPasswordHash: string;
  jwtSecret: string;
  sessionDurationSeconds: number;
};

let cachedAuthConfig: AuthConfig | null = null;

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getAuthConfig(): AuthConfig {
  if (cachedAuthConfig) {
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

  cachedAuthConfig = {
    adminUsername,
    adminPasswordHash,
    jwtSecret,
    sessionDurationSeconds: SESSION_DURATION_SECONDS,
  };

  return cachedAuthConfig;
}

export function isProductionEnvironment() {
  return process.env.NODE_ENV === "production";
}
