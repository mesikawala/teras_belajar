import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin";

const statusToDb: Record<string, string> = {
  Aktif: "ACTIVE",
  "Menunggu verifikasi": "PENDING_VERIFICATION",
  "Tidak aktif": "INACTIVE",
};

const selectMembers = `SELECT id::text, full_name AS name, COALESCE(email, '') AS email,
  COALESCE(phone, '') AS phone,
  CASE membership_status WHEN 'ACTIVE' THEN 'Aktif'
    WHEN 'PENDING_VERIFICATION' THEN 'Menunggu verifikasi' ELSE 'Tidak aktif' END AS status,
  COALESCE(joined_at::text, created_at::date::text) AS joined
  FROM member_profiles`;

export async function GET() {
  const account = await requireAdminApi();
  if (account instanceof Response) return account;
  try {
    const { rows } = await db.query(`${selectMembers} ORDER BY created_at DESC`);
    return Response.json(rows);
  } catch (error) {
    console.error("GET /api/members failed", error);
    return Response.json({ error: "Tidak bisa mengambil data anggota." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const account = await requireAdminApi();
  if (account instanceof Response) return account;
  const body = await request.json().catch(() => null);
  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return Response.json({ error: "Nama anggota wajib diisi." }, { status: 400 });
  }
  try {
    const result = await db.query(
      `INSERT INTO member_profiles(full_name, email, phone, membership_status, joined_at)
       VALUES ($1, NULLIF($2, ''), NULLIF($3, ''), $4, CURRENT_DATE) RETURNING id`,
      [body.name.trim(), (body.email ?? "").trim(), (body.phone ?? "").trim(), statusToDb[body.status] ?? "ACTIVE"],
    );
    const { rows } = await db.query(`${selectMembers} WHERE id = $1`, [result.rows[0].id]);
    return Response.json(rows[0], { status: 201 });
  } catch (error) {
    console.error("POST /api/members failed", error);
    return Response.json({ error: "Gagal menyimpan anggota." }, { status: 500 });
  }
}
