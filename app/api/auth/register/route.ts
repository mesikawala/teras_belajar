import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return Response.json({ error: "Pendaftaran anggota memerlukan database online. Coba lagi setelah database tersambung." }, { status: 503 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const phone = typeof body?.phone === "string" ? body.phone.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (name.length < 2 || username.length < 3 || password.length < 10) return Response.json({ error: "Nama, username minimal 3 karakter, dan kata sandi minimal 10 karakter wajib diisi." }, { status: 400 });
  try {
    const passwordHash = await hashPassword(password);
    const client = await db.connect();
    try {
      await client.query("BEGIN");
      const account = await client.query("INSERT INTO accounts(username, password_hash, account_type) VALUES ($1, $2, 'MEMBER') RETURNING id", [username, passwordHash]);
      await client.query("INSERT INTO member_profiles(account_id, full_name, email, phone, membership_status) VALUES ($1, $2, NULLIF($3,''), NULLIF($4,''), 'PENDING_VERIFICATION')", [account.rows[0].id, name, email, phone]);
      await client.query("COMMIT");
    } catch (error) { await client.query("ROLLBACK"); throw error; }
    finally { client.release(); }
    return Response.json({ ok: true }, { status: 201 });
  } catch (error) {
    if ((error as { code?: string })?.code === "23505") return Response.json({ error: "Username sudah digunakan." }, { status: 409 });
    console.error("POST /api/auth/register failed", error);
    return Response.json({ error: "Pendaftaran gagal disimpan." }, { status: 500 });
  }
}
