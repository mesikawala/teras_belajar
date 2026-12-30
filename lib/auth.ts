import { createHash, randomBytes, scrypt as nodeScrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const scrypt = promisify(nodeScrypt);
const SESSION_COOKIE = "teras_session";

export type AuthAccount = { id: string; username: string; accountType: "ADMIN" | "MEMBER" };

export async function verifyPassword(password: string, stored: string) {
  const [algorithm, salt, expectedHex] = stored.split(":");
  if (algorithm !== "scrypt" || !salt || !expectedHex) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const derived = (await scrypt(password, salt, expected.length)) as Buffer;
  return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${key.toString("hex")}`;
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(accountId: string, remember: boolean) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (remember ? 30 : 1) * 24 * 60 * 60 * 1000);
  await db.query("INSERT INTO auth_sessions(account_id, token_hash, expires_at) VALUES ($1, $2, $3)", [accountId, hashSessionToken(token), expiresAt]);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function getCurrentAccount(): Promise<AuthAccount | null> {
  if (!process.env.DATABASE_URL) {
    const demoToken = (await cookies()).get("teras_demo_session")?.value;
    return demoToken === "demo-admin-session"
      ? { id: "demo-admin", username: "admin", accountType: "ADMIN" }
      : null;
  }
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await db.query(
    `SELECT a.id::text, a.username, a.account_type
     FROM auth_sessions s JOIN accounts a ON a.id = s.account_id
     WHERE s.token_hash = $1 AND s.expires_at > now() AND a.account_type = 'ADMIN'`,
    [hashSessionToken(token)],
  );
  const account = rows[0];
  return account ? { id: account.id, username: account.username, accountType: account.account_type } : null;
}

export async function deleteCurrentSession() {
  const jar = await cookies();
  jar.delete("teras_demo_session");
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.query("DELETE FROM auth_sessions WHERE token_hash = $1", [hashSessionToken(token)]);
  jar.delete(SESSION_COOKIE);
}
