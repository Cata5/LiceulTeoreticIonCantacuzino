// Mock server-only for standalone script execution
import module from "node:module";
const originalRequire = module.createRequire(import.meta.url);
try {
  const resolved = originalRequire.resolve("server-only");
  originalRequire.cache[resolved] = {
    id: resolved,
    filename: resolved,
    loaded: true,
    exports: {},
  } as NodeModule;
} catch {}

import assert from "node:assert";

async function runTests() {
  const {
    base32Decode,
    base32Encode,
    generateTotpCode,
    generateTotpQrDataUrl,
    generateTotpSecret,
    generateTotpUri,
    getActiveTotpSecret,
    isTotpActive,
    resetTotpSecret,
    saveTotpSecret,
    verifyTotp,
  } = await import("../lib/server/security/totp");

  const {
    getAccountLockoutStatus,
    getLastUsedTotpStep,
    recordFailedLoginAttempt,
    recordUsedTotpStep,
    resetAccountLockout,
  } = await import("../lib/server/security/lockout");

  // Ensure environment variables for auth token test
  process.env.ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
  process.env.ADMIN_PASSWORD_HASH =
    process.env.ADMIN_PASSWORD_HASH ||
    "$2b$12$4S71rH2AykIcmYv9L7zs6OC7a8BvN7fCGDVx6u7H3X4z4ArYdA6x2";
  process.env.ADMIN_JWT_SECRET =
    process.env.ADMIN_JWT_SECRET ||
    "super_secret_jwt_key_at_least_32_characters_long_123456";

  const { createTotpSetupToken, verifyTotpSetupToken } = await import(
    "../lib/server/security/auth"
  );

  console.log("=== Testing 2FA and Security Pipeline ===");

  // 1. Initial State: Clean reset
  resetTotpSecret();
  resetAccountLockout();
  assert.strictEqual(getActiveTotpSecret(), null, "Active TOTP should be null initially");
  assert.strictEqual(isTotpActive(), false, "isTotpActive() should be false initially");
  console.log("✓ Initial clean state verified.");

  // 2. Base32 Encoding & Decoding
  const testBuffer = Buffer.from("Hello Cantacuzino!");
  const encoded = base32Encode(testBuffer);
  const decoded = base32Decode(encoded);
  assert.strictEqual(decoded.toString(), "Hello Cantacuzino!", "Base32 roundtrip failed");
  console.log("✓ Base32 encoding & decoding roundtrip verified.");

  // 3. Secret & TOTP Code Generation
  const secret = generateTotpSecret(20);
  assert.match(secret, /^[A-Z2-7]{32}$/, "Generated secret must be 32-char Base32 string");

  const currentStep = Math.floor(Date.now() / 1000 / 30);
  const code = generateTotpCode(secret, currentStep);
  assert.match(code, /^\d{6}$/, "Generated TOTP code must be 6 digits");
  console.log(`✓ TOTP generation verified: secret=${secret.slice(0, 8)}... code=${code}`);

  // 4. Verification & Anti-Replay
  const validRes = verifyTotp(code, secret, { window: 1 });
  assert.strictEqual(validRes.valid, true, "Valid code verification failed");
  assert.strictEqual(validRes.step, currentStep, "Step should match currentStep");

  // Verify anti-replay
  const replayRes = verifyTotp(code, secret, { window: 1, lastUsedStep: currentStep });
  assert.strictEqual(replayRes.valid, false, "Replay attack should be rejected");
  console.log("✓ Code verification & anti-replay protection verified.");

  // 5. Invalid codes rejected
  const invalidRes = verifyTotp("000000", secret, { window: 1 });
  // Unless by astronomical coincidence code was 000000
  if (code !== "000000") {
    assert.strictEqual(invalidRes.valid, false, "Invalid code should be rejected");
  }
  console.log("✓ Invalid code rejection verified.");

  // 6. QR Code Data URL Generation
  const uri = generateTotpUri({ username: "admin", secretBase32: secret });
  assert(uri.startsWith("otpauth://totp/"), "URI must have otpauth scheme");
  const qrDataUrl = await generateTotpQrDataUrl(uri);
  assert(qrDataUrl.startsWith("data:image/png;base64,"), "QR code must be a PNG Data URL");
  console.log(`✓ QR Code Data URL generation verified (length: ${qrDataUrl.length} bytes).`);

  // 7. Persistent SQLite Storage & Setup Transition
  saveTotpSecret(secret);
  assert.strictEqual(getActiveTotpSecret(), secret, "Active secret should now match saved secret");
  assert.strictEqual(isTotpActive(), true, "isTotpActive() should now be true");
  console.log("✓ SQLite persistence verified: secret saved and active.");

  // 8. Used step recording
  recordUsedTotpStep(currentStep);
  assert.strictEqual(getLastUsedTotpStep(), currentStep, "Last used step should match recorded step");
  console.log("✓ Step recording verified.");

  // 9. Account Lockout Progression
  resetAccountLockout();
  let status = getAccountLockoutStatus();
  assert.strictEqual(status.isLocked, false, "Account should not be locked initially");
  assert.strictEqual(status.failedAttempts, 0);

  // 4 failed attempts -> still unlocked
  for (let i = 0; i < 4; i++) {
    status = recordFailedLoginAttempt();
  }
  assert.strictEqual(status.isLocked, false, "4 failed attempts should not trigger lockout");
  assert.strictEqual(status.failedAttempts, 4);

  // 5th attempt -> triggers Tier 1 Lockout
  status = recordFailedLoginAttempt();
  assert.strictEqual(status.isLocked, true, "5 failed attempts must trigger lockout");
  assert(status.remainingSeconds > 0, "Remaining seconds must be positive");
  console.log(`✓ Lockout threshold verified (5 attempts -> locked for ${status.remainingSeconds}s).`);

  // Reset Lockout
  resetAccountLockout();
  status = getAccountLockoutStatus();
  assert.strictEqual(status.isLocked, false, "Lockout reset failed");
  assert.strictEqual(status.failedAttempts, 0);
  console.log("✓ Lockout reset verified.");

  // 10. Setup Token Cryptographic Verification
  const setupToken = await createTotpSetupToken({ username: "admin", secret });
  const verifiedSetup = await verifyTotpSetupToken(setupToken);
  assert.strictEqual(verifiedSetup?.username, "admin");
  assert.strictEqual(verifiedSetup?.secret, secret);

  // Tampered token test
  const tamperedToken = setupToken.slice(0, -5) + "abcde";
  const tamperedVerified = await verifyTotpSetupToken(tamperedToken);
  assert.strictEqual(tamperedVerified, null, "Tampered setup token must be rejected");
  console.log("✓ Setup token signing & tamper-resistance verified.");

  // 11. Clean Reset for subsequent usage
  resetTotpSecret();
  assert.strictEqual(getActiveTotpSecret(), null, "Reset should clear active secret");
  console.log("✓ 2FA secret reset successfully.");

  console.log("\n>>> ALL TESTS PASSED SUCCESSFULLY! <<<");
}

runTests().catch((err) => {
  console.error("Test failed:", err);
  process.exit(1);
});
