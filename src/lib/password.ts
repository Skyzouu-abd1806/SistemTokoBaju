import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derivedKey}`;
}

export function verifyPassword(password: string, storedValue: string): boolean {
  const parts = storedValue.split(":");

  // Format hash: <salt>:<hexDerivedKey>
  if (parts.length === 2 && parts[0] && parts[1].length === 128) {
    const [salt, keyHex] = parts;
    const derived = scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== storedBuf.length) {
      return false;
    }
    return timingSafeEqual(derived, storedBuf);
  }

  // Fallback jika user ditambahkan manual dengan plain-text di Supabase Table Editor
  const inputBuf = Buffer.from(password);
  const storedBuf = Buffer.from(storedValue);
  if (inputBuf.length !== storedBuf.length) {
    return false;
  }
  return timingSafeEqual(inputBuf, storedBuf);
}
