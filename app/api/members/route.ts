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
  return Response.json({ error: "Anggota mendaftar sendiri melalui halaman pendaftaran." }, { status: 403 });
}
