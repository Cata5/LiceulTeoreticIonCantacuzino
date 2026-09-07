import { randomBytes } from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buffer) {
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

const secret = base32Encode(randomBytes(20));
const issuer = "Liceul Teoretic Ion Cantacuzino";
const username = process.env.ADMIN_USERNAME || "admin";
const label = encodeURIComponent(`${issuer}:${username}`);
const encodedIssuer = encodeURIComponent(issuer);
const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;

console.log("================================================================");
console.log("  CONFIGURARE AUTENTIFICARE CU 2 FACTORI (TOTP 2FA)");
console.log("  Liceul Teoretic „Ion Cantacuzino”");
console.log("================================================================\n");

console.log("1. Adăugați linia următoare în fișierul .env.local:");
console.log("----------------------------------------------------------------");
console.log(`ADMIN_TOTP_SECRET=${secret}`);
console.log("----------------------------------------------------------------\n");

console.log("2. Cheia secretă manuală (pentru adăugare manuală în aplicație):");
console.log(`   Secret: ${secret}`);
console.log(`   Tip:    Time-based (TOTP, 30 secunde, 6 cifre, SHA1)\n`);

console.log("3. Link de import direct (copiați în browser/aplicație suportată):");
console.log(`   ${otpauthUri}\n`);

console.log("4. Aplicații recomandate pe telefon sau desktop:");
console.log("   - Google Authenticator (Android / iOS)");
console.log("   - Apple Passwords & Code Generator (iOS / macOS)");
console.log("   - Microsoft Authenticator (Android / iOS)");
console.log("   - 1Password / Bitwarden / Aegis / KeePassXC\n");

console.log("După salvarea variabilei în .env.local și repornirea serverului,");
console.log("panoul de administrare va solicita codul de 6 cifre la fiecare conectare.");
console.log("================================================================");
