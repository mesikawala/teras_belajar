import { notFound } from "next/navigation";
import { AdminPanel, type Page } from "../../admin-panel";
import { requireAdmin } from "@/lib/require-admin";

const pages: Record<string, Page> = {
  anggota: "Anggota",
  pengajuan: "Pengajuan",
  pengumuman: "Pengumuman",
  kegiatan: "Kegiatan",
  pembelajaran: "Pembelajaran",
  perpustakaan: "Perpustakaan",
  keuangan: "Keuangan",
  pengguna: "Pengguna & Akses",
  dokumen: "Dokumen",
  notifikasi: "Notifikasi",
  "audit-log": "Audit Log",
};

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  await requireAdmin();
  const { module } = await params;
  const initialPage = pages[module];
  if (!initialPage) notFound();
  return <AdminPanel initialPage={initialPage} />;
}
