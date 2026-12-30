"use client";

import { useMemo, useState } from "react";

type ScreenRow = { id: number; cells: string[]; status?: string };
type ScreenDefinition = {
  title: string;
  eyebrow: string;
  description: string;
  addLabel: string;
  columns: string[];
  stats: { label: string; value: string; note: string }[];
  rows: ScreenRow[];
  tabs: string[];
};

const definitions: Record<string, ScreenDefinition> = {
  Pengajuan: {
    title: "Pengajuan layanan", eyebrow: "LAYANAN ADMINISTRASI", description: "Tinjau permintaan layanan dan pantau prosesnya sampai selesai.", addLabel: "Buat jenis layanan", columns: ["NOMOR / PEMOHON", "JENIS LAYANAN", "KANAL", "TANGGAL", "STATUS"],
    stats: [], tabs: ["Semua", "Baru", "Diproses", "Perlu revisi", "Selesai"],
    rows: [],
  },
  Pengumuman: {
    title: "Pengumuman", eyebrow: "INFORMASI ORGANISASI", description: "Buat dan atur informasi yang ditujukan kepada anggota organisasi.", addLabel: "Buat pengumuman", columns: ["JUDUL PENGUMUMAN", "TARGET PENERIMA", "PENULIS", "TANGGAL PUBLIKASI", "STATUS"],
    stats: [], tabs: ["Semua", "Dipublikasikan", "Draft", "Arsip"],
    rows: [],
  },
  Kegiatan: {
    title: "Kegiatan organisasi", eyebrow: "AGENDA & PARTISIPASI", description: "Kelola agenda, pendaftaran peserta, dan kehadiran kegiatan.", addLabel: "Buat kegiatan", columns: ["NAMA KEGIATAN", "PENYELENGGARA", "JADWAL", "PESERTA", "STATUS"],
    stats: [], tabs: ["Semua", "Akan datang", "Berlangsung", "Selesai"],
    rows: [],
  },
  Pembelajaran: {
    title: "Ruang belajar", eyebrow: "E-LEARNING", description: "Kelola kursus, materi, instruktur, dan progres belajar anggota.", addLabel: "Buat kursus", columns: ["KURSUS", "INSTRUKTUR", "MATERI", "PESERTA", "STATUS"],
    stats: [], tabs: ["Semua kursus", "Dipublikasikan", "Draft", "Kategori"],
    rows: [],
  },
  Perpustakaan: {
    title: "Perpustakaan digital", eyebrow: "PUSTAKA DIGITAL", description: "Atur katalog buku dan dokumen digital sesuai aturan akses.", addLabel: "Tambah koleksi", columns: ["JUDUL / PENULIS", "KATEGORI", "TAHUN", "AKSES", "STATUS"],
    stats: [], tabs: ["Semua koleksi", "Buku", "Dokumen", "Dipinjam"],
    rows: [],
  },
  Keuangan: {
    title: "Keuangan organisasi", eyebrow: "LAPORAN & TRANSAKSI", description: "Pantau pemasukan, pengeluaran, tagihan, dan verifikasi pembayaran.", addLabel: "Catat transaksi", columns: ["TANGGAL", "TRANSAKSI", "KATEGORI", "METODE", "NOMINAL", "STATUS"],
    stats: [], tabs: ["Semua transaksi", "Pemasukan", "Pengeluaran", "Tagihan", "Pembayaran"],
    rows: [],
  },
  "Pengguna & Akses": {
    title: "Pengguna dan hak akses", eyebrow: "KEAMANAN AKUN", description: "Jenis akun terdiri dari Admin dan Anggota. Rincian kewenangan akses masih menunggu konfirmasi.", addLabel: "Tambah pengguna", columns: ["PENGGUNA", "JENIS AKUN", "TERAKHIR AKTIF", "CATATAN", "STATUS AKUN"],
    stats: [], tabs: ["Semua akun", "Admin", "Anggota"],
    rows: [],
  },
  Dokumen: {
    title: "File dan dokumen", eyebrow: "PENGELOLAAN BERKAS", description: "Kelola lampiran pengajuan, materi, buku digital, dan dokumentasi kegiatan.", addLabel: "Unggah dokumen", columns: ["NAMA FILE", "MODUL", "DIUNGGAH OLEH", "UKURAN", "VISIBILITAS", "STATUS"],
    stats: [], tabs: ["Semua file", "Materi belajar", "Pengajuan", "Koleksi pustaka"],
    rows: [],
  },
  Notifikasi: {
    title: "Pusat notifikasi", eyebrow: "KOMUNIKASI", description: "Pantau dan siapkan notifikasi untuk anggota sesuai lingkupnya.", addLabel: "Kirim notifikasi", columns: ["NOTIFIKASI", "PENERIMA", "KANAL", "WAKTU", "STATUS"],
    stats: [], tabs: ["Semua", "Terkirim", "Terjadwal", "Gagal"],
    rows: [],
  },
  "Audit Log": {
    title: "Audit log", eyebrow: "JEJAK AKTIVITAS", description: "Tinjau perubahan penting yang dilakukan pengguna dalam sistem.", addLabel: "Ekspor log", columns: ["WAKTU", "PENGGUNA", "AKTIVITAS", "OBJEK", "LINGKUP"],
    stats: [], tabs: ["Semua aktivitas", "Anggota", "Akses", "Keuangan"],
    rows: [],
  },
};

