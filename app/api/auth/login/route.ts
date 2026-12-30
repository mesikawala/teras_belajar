import { createSession, verifyPassword } from "@/lib/auth";
import { db } from "@/lib/db";
import { cookies } from "next/headers";

// Temporary UI testing account. Remove this fallback before real use.
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "terasbelajar123";
const DEMO_COOKIE = "teras_demo_session";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) return Response.json({ error: "Username dan kata sandi wajib diisi." }, { status: 400 });

  if (!process.env.DATABASE_URL) {
    if (username !== DEMO_USERNAME || password !== DEMO_PASSWORD) {
      return Response.json({ error: "Username atau kata sandi tidak cocok." }, { status: 401 });
    }
    (await cookies()).set(DEMO_COOKIE, "demo-admin-session", {
      httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax",
      path: "/", maxAge: body.remember === true ? 30 * 86400 : 86400,
    });
    return Response.json({ ok: true, demo: true });
  }

  try {
    const { rows } = await db.query(
      "SELECT id::text, password_hash FROM accounts WHERE username = $1 AND account_type = 'ADMIN' LIMIT 1",
      [username],
    );
    if (!rows[0]) {
      return Response.json({ error: "Akun Admin belum dibuat. Jalankan npm run create-admin di terminal proyek." }, { status: 409 });
    }
    if (!(await verifyPassword(password, rows[0].password_hash))) {
      return Response.json({ error: "Username atau kata sandi tidak cocok." }, { status: 401 });
    }
    await createSession(rows[0].id, body.remember === true);
    return Response.json({ ok: true });
  } catch (error) {
    console.error("POST /api/auth/login failed", error);
    return Response.json({ error: "Login belum dapat diproses. Periksa koneksi database." }, { status: 500 });
  }
}
