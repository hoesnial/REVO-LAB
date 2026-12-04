"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Principal } from "@/lib/security/policy";
import type { AuditEvent, Note } from "@/lib/security/store";

type Identity = { actor: Principal; csrf: string; expires: number };
type Audit = { verified: boolean; count: number; head: string; events: (AuditEvent & { seq: number })[] };
export default function Classroom() {
  const [identity, setIdentity] = useState<Identity>();
  const [notes, setNotes] = useState<Note[]>([]);
  const [audit, setAudit] = useState<Audit>();
  const [message, setMessage] = useState("Memeriksa sesi…");
  const [busy, setBusy] = useState(false);
  const call = useCallback(async (path: string, method = "GET", body?: unknown) => {
    const response = await fetch(`/api/security/${path}`, { method, cache: "no-store",
      headers: method === "GET" ? {} : { "Content-Type": "application/json", "X-CSRF-Token": identity?.csrf || "" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const value = await response.json();
    if (!response.ok) throw new Error(`${value.error} · Referensi ${value.correlationId}`);
    return value;
  }, [identity?.csrf]);
  useEffect(() => {
    let current = true;
    call("session").then(value => { if (current) { setIdentity(value); setMessage(""); } })
      .catch(error => { if (current) setMessage(String(error.message)); });
    return () => { current = false; };
  }, [call]);
  const refresh = useCallback(async () => {
    if (!identity) return;
    if (["student", "teacher"].includes(identity.actor.role)) setNotes((await call("notes")).notes);
    if (identity.actor.role === "auditor") setAudit(await call("audit"));
  }, [identity, call]);
  useEffect(() => { refresh().catch(error => setMessage(error.message)); }, [refresh]);
  async function mutate(action: () => Promise<unknown>, success: string) {
    setBusy(true);
    try { await action(); setMessage(success); await refresh(); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Permintaan gagal"); }
    finally { setBusy(false); }
  }
  return <main className="revo-classroom">
    <header><Link href="/revo-lab">REVO · Menu Utama</Link><span>LAB KEAMANAN AKADEMIK</span></header>
    <div className="classroom-content">
      <h1>Portal Kelas</h1>
      <p>Catatan belajar dan tinjauan guru. Permainan serta progres empat era tetap tersedia di Menu Utama.</p>
      <p className="classroom-status" role="status" aria-live="polite">{message}</p>
      {!identity ? <section><h2>Masuk melalui identitas sekolah</h2><p>Lingkungan demonstrasi hanya memakai akun dan data sintetis. Konfigurasi HTTPS dan penyedia OIDC diperlukan.</p>{/* Authentication must perform a document navigation; never prefetch a login transaction. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="classroom-primary" href="/api/security/auth/login">Masuk dengan OIDC</a></section> : <>
        <section aria-label="Identitas sesi"><h2>{identity.actor.sub}</h2><p>Role: <strong>{identity.actor.role}</strong> · Kelas: {identity.actor.cohort} · Industri: {identity.actor.industries.join(", ")}</p>
          <p>Sesi berakhir {new Date(identity.expires).toLocaleTimeString("id-ID")}. Sesi tidak aktif berakhir setelah 30 menit.</p>
          <button disabled={busy} onClick={() => mutate(async () => { await call("auth/logout", "POST", {}); setIdentity(undefined); setNotes([]); setAudit(undefined); }, "Sesi aplikasi telah ditutup. Login berikutnya meminta autentikasi ulang.")}>Keluar</button>
        </section>
        {identity.actor.role === "student" && <section><h2>Kirim catatan belajar</h2><p>Ini laporan siswa, bukan nilai atau bukti penyelesaian permainan yang diverifikasi server.</p>
          <form onSubmit={event => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); mutate(async () => { await call("notes", "POST", { industry: Number(data.get("industry")), body: data.get("body") }); form.reset(); }, "Catatan tersimpan."); }}>
            <label>Industri<select name="industry">{identity.actor.industries.map(id => <option key={id} value={id}>Industri {id}.0</option>)}</select></label>
            <label>Pengamatan dan penjelasan<textarea name="body" minLength={10} maxLength={4000} required rows={4} /></label>
            <button className="classroom-primary" disabled={busy}>Simpan catatan</button>
          </form></section>}
        {["student", "teacher"].includes(identity.actor.role) && <section><h2>{identity.actor.role === "teacher" ? "Catatan kelas yang ditugaskan" : "Catatan saya"}</h2>
          {notes.length === 0 && <p>Belum ada catatan dalam cakupan akses Anda.</p>}
          {notes.map(note => <article key={note.id}><h3>Industri {note.industry}.0 · {note.owner}</h3><p className="classroom-note">{note.body}</p><p>Tinjauan: {note.review || "Belum ditinjau"}</p>
            {identity.actor.role === "teacher" && <form onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); mutate(() => call(`notes/${note.id}`, "PATCH", { review: data.get("review") }), "Tinjauan tersimpan."); }}><label>Tinjauan guru<textarea name="review" minLength={3} maxLength={2000} required defaultValue={note.review} /></label><button disabled={busy}>Simpan tinjauan</button></form>}
          </article>)}
        </section>}
        {identity.actor.role === "admin" && <section><h2>Pengaturan hak akses</h2><p>Perubahan berlaku saat login berikutnya dan mencabut seluruh sesi akun target. Admin tidak dapat mengubah akses dirinya sendiri.</p>
          <form onSubmit={event => { event.preventDefault(); const data = new FormData(event.currentTarget); mutate(() => call("access", "PATCH", { sub: data.get("sub"), role: data.get("role"), cohort: data.get("cohort"), industries: data.getAll("industries").map(Number), active: data.get("active") === "on" }), "Akses diperbarui; sesi target dicabut."); }}>
            <label>Subject ID akun<input name="sub" maxLength={200} required /></label>
            <label>Role<select name="role">{["student", "teacher", "auditor", "admin"].map(role => <option key={role}>{role}</option>)}</select></label>
            <label>Kelas<input name="cohort" pattern="[a-zA-Z0-9-]{1,64}" required /></label>
            <fieldset><legend>Industri yang diizinkan</legend>{[1,2,3,4].map(id => <label className="classroom-check" key={id}><input type="checkbox" name="industries" value={id} defaultChecked />{id}.0</label>)}</fieldset>
            <label className="classroom-check"><input type="checkbox" name="active" defaultChecked />Akun aktif</label>
            <button className="classroom-primary" disabled={busy}>Perbarui akses dan cabut sesi</button>
          </form></section>}
        {audit && <section><h2>Monitoring audit</h2><p>Integritas HMAC: {audit.verified ? "TERVERIFIKASI" : "GAGAL"} · {audit.count} kejadian; menampilkan maksimal 200 terakhir.</p><p className="classroom-note">Checkpoint kepala: {audit.head}</p><button disabled={busy} onClick={() => mutate(refresh, "Audit diperbarui.")}>Muat ulang audit</button>
          <div className="classroom-table" tabIndex={0} role="region" aria-label="Tabel audit"><table><thead><tr>{["Waktu", "Actor / Role", "Action", "Resource", "Outcome", "Correlation ID"].map(name => <th key={name}>{name}</th>)}</tr></thead><tbody>{audit.events.map(item => <tr key={item.seq}><td>{item.timestamp}</td><td>{item.actor} / {item.role}</td><td>{item.action}</td><td>{item.resource}</td><td>{item.outcome}</td><td>{item.correlationId}</td></tr>)}</tbody></table></div>
        </section>}
      </>}
    </div>
  </main>;
}
