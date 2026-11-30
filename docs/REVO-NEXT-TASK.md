# REVO - Task Berikutnya: Audit Kesiapan Industri 3.0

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
