"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, remember }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Login gagal. Coba lagi.");
      router.replace("/");
      router.refresh();
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Login gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="signin-page">
    <div className="signin-blob signin-blob-a"/><div className="signin-blob signin-blob-b"/><div className="signin-blob signin-blob-c"/>
    <section className="signin-card" aria-labelledby="signin-title">
      <div className="signin-avatar" aria-hidden="true"><svg viewBox="0 0 48 48"><circle cx="24" cy="17" r="8"/><path d="M9 40c1.5-8 6.7-12 15-12s13.5 4 15 12"/></svg></div>
      <div className="signin-brand"><span className="signin-brand-mark">TB</span><span>Teras Belajar</span></div>
      <div className="signin-heading"><span>RUANG ADMIN</span><h1 id="signin-title">Masuk</h1><p>Masuk untuk melanjutkan ke panel admin.</p></div>
      <form className="signin-form" onSubmit={submit}>
        <label className="signin-input-row"><span className="signin-field-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c.7-4 3-6 7-6s6.3 2 7 6"/></svg></span><input autoComplete="username" autoFocus required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Username" aria-label="Username"/></label>
        <label className="signin-input-row"><span className="signin-field-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg></span><input autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} placeholder="Kata sandi" aria-label="Kata sandi"/><button className="signin-eye" type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"}>{showPassword ? "Sembunyi" : "Lihat"}</button></label>
        {notice && <div className="signin-notice" role="alert">{notice}</div>}
        <div className="signin-options"><label><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)}/> Ingat saya</label><span>Jika lupa kata sandi, hubungi Admin.</span></div>
        <button className="signin-submit" type="submit" disabled={busy}>{busy ? "Memeriksa..." : "Masuk"}</button>
      </form>
      <p className="signin-secure"><span aria-hidden="true">♢</span> Sesi login disimpan dengan aman di browser.</p>
      <p className="signin-secure">Belum menjadi anggota? <Link href="/daftar">Daftar mandiri</Link></p>
    </section>
    <footer className="signin-footer">TERAS BELAJAR <i/> PANEL ADMIN</footer>
  </main>;
}
