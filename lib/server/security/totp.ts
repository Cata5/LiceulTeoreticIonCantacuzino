import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import QRCode from "qrcode";

import { deleteMetadataValue, getMetadataValue, setMetadataValue } from "@/lib/db";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";

  for (let i = 0; i < buffer.length; i++) {
    value = (value << 8) | buffer[i];
    bits += 8;

    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }

  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }

  return output;
}

export function base32Decode(input: string): Buffer {
  const cleanInput = input.toUpperCase().replace(/[\s=-]/g, "");
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < cleanInput.length; i++) {
    const char = cleanInput[i];
    const index = BASE32_ALPHABET.indexOf(char);

    if (index === -1) {
      throw new Error(`Invalid Base32 character: ${char}`);
    }

    value = (value << 5) | index;
    bits += 5;

    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

export function generateTotpSecret(byteLength = 20): string {
  return base32Encode(randomBytes(byteLength));
}

export function generateTotpCode(secretBase32: string, timeStep: number, digits = 6): string {
  const key = base32Decode(secretBase32);
  const timeBuffer = Buffer.alloc(8);
  timeBuffer.writeBigInt64BE(BigInt(timeStep), 0);

  const hmac = createHmac("sha1", key);
  hmac.update(timeBuffer);
  const digest = hmac.digest();

  // Dynamic truncation (RFC 4226 Section 5.4)
  const offset = digest[digest.length - 1] & 0x0f;
  const binaryCode =
    ((digest[offset] & 0x7f) << 24) |
    ((digest[offset + 1] & 0xff) << 16) |
    ((digest[offset + 2] & 0xff) << 8) |
    (digest[offset + 3] & 0xff);

  const otp = binaryCode % Math.pow(10, digits);
  return String(otp).padStart(digits, "0");
}

export interface VerifyTotpOptions {
  window?: number; // Allowed step drift (default ±1 step)
  lastUsedStep?: number; // For anti-replay
  stepSeconds?: number; // Step duration in seconds (default 30)
}

export interface VerifyTotpResult {
  valid: boolean;
  step: number;
}

export function verifyTotp(
  inputCode: string,
  secretBase32: string,
  options: VerifyTotpOptions = {}
): VerifyTotpResult {
  const normalizedCode = inputCode.trim().replace(/\s+/g, "");

  if (!/^\d{6}$/.test(normalizedCode)) {
    return { valid: false, step: 0 };
  }

  const window = options.window ?? 1;
  const stepSeconds = options.stepSeconds ?? 30;
  const currentStep = Math.floor(Date.now() / 1000 / stepSeconds);

  for (let offset = -window; offset <= window; offset++) {
    const step = currentStep + offset;

    if (options.lastUsedStep !== undefined && step <= options.lastUsedStep) {
      // Reject already used time step (anti-replay)
      continue;
    }

    try {
      const expectedCode = generateTotpCode(secretBase32, step, 6);
      const inputBuffer = Buffer.from(normalizedCode);
      const expectedBuffer = Buffer.from(expectedCode);

      if (
        inputBuffer.length === expectedBuffer.length &&
        timingSafeEqual(inputBuffer, expectedBuffer)
      ) {
        return { valid: true, step };
      }
    } catch {
      return { valid: false, step: 0 };
    }
  }

  return { valid: false, step: 0 };
}

export function generateTotpUri(input: {
  username: string;
  secretBase32: string;
  issuer?: string;
}): string {
  const issuer = input.issuer ?? "Liceul Teoretic Ion Cantacuzino";
  const label = encodeURIComponent(`${issuer}:${input.username}`);
  const secret = encodeURIComponent(input.secretBase32);
  const encodedIssuer = encodeURIComponent(issuer);

  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;
}

export async function generateTotpQrDataUrl(otpauthUri: string): Promise<string> {
  return QRCode.toDataURL(otpauthUri, {
    margin: 1,
    width: 256,
    color: {
      dark: "#14532d",
      light: "#ffffff",
    },
  });
}

export function getActiveTotpSecret(): string | null {
  const envSecret = process.env.ADMIN_TOTP_SECRET?.trim();
  if (envSecret && /^[A-Z2-7]{16,64}$/i.test(envSecret)) {
    return envSecret.toUpperCase();
  }

  const dbSecret = getMetadataValue("admin_totp_secret");
  if (dbSecret && /^[A-Z2-7]{16,64}$/i.test(dbSecret)) {
    return dbSecret.toUpperCase();
  }

  return null;
}

export function isTotpActive(): boolean {
  return getActiveTotpSecret() !== null;
}

export function saveTotpSecret(secret: string): void {
  setMetadataValue("admin_totp_secret", secret.toUpperCase());
  setMetadataValue("admin_2fa_setup_completed", "true");
}

export function resetTotpSecret(): void {
  deleteMetadataValue("admin_totp_secret");
  deleteMetadataValue("admin_2fa_setup_completed");
  deleteMetadataValue("admin_last_totp_step");
}
