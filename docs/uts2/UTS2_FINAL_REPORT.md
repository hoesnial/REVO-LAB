# Laporan akhir UTS 2 — REVO

**Status: IMPLEMENTASI TEKNIS LOKAL SELESAI; PENYERAHAN EKSTERNAL PARTIAL/PENDING.** Empat elemen keamanan diterapkan dan diuji. Demo teknis lokal dapat dilakukan; bukan persetujuan penggunaan data siswa nyata/produksi. Peer exercise, persetujuan dosen, rekaman video dan eksekusi CI remote belum terjadi.

## Perubahan yang diterapkan

Branch `feature/uts2-security` dari baseline8645fbb. Game empat era tetap memakai arsitektur, model, materi, mekanika, gating, scoring dan browser save existing. Tidak membangun ulang aplikasi. Perubahan game tunggal: atribut markup untuk memperbaiki pagination menu320px yang sudah memiliki CSS tetapi kehilangan atribut baseline.

Portal kelas `/revo-lab/classroom` menambahkan fungsi nyata: siswa mengirim laporan belajar miliknya, guru meninjau sesuai kelas/industri assignment, admin mengubah akses akun lain dengan pencabutan sesi, auditor memonitor audit berintegritas. Tidak menganggap skor/progres localStorage sebagai nilai terverifikasi server. Semua actor dan role baseline/tambahan dipisahkan dalam baseline audit dan matriks.

Server menerapkan deny-default RBAC+ABAC, ownership, cohort/industry isolation, OIDC Authorization Code+S256 PKCE dengan trusted library, strict signed claim mapping, opaque secure session, CSRF+Origin, encrypted sensitive columns, TLS lab, password scrypt hanya pada IdP dummy, HMAC audit, validation/query/error/header/rate controls. Next16.5.0/lockfile dari upgrade security dipertahankan.

## Hasil dan status requirement

| Kelompok | Status |
|---|---|
| Audit, STRIDE/DFD, risk dan traceability | SELESAI berdasarkan implementasi aktual |
| RBAC/ABAC/server isolation | SELESAI, unit/integration/browser |
| OAuth/OIDC/session lifecycle | SELESAI untuk lab; issuer institusi dan global SSO lifecycle produksi PENDING |
| TLS/enkripsi/audit+monitor | SELESAI lab; remote WORM/retention/secret manager produksi PENDING |
| Secure coding/dependency | SELESAI kontrol terukur; residual CSP/DoS/key operations tercatat |
| QA lokal | Typecheck/lint/build lulus; Vitest352/352;21 kasus browser unik mempunyai hasil lulus terakhir; SAST0/SCA0/secrets0; passive13/13 |
| CI/CD | Workflow ada; remote run PENDING karena tidak push |
| Red/Blue lab | ROE, akun dummy, synthetic data, monitor, template VA/pentest/incident dan retest siap; kerja sama nyata PENDING |
| Video/presentasi | Script dan screenshot aktual siap; perekaman/consent PENDING |

Hasil awal yang gagal tidak dihapus: pagination diperbaiki dan retest lulus; timeout steam pada run gabungan lulus saat diulang tanpa perubahan kode/assertion, akar penyebab intermiten belum pasti. Seluruh suite Playwright proyek tidak diklaim dijalankan. Rincian di SECURITY_TEST_REPORT.

## Dokumentasi dan kode

14 dokumen pada folder ini memenuhi daftar deliverable, ditambah bukti JSON/log/PNG. Entrypoint kode: `src/lib/security/*`, `src/app/api/security/[...path]/route.ts`, `src/app/revo-lab/classroom/*`, `scripts/security/*`, workflow, security tests. README menjelaskan setup game biasa dan lab. IMPLEMENTATION_LOG mencatat urutan commit/perbaikan; `git log -1 --oneline` memberi commit delivery terakhir tanpa hash yang merujuk dirinya sendiri.

## Menjalankan kembali

```bash
npm ci
npm run security:setup
npm run security:lab
```

Game: `https://localhost:3001/revo-lab`; portal: `https://localhost:3001/revo-lab/classroom`; IdP: HTTPS3443. Gunakan Node24/OpenSSL dan CA lab sesuai panduan OIDC. Username/password acak dibaca operator dari ignored credentials.json. Untuk game HTTP biasa, hentikan lab lalu `npm run dev -- --port 3001`. Save HTTP lama tidak dihapus; browser memang memisahkannya dari origin HTTPS lab.

## Risiko tersisa dan gate presentasi

- Audit HMAC tidak mendeteksi truncation tail tanpa checkpoint eksternal; bukan WORM. Pertumbuhan/retention dan proxy capacity perlu ditangani sebelum internet.
- Key/env privat lokal belum secret manager atau rotasi otomatis; metadata pseudonim database tidak semuanya terenkripsi.
- IdP memory adapter dan CA30hari hanya untuk lab. Produksi membutuhkan IdP institusi, backup/recovery, revocation/provisioning, trusted TLS dan policy privacy sekolah.
- CSP baseline belum nonce script-src. Penilaian keamanan dan tes bukan jaminan seluruh bug tidak ada.
- Investigasi stabilitas test steam berlanjut jika timeout berulang; tidak mengubah mekanika untuk menutupi kegagalan.
- Dosen perlu menyetujui scope, materi, data governance, kelompok mitra, ROE dan rekaman. Tidak ada validasi siswa/guru atau hasil kelompok lain yang direkayasa.

**Keputusan:** GO untuk demo UTS lokal dengan data sintetis dan penjelasan batas; PENDING untuk penyerahan yang membutuhkan bukti kolaborasi/video/CI remote; NO-GO untuk deployment/data siswa nyata tanpa gate tambahan. Tidak merge, push atau deploy pada tugas ini.
