import { createCipheriv, createDecipheriv, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const stepSeconds = 30;
const digits = 6;

function keyFromEnvironment(): Buffer {
  const value = process.env.MFA_ENCRYPTION_KEY;
  if (!value) throw new Error("MFA_ENCRYPTION_KEY is required to use MFA.");
  const key = Buffer.from(value, "base64");
  if (key.length !== 32) throw new Error("MFA_ENCRYPTION_KEY must be a base64-encoded 32-byte key.");
  return key;
}

export function generateTotpSecret(): string {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; const bytes = randomBytes(20); let bits = ""; let output = "";
  for (const byte of bytes) bits += byte.toString(2).padStart(8, "0");
  for (let i = 0; i < bits.length; i += 5) output += alphabet[Number.parseInt(bits.slice(i, i + 5).padEnd(5, "0"), 2)];
  return output;
}
export function encryptTotpSecret(secret: string): string {
  const iv = randomBytes(12); const cipher = createCipheriv("aes-256-gcm", keyFromEnvironment(), iv);
  const ciphertext = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString("base64url")).join(".");
}
export function decryptTotpSecret(value: string): string {
  const [ivValue, tagValue, ciphertextValue] = value.split(".");
  if (!ivValue || !tagValue || !ciphertextValue) throw new Error("Invalid MFA secret.");
  const decipher = createDecipheriv("aes-256-gcm", keyFromEnvironment(), Buffer.from(ivValue, "base64url"));
  decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextValue, "base64url")), decipher.final()]).toString("utf8");
}
function base32Decode(value: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; let bits = "";
  for (const char of value.toUpperCase()) { const index = alphabet.indexOf(char); if (index < 0) throw new Error("Invalid TOTP secret."); bits += index.toString(2).padStart(5, "0"); }
  const bytes: number[] = []; for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(Number.parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}
export function verifyTotp(secret: string, code: string, at = Date.now()): boolean {
  if (!/^\d{6}$/.test(code)) return false;
  const counter = Math.floor(at / 1000 / stepSeconds);
  for (const offset of [-1, 0, 1]) {
    const buffer = Buffer.alloc(8); buffer.writeBigUInt64BE(BigInt(counter + offset));
    const digest = createHmac("sha1", base32Decode(secret)).update(buffer).digest(); const position = (digest[digest.length - 1] ?? 0) & 15;
    const value = (((digest[position] ?? 0) & 127) << 24 | ((digest[position + 1] ?? 0) & 255) << 16 | ((digest[position + 2] ?? 0) & 255) << 8 | ((digest[position + 3] ?? 0) & 255)) % 10 ** digits;
    const expected = String(value).padStart(digits, "0"); if (timingSafeEqual(Buffer.from(expected), Buffer.from(code))) return true;
  }
  return false;
}
export function generateRecoveryCodes(count = 10): string[] { return Array.from({ length: count }, () => randomBytes(8).toString("hex")); }
export function hashRecoveryCode(code: string): string { return createHmac("sha256", keyFromEnvironment()).update(code).digest("hex"); }
