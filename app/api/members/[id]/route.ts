import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin";

const statusToDb: Record<string, string> = {
  Aktif: "ACTIVE",
  "Menunggu verifikasi": "PENDING_VERIFICATION",
  "Tidak aktif": "INACTIVE",
};

export async function PUT(request: Request, context: RouteContext<"/api/members/[id]">) {
  const account = await requireAdminApi();
  if (account instanceof Response) return account;
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return Response.json({ error: "Nama anggota wajib diisi." }, { status: 400 });
  }
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const old = await client.query("SELECT membership_status FROM member_profiles WHERE id = $1 FOR UPDATE", [id]);
    if (!old.rowCount) {
      await client.query("ROLLBACK");
      return Response.json({ error: "Anggota tidak ditemukan." }, { status: 404 });
    }
    const nextStatus = statusToDb[body.status] ?? "ACTIVE";
    await client.query(
      `UPDATE member_profiles SET full_name = $2, email = NULLIF($3, ''), phone = NULLIF($4, ''),
       membership_status = $5, updated_at = now() WHERE id = $1`,
      [id, body.name.trim(), (body.email ?? "").trim(), (body.phone ?? "").trim(), nextStatus],
    );
    if (old.rows[0].membership_status !== nextStatus) {
      await client.query(
        `INSERT INTO membership_status_history(member_profile_id, previous_status, new_status)
         VALUES ($1, $2, $3)`, [id, old.rows[0].membership_status, nextStatus],
      );
    }
    await client.query("COMMIT");
    return Response.json({ ok: true });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("PUT /api/members/[id] failed", error);
    return Response.json({ error: "Gagal memperbarui anggota." }, { status: 500 });
  } finally {
    client.release();
  }
}
