import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "dr_buelvas_admin_session";

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET || "dr-buelvas-v3-secret-key-2026"
  );
}

export function getExpectedAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "2026";
}

function signToken(payload: string): string {
  const hmac = crypto
    .createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
  return `${payload}.${hmac}`;
}

export function createAdminSessionCookieValue(): string {
  const issuedAt = Date.now().toString();
  return signToken(issuedAt);
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = signToken(payload).split(".")[1];

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return false;

  const issuedAt = Number(payload);
  if (!Number.isFinite(issuedAt)) return false;
  // Válido por 12 horas
  return Date.now() - issuedAt < 1000 * 60 * 60 * 12;
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
