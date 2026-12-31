"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

export default function RegisterPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Pendaftaran gagal.");
      setSuccess(true); setMessage("Pendaftaran terkirim. Akunmu menunggu verifikasi Admin.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Pendaftaran gagal."); }
    finally { setBusy(false); }
  }

  return <main className="signin-page"><section className="signin-card" aria-labelledby="register-title">
    <div className="signin-brand"><span className="signin-brand-mark">TB</span><span>Teras Belajar</span></div>
    <div className="signin-heading"><span>PENDAFTARAN ANGGOTA</span><h1 id="register-title">Buat akun</h1><p>Isi data berikut untuk mendaftar sebagai anggota.</p></div>
    {success ? <div className="signin-notice" role="status">{message}</div> : <form className="signin-form" onSubmit={submit}>
      <input required maxLength={160} placeholder="Nama lengkap" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}/>
      <input required type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}/>
      <input type="tel" placeholder="Nomor telepon (opsional)" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}/>
      <input type="password" required minLength={10} autoComplete="new-password" placeholder="Kata sandi (minimal 10 karakter)" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}/>
      {message && <div className="signin-notice" role="alert">{message}</div>}
      <button className="signin-submit" disabled={busy}>{busy ? "Mengirim..." : "Daftar sebagai anggota"}</button>
      <button className="signin-submit" type="button" disabled title="Login Google akan tersedia setelah integrasi OAuth disiapkan" style={{ marginTop: 10, background: "#fff", color: "#16584f", border: "1px solid #b9dcd3", boxShadow: "none" }}>Daftar dengan Google · Segera hadir</button>
    </form>}
    <p className="signin-secure"><Link href="/login">Sudah punya akun? Masuk</Link></p>
  </section></main>;
}