function Mark({ children, tone = "green" }: { children: React.ReactNode; tone?: string }) {
  return <span className={`module-mark ${tone}`}>{children}</span>;
}

export default function ModuleScreen({ page, onAction }: { page: string; onAction: (message: string) => void }) {
  const definition = definitions[page];
  const [rows, setRows] = useState<ScreenRow[]>(definition?.rows ?? []);
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState(definition?.tabs[0] ?? "Semua");
  const [showForm, setShowForm] = useState(false);
  const [draft, setDraft] = useState("");
  const [accountType, setAccountType] = useState<"Admin" | "Anggota">("Anggota");

  if (!definition) return <section className="panel module-empty"><strong>Halaman tidak ditemukan</strong><p>Pilih modul dari navigasi di sebelah kiri.</p></section>;

  const visibleRows = useMemo(() => rows.filter((row) => {
    const matchesQuery = row.cells.join(" ").toLowerCase().includes(query.toLowerCase());
    const matchesTab = activeTab === definition.tabs[0] || activeTab === "Semua" || row.cells.some((cell) => cell.toLowerCase().includes(activeTab.toLowerCase()));
    return matchesQuery && matchesTab;
  }), [rows, query, activeTab, definition]);

  const isLearning = page === "Pembelajaran";
  const isFinance = page === "Keuangan";
  const isLibrary = page === "Perpustakaan";
  const isAccess = page === "Pengguna & Akses";
  const createItem = () => {
    if (!draft.trim()) return;
    const nextStatus = page === "Pengumuman" ? "Draft" : page === "Pembelajaran" ? "Draft" : page === "Pengguna & Akses" ? "Menunggu verifikasi" : "Aktif";
    const cells = page === "Pengguna & Akses"
      ? [draft.trim(), accountType, "Belum pernah masuk", accountType === "Admin" ? "Lingkup akses menunggu konfirmasi" : "—", nextStatus]
      : [draft.trim(), ...(definition.columns.length > 1 ? ["Teras Belajar"] : [])];
    while (cells.length < definition.columns.length) cells.push("—");
    cells[cells.length - 1] = nextStatus;
    setRows((current) => [{ id: Date.now(), cells, status: nextStatus }, ...current]);
    setShowForm(false);
    setDraft("");
    onAction(`${definition.addLabel} berhasil ditambahkan ke pratinjau`);
  };

  return <>
    <div className="module-title-row"><div><div className="eyebrow"><span className="eyebrow-line"/> {definition.eyebrow}</div><h1>{definition.title}</h1><p className="page-subtitle">{definition.description}</p></div><div className="welcome-actions"><button className="button button-outline" onClick={() => onAction("Ekspor akan tersedia setelah API siap")}><ModuleIcon name="download"/> Ekspor</button><button className="button button-primary" onClick={() => page === "Audit Log" ? onAction("Permintaan ekspor audit log disiapkan") : setShowForm(true)}><ModuleIcon name={page === "Audit Log" ? "download" : "plus"}/>{definition.addLabel}</button></div></div>

    {definition.stats.length > 0 && <section className="module-stat-grid">{definition.stats.map((stat, index) => <article className="module-stat" key={stat.label}><Mark tone={index === 1 ? "mint" : index === 2 ? "gold" : "green"}><ModuleIcon name={index === 0 ? "grid" : index === 1 ? "users" : "clock"}/></Mark><div><span>{stat.label}</span><strong>{stat.value}</strong><small>{stat.note}</small></div></article>)}</section>}

    {isLearning && <section className="learning-banner"><div className="learning-banner-copy"><span className="learning-kicker">RUANG BELAJAR</span><h2>Pengetahuan tumbuh saat dibagikan.</h2><p>Kelola pengalaman belajar anggota dari materi pertama hingga sertifikat.</p><div className="learning-pills"><span>Video & artikel</span><span>Kuis dan tugas</span><span>Progres belajar</span></div></div><div className="learning-graphic"><div className="learning-orbit orbit-one"/><div className="learning-orbit orbit-two"/><div className="learning-book"><ModuleIcon name="book"/></div><span className="learning-spark spark-a">✦</span><span className="learning-spark spark-b">✦</span></div></section>}

    {isFinance && <section className="finance-summary-grid"><article className="finance-balance"><div><span>Ringkasan kas</span><strong>Rp 0</strong><small>Belum ada transaksi tercatat</small></div><div className="balance-chip">Belum ada data</div></article><article className="finance-mini"><span>Pemasukan</span><strong>Rp 0</strong><small>Belum ada transaksi</small></article><article className="finance-mini"><span>Pengeluaran</span><strong>Rp 0</strong><small>Belum ada transaksi</small></article></section>}

    

    

    {isLibrary && <section className="library-summary"><div className="library-callout"><div className="library-callout-icon"><ModuleIcon name="book"/></div><div><strong>Koleksi untuk belajar dan bergerak</strong><span>Pastikan akses dokumen mengikuti izin dan lisensi yang berlaku.</span></div><button onClick={() => onAction("Informasi kebijakan akses koleksi")}>Atur akses <ModuleIcon name="arrow"/></button></div><div className="library-categories"><button className="library-category active" onClick={() => setActiveTab("Semua koleksi")}><span className="category-symbol">✦</span><strong>Semua koleksi</strong><small>146 item</small></button><button className="library-category" onClick={() => setActiveTab("Buku")}><span className="category-symbol category-gold">▤</span><strong>Buku</strong><small>98 item</small></button><button className="library-category" onClick={() => setActiveTab("Dokumen")}><span className="category-symbol category-mint">▧</span><strong>Dokumen digital</strong><small>48 item</small></button></div></section>}

    {isAccess && <section className="access-hold-banner"><span className="access-hold-icon">i</span><div><strong>Jenis akun: Admin dan Anggota</strong><p>Rincian kewenangan Admin dan lingkup akses belum ditetapkan sampai ada konfirmasi organisasi.</p></div><span className="access-hold-status">Lingkup akses ditunda</span></section>}

    <section className={`panel module-table-panel ${page === "Pengajuan" ? "request-cards-panel" : ""}`}><div className="module-panel-heading"><div><h2>{isLearning ? "Katalog kursus" : isLibrary ? "Koleksi terbaru" : isFinance ? "Transaksi terbaru" : definition.title}</h2><p>{isLearning ? "Atur materi, kuis, tugas, dan penerbitan kursus." : isLibrary ? "Katalog buku dan dokumen yang tersedia." : isFinance ? "Catatan pemasukan, pengeluaran, dan pembayaran." : "Data pratinjau untuk modul organisasi."}</p></div><button className="button button-soft" onClick={() => onAction("Filter lanjutan siap setelah kebutuhan data ditetapkan")}><ModuleIcon name="filter"/> Filter</button></div><div className="module-toolbar"><div className="module-tabs">{definition.tabs.map((tab) => <button key={tab} className={activeTab === tab ? "selected" : ""} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div><label className="table-search module-search"><ModuleIcon name="search"/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={`Cari ${page.toLowerCase()}...`}/></label></div><div className="member-table-scroll"><table className="member-table module-table"><thead><tr>{definition.columns.map((column) => <th key={column}>{column}</th>)}<th/></tr></thead><tbody>{visibleRows.map((row) => <tr key={row.id}>{row.cells.map((cell, index) => <td key={`${row.id}-${index}`}>{index === row.cells.length - 1 && row.status ? <span className={`module-status ${row.status.toLowerCase().replaceAll(" ", "-")}`}><i/>{row.status}</span> : index === 0 ? <strong className="module-row-title">{cell}</strong> : cell}</td>)}<td><div className="table-actions"><button className="row-action" title="Detail" onClick={() => onAction(`Membuka detail: ${row.cells[0]}`)}><ModuleIcon name="eye"/></button><button className="row-action" title="Opsi" onClick={() => onAction(`Opsi: ${row.cells[0]}`)}><ModuleIcon name="more"/></button></div></td></tr>)}{visibleRows.length === 0 && <tr><td colSpan={definition.columns.length + 1}><div className="empty-state"><div className="empty-icon"><ModuleIcon name="search"/></div><strong>Data tidak ditemukan</strong><span>Coba ubah pencarian atau kategori.</span><button onClick={() => { setQuery(""); setActiveTab(definition.tabs[0]); }}>Hapus filter</button></div></td></tr>}</tbody></table></div><div className="table-footer"><span>Menampilkan <strong>{visibleRows.length}</strong> dari <strong>{rows.length}</strong> data</span><div className="pagination"><button disabled>‹</button><button className="page-active">1</button><button disabled>›</button></div></div></section>

    {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}><section className="modal-card module-modal" role="dialog" aria-modal="true" aria-labelledby="module-modal-title"><div className="modal-head"><div><div className="eyebrow"><span className="eyebrow-line"/> {definition.eyebrow}</div><h2 id="module-modal-title">{definition.addLabel}</h2><p>Tambahkan item ke data pratinjau modul.</p></div><button className="icon-button modal-close" onClick={() => setShowForm(false)} aria-label="Tutup"><ModuleIcon name="close"/></button></div><label className="form-field"><span>{page === "Pengguna & Akses" ? "Nama atau email pengguna" : "Nama / judul"} <b>*</b></span><input autoFocus value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") createItem(); }} placeholder={page === "Pengguna & Akses" ? "nama@email.com" : `Nama ${page.toLowerCase()}...`}/></label>{page === "Pengguna & Akses" && <label className="form-field module-account-type"><span>Jenis akun</span><select value={accountType} onChange={(event) => setAccountType(event.target.value as "Admin" | "Anggota")}><option>Anggota</option><option>Admin</option></select></label>}<div className="form-note"><ModuleIcon name="clock"/><span>{page === "Pengguna & Akses" ? "Jenis akun hanya Admin atau Anggota. Lingkup akses belum ditentukan." : "Data belum disimpan ke server; ini hanya pratinjau UI."}</span></div><div className="modal-footer"><button className="button button-outline" onClick={() => setShowForm(false)}>Batal</button><button className="button button-primary" disabled={!draft.trim()} onClick={createItem}>Simpan</button></div></section></div>}
  </>;
}

function ModuleIcon({ name }: { name: string }) {
  const props = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    plus: <path d="M12 5v14M5 12h14"/>, download: <path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>, grid: <><rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/></>, users: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1m2-9a3 3 0 1 0 0-6m4 15v-1a6 6 0 0 0-3-5"/></>, clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>, book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7M8 10h8"/></>, file: <><path d="M7 3.5h7l4 4V20H6V4.5a1 1 0 0 1 1-1Z"/><path d="M14 3.5v4h4M9 13h6"/></>, more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>, arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>, filter: <path d="M4 6h16M7 12h10M10 18h4"/>, search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>, eye: <><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>, close: <path d="m6 6 12 12M18 6 6 18"/>,
  };
  return <svg {...props}>{paths[name] ?? paths.grid}</svg>;
}
