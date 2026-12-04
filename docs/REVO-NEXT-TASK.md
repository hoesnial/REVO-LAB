# REVO-009C — Task Aktif dan Langkah Berikutnya

## Status final 30 November 2026

Finalisasi Industri 3.0 selesai pada branch `fix/revo-industry-3-finalization`: perbaikan pager menu 3.0, label retry briefing, dan regresi penuh (unit 194 PASS, browser 181 PASS, typecheck/lint/build PASS, audit 0). PR #2 menuju `feat/revo-industry-3` diperbarui dengan ringkasan finalisasi. Lihat [laporan finalisasi](REVO-009C-FINALIZATION-REPORT.md), [checkpoint](REVO-CHECKPOINT.md), [hasil tes](REVO-TEST-RESULTS.md), dan [handoff Industri 4.0](REVO-CODEX-HANDOFF-FINAL.txt).

Task berikutnya (anggota tim lain): **Industri 4.0**. Rekomendasi baseline: gunakan HEAD `feat/revo-industry-3` (setelah PR #2 di-merge oleh tim) atau branch finalisasi; tinjau tujuan, sumber primer, perbedaan konektivitas/data dari kendali lokal 3.0, kontrak save/privasi, dan test matrix. Belum ada konsep atau implementasi 4.0 yang disetujui. Validasi guru dan pengujian perangkat sasaran tetap pekerjaan tersendiri.

---

## Task aktif historis (30 November 2026, sebelum finalisasi)

Task Full Development Industri 3.0 sudah diotorisasi pengguna, memperbarui usulan audit-only di bawah. Implementasi tersedia pada commit lokal 8504825, branch feat/revo-industry-3; regresi baseline, kurasi bukti dan dokumentasi akhir sedang diselesaikan. Lihat [checkpoint](REVO-CHECKPOINT.md) dan [hasil pengujian aktual](REVO-TEST-RESULTS.md) sebelum melanjutkan. Jangan mengulang implementasi yang sudah tersedia atau memulai runner paralel.

Industri 4.0 tidak dikerjakan dalam task ini. Setelah 3.0 dinyatakan selesai untuk prototipe internal, rekomendasi tahap berikutnya adalah audit/specifikasi 4.0 pada mandat baru: tinjau tujuan, sumber primer, perbedaan konektivitas/data dari kendali lokal 3.0, kontrak save/privasi dan test matrix. Belum ada konsep atau implementasi 4.0 yang disetujui dari rekomendasi ini. Validasi guru dan pengujian perangkat sasaran tetap pekerjaan tersendiri.

---

# Snapshot historis — Usulan Audit Kesiapan Industri 3.0

30 November 2026, Asia/Jakarta. **Usulan task pertama akun kedua; belum dieksekusi.** Source 1.0/2.0 tersedia di commit kode c572273ba7e1559805b0bff863b1623ba9c5aef8 pada branch feat/revo-industry-2-complete. Branch sudah dipublikasikan dan [PR #1](https://github.com/hoesnial/REVO-LAB/pull/1) terbuka untuk review; belum merge/deploy. Gunakan HEAD terbaru branch untuk mengambil pemutakhiran dokumentasi. [Status checkpoint](REVO-GIT-CHECKPOINT.md), [prompt lengkap](REVO-CODEX-HANDOFF-FINAL.txt).

## Dasar aktual dan batas mandat

Registri src/lib/revo/eras.ts mendefinisikan industry-3 dengan judul THE AGE OF AUTOMATION, tema Komputer · Otomatisasi dan briefingHref=null. [Pratinjau 010A](REVO-010A-PREVIEWS.md) menegaskan kartu konsep terkunci. Belum ditemukan roadmap terperinci 3.0 yang disetujui dalam dokumen yang ditinjau. Roadmap 009A adalah kesiapan Industri 2.0, bukan persetujuan implementasi 3.0.

## Deliverable audit dan spesifikasi yang diusulkan

1. Inventaris source/routes/providers/models/assets dan pola reusable; bandingkan scope yang benar-benar tersedia pada dua era.
2. Tujuan pembelajaran 3.0, peta materi dan referensi primer; beri label DRAFT — PENDING TEACHER VALIDATION. Jangan menganggap empat status model 2.0 mengukur konsep komputer/otomasi.
3. Usulan model/interaksi yang membedakan kendali otomatis dan operasi manual. Pilihan sensor/logika/kontrol belum diputuskan; jangan mengarang PLC/mesin/perangkat target yang sudah disetujui.
4. Kontrak progress terpisah, migrasi jika diperlukan, prerequisites, observasi eksplisit, reset/invalidation, reflection/completion dan navigasi. Pertahankan V2 steam dan V4 electric.
5. UI/fallback pada desktop, 390 px, 320 px; keyboard/fokus/kontras/reduced motion; threat model/localStorage/privacy.
6. Requirement-AC-test matrix, negative/storage/cross-era/lifecycle cases, daftar keputusan dan form validasi guru kosong. Kasus yang belum dijalankan tetap NOT RUN.
7. Backlog bertahap, acceptance criteria, estimasi dependensi dan persetujuan yang diperlukan. Berhenti sebelum implementasi/rute playable sampai keputusan pengguna/guru yang relevan tersedia.

## Baseline dan technical debt yang dipertahankan

Unit 155 PASS dan typecheck/lint/build/audit 0 diuji ulang pada checkpoint Git. Browser158PASS adalah historis pada source/config/dependency identik, bukan run baru. Tiga failure dan dua rerun manual tetap tercatat; dua transien belum terbukti akar masalahnya. Model listrik FPS rendah, residual race lintas tab, perangkat sekolah, Firefox/Safari, screen reader dan profiling panjang tetap terbuka. LocalStorage bukan nilai resmi; validasi guru/penelitian belum dilakukan.

Jangan memulai era 3/4 dalam sesi checkpoint ini, membuka semua kartu, mengubah materi 1.0, melemahkan assertion, mengarang data penelitian, mengulang overlay/recovery, atau mengerjakan permintaan visual yang dibatalkan.
