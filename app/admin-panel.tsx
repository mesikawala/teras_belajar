"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import ModuleScreen from "./module-screen";

type MemberStatus = "Aktif" | "Menunggu verifikasi" | "Tidak aktif";
type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: MemberStatus;
  joined: string;
};
export type Page = "Dashboard" | "Anggota" | "Pengajuan" | "Pengumuman" | "Kegiatan" | "Pembelajaran" | "Perpustakaan" | "Keuangan" | "Pengguna & Akses" | "Dokumen" | "Notifikasi" | "Audit Log";
type Modal = "add" | "edit" | "detail" | null;

const navItems = [
  { label: "Dashboard", icon: "grid", slug: "dashboard" },
  { label: "Anggota", icon: "users", slug: "anggota" },
  { label: "Pengajuan", icon: "file", slug: "pengajuan" },
  { label: "Pengumuman", icon: "megaphone", slug: "pengumuman" },
  { label: "Kegiatan", icon: "calendar", slug: "kegiatan" },
  { label: "Pembelajaran", icon: "file", slug: "pembelajaran" },
  { label: "Perpustakaan", icon: "file", slug: "perpustakaan" },
  { label: "Keuangan", icon: "wallet", slug: "keuangan" },
  { label: "Pengguna & Akses", icon: "users", slug: "pengguna" },
  { label: "Dokumen", icon: "file", slug: "dokumen" },
  { label: "Notifikasi", icon: "bell", slug: "notifikasi" },
  { label: "Audit Log", icon: "clock", slug: "audit-log" },
];

const pageSlugs: Record<Page, string> = {
  Dashboard: "dashboard", Anggota: "anggota", Pengajuan: "pengajuan", Pengumuman: "pengumuman", Kegiatan: "kegiatan", Pembelajaran: "pembelajaran", Perpustakaan: "perpustakaan", Keuangan: "keuangan", "Pengguna & Akses": "pengguna", Dokumen: "dokumen", Notifikasi: "notifikasi", "Audit Log": "audit-log",
};

function Icon({ name, size = 19 }: { name: string; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></>,
    users: <><path d="M16 20v-1.7a3.3 3.3 0 0 0-3.3-3.3H7.3A3.3 3.3 0 0 0 4 18.3V20"/><circle cx="10" cy="7.5" r="3.5"/><path d="M17 11a3.4 3.4 0 0 0 0-6.7M20 20v-1.7a3.3 3.3 0 0 0-2.5-3.2"/></>,
    org: <><rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-2h12v2M18 14v-2"/></>,
    file: <><path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1Z"/><path d="M14 3.5v4h4M9 13h6M9 17h6"/></>,
    megaphone: <><path d="m4 13 13 5V6L4 11v2Z"/><path d="m7 14 2 6h3l-2-5M17 9a3 3 0 0 1 0 6"/></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 10h17"/></>,
    wallet: <><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 8h18M16 14h2M6 5V3h12v2"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    chevron: <path d="m7 10 5 5 5-5"/>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    edit: <><path d="m14 5 5 5M4 20l4.5-1 10.2-10.2a2.1 2.1 0 0 0-3-3L5.5 16 4 20Z"/></>,
    eye: <><path d="M2.5 12s3.3-6 9.5-6 9.5 6 9.5 6-3.3 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.5"/></>,
    download: <><path d="M12 3v12M7 10l5 5 5-5M4 20h16"/></>,
    filter: <><path d="M4 6h16M7 12h10M10 18h4"/></>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
    phone: <path d="M7 3h3l1.5 4-2 1.5a15 15 0 0 0 6 6l1.5-2 4 1.5v3c0 1-1 2-2 2C10 18 6 14 4 7c0-2 1-4 3-4Z"/>,
  };
  return <svg {...common}>{paths[name] ?? paths.grid}</svg>;
}

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((word) => word[0]).join("").toUpperCase();
}

