import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, type UserRole } from "@/lib/auth";

export interface SessionUser {
  userId: number;
  username: string;
  role: UserRole;
}

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET?.trim() ||
    "toko-pakaian-dev-session-secret-change-in-production"
  );
}

function signPayload(encodedPayload: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createSessionToken(user: SessionUser): string {
  const encodedPayload = Buffer.from(JSON.stringify(user), "utf8").toString(
    "base64url"
  );
  const signature = signPayload(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(
  token: string | undefined
): SessionUser | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedPayload, signature] = parts;
  const expectedSig = signPayload(encodedPayload);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expectedBuf.length ||
    !timingSafeEqual(sigBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as Partial<SessionUser>;

    if (
      typeof parsed.userId === "number" &&
      typeof parsed.username === "string" &&
      (parsed.role === "admin" || parsed.role === "kasir")
    ) {
      return {
        userId: parsed.userId,
        username: parsed.username,
        role: parsed.role,
      };
    }

    return null;
  } catch {
    return null;
  }
}

export async function getServerSession(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
