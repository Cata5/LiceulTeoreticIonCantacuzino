import "server-only";

import { deleteMetadataValue, getMetadataValue, setMetadataValue } from "@/lib/db";

const KEY_FAILED_ATTEMPTS = "admin_failed_attempts";
const KEY_LOCKED_UNTIL = "admin_locked_until";
const KEY_LAST_TOTP_STEP = "admin_last_totp_step";

// Thresholds for progressive lockout
const LOCKOUT_TIER_1_ATTEMPTS = 5;
const LOCKOUT_TIER_1_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const LOCKOUT_TIER_2_ATTEMPTS = 10;
const LOCKOUT_TIER_2_DURATION_MS = 60 * 60 * 1000; // 60 minutes

export interface AccountLockoutStatus {
  isLocked: boolean;
  remainingSeconds: number;
  failedAttempts: number;
}

export function getAccountLockoutStatus(): AccountLockoutStatus {
  const lockedUntilRaw = getMetadataValue(KEY_LOCKED_UNTIL);
  const failedAttemptsRaw = getMetadataValue(KEY_FAILED_ATTEMPTS);

  const failedAttempts = failedAttemptsRaw ? Number.parseInt(failedAttemptsRaw, 10) || 0 : 0;
  const lockedUntil = lockedUntilRaw ? Number.parseInt(lockedUntilRaw, 10) || 0 : 0;
  const now = Date.now();

  if (lockedUntil > now) {
    const remainingSeconds = Math.ceil((lockedUntil - now) / 1000);
    return {
      isLocked: true,
      remainingSeconds,
      failedAttempts,
    };
  }

  return {
    isLocked: false,
    remainingSeconds: 0,
    failedAttempts,
  };
}

export function recordFailedLoginAttempt(): AccountLockoutStatus {
  const current = getAccountLockoutStatus();
  const nextAttempts = current.failedAttempts + 1;
  const now = Date.now();
  let lockedUntil = 0;

  if (nextAttempts >= LOCKOUT_TIER_2_ATTEMPTS) {
    lockedUntil = now + LOCKOUT_TIER_2_DURATION_MS;
  } else if (nextAttempts >= LOCKOUT_TIER_1_ATTEMPTS) {
    lockedUntil = now + LOCKOUT_TIER_1_DURATION_MS;
  }

  setMetadataValue(KEY_FAILED_ATTEMPTS, String(nextAttempts));

  if (lockedUntil > 0) {
    setMetadataValue(KEY_LOCKED_UNTIL, String(lockedUntil));
    const remainingSeconds = Math.ceil((lockedUntil - now) / 1000);
    return {
      isLocked: true,
      remainingSeconds,
      failedAttempts: nextAttempts,
    };
  }

  return {
    isLocked: false,
    remainingSeconds: 0,
    failedAttempts: nextAttempts,
  };
}

export function resetAccountLockout(): void {
  deleteMetadataValue(KEY_FAILED_ATTEMPTS);
  deleteMetadataValue(KEY_LOCKED_UNTIL);
}

export function getLastUsedTotpStep(): number | undefined {
  const value = getMetadataValue(KEY_LAST_TOTP_STEP);
  if (!value) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function recordUsedTotpStep(step: number): void {
  setMetadataValue(KEY_LAST_TOTP_STEP, String(step));
}