function Status({ status }: { status: MemberStatus }) {
  const cls = status === "Aktif" ? "status-active" : status === "Menunggu verifikasi" ? "status-pending" : "status-inactive";
  return <span className={`status ${cls}`}><span className="status-dot" />{status}</span>;
}

export function AdminPanel({ initialPage = "Dashboard" }: { initialPage?: Page }) {
  const router = useRouter();
  const [page, setPage] = useState<Page>(initialPage);
  const [members, setMembers] = useState<Member[]>([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua status");
  const [modal, setModal] = useState<Modal>(null);
  const [selected, setSelected] = useState<Member | null>(null);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", status: "Aktif" as MemberStatus });

  useEffect(() => setPage(initialPage), [initialPage]);

  useEffect(() => {
    fetch("/api/members")
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Gagal memuat anggota");
        setMembers(data);
      })
      .catch((error: Error) => showToast(error.message));
  }, []);

  const navigateTo = (target: Page) => {
    setPage(target);
    router.push(target === "Dashboard" ? "/" : `/admin/${pageSlugs[target]}`);
  };

  const filtered = useMemo(() => members.filter((member) => {
    const textMatch = `${member.name} ${member.email}`.toLowerCase().includes(query.toLowerCase());
    return textMatch && (statusFilter === "Semua status" || member.status === statusFilter);
  }), [members, query, statusFilter]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };
  const openAdd = () => {
    setForm({ name: "", email: "", phone: "", status: "Aktif" });
    setModal("add");
  };
  const openEdit = (member: Member) => {
    setSelected(member);
    setForm({ name: member.name, email: member.email, phone: member.phone, status: member.status });
    setModal("edit");
  };
  const openDetail = (member: Member) => { setSelected(member); setModal("detail"); };
  const saveMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const editing = modal === "edit" && selected;
      const response = await fetch(editing ? `/api/members/${selected.id}` : "/api/members", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Tidak bisa menyimpan data anggota");
      if (editing) {
        setMembers((current) => current.map((member) => member.id === selected.id ? { ...member, ...form } : member));
        showToast("Data anggota berhasil diperbarui");
      } else {
        setMembers((current) => [data, ...current]);
        showToast("Anggota baru berhasil ditambahkan");
      }
      setModal(null);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Tidak bisa menyimpan data anggota");
    }
  };

  const exportMembers = async () => {
    try {
      const response = await fetch("/api/members/export");
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error ?? "Tidak bisa mengekspor data anggota.");
      }
      const file = await response.blob();
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = "data-anggota.csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showToast("Data anggota berhasil diekspor ke CSV");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Tidak bisa mengekspor data anggota.");
    }
  };

  const dashboard = page === "Dashboard";
  const membersPage = page === "Anggota";
  const activeCount = members.filter((member) => member.status === "Aktif").length;
  const pendingCount = members.filter((member) => member.status === "Menunggu verifikasi").length;

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand"><div className="brand-mark">TB</div><span>Teras Belajar</span><span className="brand-caption">PANEL ADMIN</span></div>
        <div className="side-label">MENU UTAMA</div>
        <nav className="side-nav" aria-label="Navigasi utama">
          {navItems.map((item) => {
            const active = page === item.label;
            return <button key={item.label} className={`nav-item ${active ? "active" : ""}`} onClick={() => navigateTo(item.label as Page)}>
              <Icon name={item.icon} /><span>{item.label}</span>
            </button>;
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-note-icon"><Icon name="users" size={17} /></div>
          <div><strong>Kelola anggota</strong><p>Pastikan data anggota selalu terbaru.</p></div>
          <button className="sidebar-note-button" onClick={() => { navigateTo("Anggota"); setQuery(""); }}>Buka data anggota <Icon name="arrow" size={15} /></button>
        </div>
        <div className="sidebar-footer"><span className="online-dot" /> Sistem berjalan normal <span className="version">v0.1</span></div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Teras Belajar</span><span className="breadcrumb-slash">/</span><strong>{page}</strong></div>
          <div className="topbar-actions">
            <label className="global-search"><Icon name="search" size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} onFocus={() => {}} onKeyDown={(e) => { if (e.key === "Enter") navigateTo("Anggota"); }} placeholder="Cari nama atau email anggota..." /><kbd>⌘ K</kbd></label>
            <button className="icon-button notification-button" aria-label="Notifikasi" onClick={() => showToast("Belum ada notifikasi baru")}><Icon name="bell" size={19} /><i /></button>
            <div className="top-profile"><div className="avatar avatar-yellow">AD</div><div className="profile-copy"><strong>Administrator</strong><span>Admin</span></div><button className="profile-chevron" aria-label="Keluar" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/login"); router.refresh(); }}>Keluar</button></div>
          </div>
        </header>

        <div className="content-wrap">
          {dashboard ? <>
            <div className="welcome-row">
              <div><div className="eyebrow"><span className="eyebrow-line" /> PANEL ADMINISTRASI</div><h1>Selamat datang <span className="wave">✦</span></h1><p className="page-subtitle">Ringkasan Teras Belajar</p></div>
              <div className="welcome-actions"><button className="button button-outline" onClick={() => showToast("Fitur impor akan tersedia setelah backend disiapkan")}><Icon name="download" size={17} /> Impor data</button><button className="button button-primary" onClick={openAdd}><Icon name="plus" size={18} /> Tambah anggota</button></div>
            </div>

            <section className="metrics-grid" aria-label="Ringkasan organisasi">
              <article className="metric-card metric-primary"><div className="metric-top"><span>Total anggota</span><span className="metric-icon metric-icon-light"><Icon name="users" /></span></div><div className="metric-value">{members.length.toLocaleString("id-ID")}</div><div className="metric-foot"><span>Profil anggota terdaftar</span></div></article>
              <article className="metric-card"><div className="metric-top"><span>Anggota aktif</span><span className="metric-icon mint-icon"><Icon name="check" /></span></div><div className="metric-value">{activeCount.toLocaleString("id-ID")}</div><div className="metric-foot"><span className="metric-trend green-text">{Math.round(activeCount / Math.max(members.length, 1) * 100)}%</span><span>dari seluruh anggota</span></div><div className="metric-progress"><span style={{ width: `${activeCount / Math.max(members.length, 1) * 100}%` }} /></div></article>
              <article className="metric-card"><div className="metric-top"><span>Menunggu verifikasi</span><span className="metric-icon yellow-icon"><Icon name="clock" /></span></div><div className="metric-value">{pendingCount}</div><button className="metric-link" onClick={() => { navigateTo("Anggota"); setStatusFilter("Menunggu verifikasi"); }}>Periksa data anggota <Icon name="arrow" size={14} /></button></article>
            </section>

            <section className="dashboard-grid">
              <article className="panel growth-panel"><div className="panel-heading"><div><h2>Pertumbuhan anggota</h2><p>Grafik ditampilkan setelah riwayat data tersedia.</p></div></div><div className="summary-list"><p className="page-subtitle">Belum ada data pertumbuhan anggota.</p></div></article>
              <article className="panel summary-panel"><div className="panel-heading"><div><h2>Status anggota</h2><p>Ringkasan profil tersimpan</p></div><button className="round-more" aria-label="Buka daftar anggota" onClick={() => navigateTo("Anggota")}><Icon name="more" /></button></div><div className="summary-list"><p className="page-subtitle">{members.length === 0 ? "Belum ada data anggota." : `${activeCount} aktif · ${pendingCount} menunggu verifikasi`}</p></div><button className="panel-footer-link" onClick={() => navigateTo("Anggota")}>Lihat seluruh anggota <Icon name="arrow" size={15} /></button></article>
            </section>

            <section className="bottom-grid">
              <article className="panel latest-panel"><div className="panel-heading"><div><h2>Anggota terbaru</h2><p>Data anggota yang baru bergabung</p></div><button className="text-link" onClick={() => navigateTo("Anggota")}>Lihat semua <Icon name="arrow" size={15} /></button></div><div className="latest-table-wrap"><table className="latest-table"><thead><tr><th>Nama anggota</th><th>Tanggal bergabung</th><th>Status</th><th/></tr></thead><tbody>{members.slice(0, 4).map((member, index) => <tr key={member.id}><td><div className="member-identity"><div className={`avatar avatar-small avatar-tone-${index % 4}`}>{initials(member.name)}</div><div><strong>{member.name}</strong></div></div></td><td>{member.joined}</td><td><Status status={member.status} /></td><td><button className="row-more" aria-label={`Lihat ${member.name}`} onClick={() => { navigateTo("Anggota"); openDetail(member); }}><Icon name="more" size={18} /></button></td></tr>)}</tbody></table></div></article>
              <article className="panel activity-panel"><div className="panel-heading"><div><h2>Aktivitas terbaru</h2><p>Perubahan data</p></div></div><div className="activity-list"><p className="page-subtitle">Belum ada aktivitas.</p></div><button className="panel-footer-link" onClick={() => navigateTo("Audit Log")}>Buka audit log <Icon name="arrow" size={15} /></button></article>
            </section>
            <footer className="page-footer"><span>© 2026 Teras Belajar · Panel Admin</span><span><i className="online-dot"/>Data anggota tersimpan</span></footer>
          </> : membersPage ? <>
            <div className="members-title-row"><div><div className="eyebrow"><span className="eyebrow-line" /> DATA ORGANISASI</div><h1>Manajemen anggota</h1><p className="page-subtitle">Kelola informasi dan status anggota di lingkup organisasi.</p></div><div className="welcome-actions"><button className="button button-outline" onClick={exportMembers}><Icon name="download" size={17} /> Ekspor CSV</button><button className="button button-primary" onClick={openAdd}><Icon name="plus" size={18} /> Tambah anggota</button></div></div>
            <section className="member-stats"><article className="member-stat-card"><div className="stat-symbol stat-symbol-green"><Icon name="users" /></div><div><span>Total anggota</span><strong>{members.length.toLocaleString("id-ID")}</strong></div><small>Seluruh anggota</small></article><article className="member-stat-card"><div className="stat-symbol stat-symbol-mint"><Icon name="check" /></div><div><span>Anggota aktif</span><strong>{activeCount.toLocaleString("id-ID")}</strong></div><small className="small-green">Terdaftar aktif</small></article><article className="member-stat-card"><div className="stat-symbol stat-symbol-yellow"><Icon name="clock" /></div><div><span>Perlu verifikasi</span><strong>{pendingCount}</strong></div><small className="small-yellow">Butuh ditinjau</small></article></section>
            <section className="panel members-panel"><div className="members-panel-head"><div><h2>Daftar anggota</h2><p>Informasi anggota yang terdaftar pada organisasi</p></div><button className="button button-soft" onClick={() => showToast("Pilihan filter tersedia di bawah pencarian")}><Icon name="filter" size={17} /> Filter</button></div><div className="table-toolbar"><label className="table-search"><Icon name="search" size={17} /><input placeholder="Cari nama atau email..." value={query} onChange={(event) => setQuery(event.target.value)} /></label><div className="filter-controls"><label className="select-wrap"><span>Status:</span><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>Semua status</option><option>Aktif</option><option>Menunggu verifikasi</option><option>Tidak aktif</option></select><Icon name="chevron" size={14} /></label></div></div>
              <div className="member-card-grid">{filtered.map((member, index) => <article className="member-card" key={member.id}>
                <div className="member-card-top"><div className={`avatar member-card-avatar avatar-tone-${index % 4}`}>{initials(member.name)}</div><Status status={member.status} /></div>
                <h3>{member.name}</h3>
                <div className="member-card-contact"><span>{member.email || "Email belum diisi"}</span><span>{member.phone || "Nomor telepon belum diisi"}</span></div>
                <div className="member-card-date">Bergabung {member.joined}</div>
                <div className="member-card-actions"><button className="button button-outline" onClick={() => openDetail(member)}>Lihat detail</button><button className="button button-soft" onClick={() => openEdit(member)}><Icon name="edit" size={15}/> Ubah</button></div>
              </article>)}{filtered.length === 0 && <div className="empty-state member-grid-empty"><div className="empty-icon"><Icon name="search" size={22} /></div><strong>Anggota tidak ditemukan</strong><span>Coba ubah kata kunci atau filter yang dipilih.</span><button onClick={() => { setQuery(""); setStatusFilter("Semua status"); }}>Hapus filter</button></div>}</div>
              <div className="table-footer"><span>Menampilkan <strong>{filtered.length ? 1 : 0}–{filtered.length}</strong> dari <strong>{filtered.length}</strong> anggota</span><div className="pagination"><button disabled aria-label="Halaman sebelumnya">‹</button><button className="page-active">1</button><button disabled aria-label="Halaman selanjutnya">›</button></div></div>
            </section>
            <footer className="page-footer"><span>© 2026 Teras Belajar · Panel Admin</span><span><i className="online-dot"/>Data anggota dari PostgreSQL</span></footer>
          </> : <><ModuleScreen key={page} page={page} onAction={showToast} /><footer className="page-footer"><span>© 2026 Teras Belajar · Panel Admin</span><span><i className="online-dot"/>Data contoh untuk pratinjau UI</span></footer></>}
        </div>
      </section>

      {modal && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null); }}><section className={`modal-card ${modal === "detail" ? "detail-modal" : ""}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-head"><div><div className="eyebrow"><span className="eyebrow-line" /> DATA ANGGOTA</div><h2 id="modal-title">{modal === "add" ? "Tambah anggota" : modal === "edit" ? "Ubah data anggota" : "Detail anggota"}</h2><p>{modal === "detail" ? "Informasi profil dan keanggotaan" : "Lengkapi informasi anggota berikut."}</p></div><button className="icon-button modal-close" onClick={() => setModal(null)} aria-label="Tutup"><Icon name="close" size={19} /></button></div>
        {modal === "detail" && selected ? <><div className="detail-profile"><div className="avatar detail-avatar avatar-tone-2">{initials(selected.name)}</div><div><h3>{selected.name}</h3></div><Status status={selected.status} /></div><div className="detail-fields"><div><span>Email</span><strong><Icon name="mail" size={15}/>{selected.email || "—"}</strong></div><div><span>Nomor telepon</span><strong><Icon name="phone" size={15}/>{selected.phone || "—"}</strong></div><div><span>Tanggal bergabung</span><strong>{selected.joined}</strong></div></div><div className="modal-footer"><button className="button button-outline" onClick={() => setModal(null)}>Tutup</button><button className="button button-primary" onClick={() => openEdit(selected)}><Icon name="edit" size={16}/> Ubah data</button></div></> : <form onSubmit={saveMember}><div className="form-grid"><label className="form-field field-full"><span>Nama lengkap <b>*</b></span><input autoFocus required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Masukkan nama anggota" /></label><label className="form-field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="nama@email.com" /></label><label className="form-field"><span>Nomor telepon</span><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="08xx xxxx xxxx" /></label><label className="form-field field-full"><span>Status anggota</span><select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as MemberStatus })}><option>Aktif</option><option>Menunggu verifikasi</option><option>Tidak aktif</option></select></label></div><div className="form-note"><Icon name="clock" size={16}/><span>Data anggota akan disimpan di database PostgreSQL.</span></div><div className="modal-footer"><button type="button" className="button button-outline" onClick={() => setModal(null)}>Batal</button><button type="submit" className="button button-primary">{modal === "add" ? "Simpan anggota" : "Simpan perubahan"}</button></div></form>}
      </section></div>}
      {toast && <div className="toast"><span className="toast-check"><Icon name="check" size={15}/></span>{toast}</div>}
    </main>
  );
}
