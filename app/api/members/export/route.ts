import { db } from "@/lib/db";
import { requireAdminApi } from "@/lib/require-admin";

function csvCell(value: unknown) {
  let text = String(value ?? "");
  // Prevent spreadsheet apps from treating user supplied text as a formula.
  if (/^[\s\u0000-\u001f]*[=+@-]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

export async function GET() {
  const account = await requireAdminApi();
  if (account instanceof Response) return account;

  try {
    const { rows } = await db.query(
      `SELECT full_name AS name, COALESCE(email, '') AS email,
        COALESCE(phone, '') AS phone,
        CASE membership_status WHEN 'ACTIVE' THEN 'Aktif'
          WHEN 'PENDING_VERIFICATION' THEN 'Menunggu verifikasi' ELSE 'Tidak aktif' END AS status,
        COALESCE(joined_at::text, created_at::date::text) AS joined
       FROM member_profiles ORDER BY created_at DESC`,
    );
    const lines = [
      ["Nama lengkap", "Email", "Nomor telepon", "Status anggota", "Tanggal bergabung"],
      ...rows.map((member) => [member.name, member.email, member.phone, member.status, member.joined]),
    ];
    const csv = `\uFEFF${lines.map((line) => line.map(csvCell).join(",")).join("\r\n")}`;

    return new Response(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="data-anggota.csv"',
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET /api/members/export failed", error);
    return Response.json({ error: "Gagal mengekspor data anggota." }, { status: 500 });
  }
}
