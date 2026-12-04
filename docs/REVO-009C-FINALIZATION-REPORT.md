# REVO-009C — Laporan Finalisasi Industri 3.0

Tanggal eksekusi: 30 November 2026. Workspace: `C:\Users\Samuel Tambunan\Documents\MATA KULIAH\SEMESTER 7\INFORMATIKA TERAPAN\PROJECT IFTER`. Branch finalisasi: `fix/revo-industry-3-finalization`, dibuat dari checkpoint `97365616751ede50a593f8c3edf193339bdd5c3d` (`feat/revo-industry-3`). Node v24.15.0, npm 11.12.1, Next.js 16.4.6, Playwright 1.56.

## 1. Verifikasi baseline

- Remote `origin` = https://github.com/hoesnial/REVO-LAB.git; HEAD lokal = `9736561` sesuai checkpoint.
- Cabang remote `feat/revo-industry-2-complete`, `feat/revo-industry-3`, `main` di-fetch; tidak ada commit lebih baru dari checkpoint pada `feat/revo-industry-3`.
- Seluruh source Industri 1.0/2.0/3.0 tersedia; `npm ci` sudah pernah dijalankan pada lockfile dan `next@16.4.6` terverifikasi.
- Production build PASS; seluruh rute 3.0 terbentuk (`/revo-lab/industry-3/briefing`, ``, `/assembly`, `/experiment`, `/reflection`, `/completed`).

## 2. Root cause kegagalan batch menu

Regresi batch menu dijalankan ulang terhadap production build port 3001.

- Hasil pertama: 8 PASS, 1 FAIL → `era cards show static scene previews and only available eras can be opened` gagal pada `getByRole("article", { name: "Industri 3.0" }).getByRole("link", ...)` setelah menekan **Era berikutnya**.
- Root cause: aturan CSS pager pada `src/app/revo-lab/design-system.css` (di `@media (max-width: 700px)`) masih memakai `[data-page="1"] > [data-playable="true"] { display: none; }`. Aturan ini ditulis ketika Industri 3.0 belum playable (halaman 1 = kartu konsep). Setelah Industri 3.0 dibuka, kartu 3.0 (playable) ikut disembunyikan di halaman 1, sehingga kartu tidak ditemukan di pohon aksesibilitas.
- Laporan pengembang sebelumnya menyebut dua kegagalan batch menu. Pada eksekusi aktual batch ini hanya satu assertion yang gagal (kasus era cards); satu lainnya tidak terulang dan tidak disembunyikan. Tidak ada assertion yang dihapus/dilemahkan, tidak ada skip, dan tidak ada retry yang dipakai untuk menutup kegagalan.

## 3. Perbaikan

1. `design-system.css`: aturan pager halaman 1 diubah menjadi berbasis posisi:
   `.revo-menu-era-grid[data-page="0"] > [data-playable="false"], .revo-menu-era-grid[data-page="1"] > :nth-child(-n+2) { display: none; }`
   - Halaman 0: menampilkan era playable (1.0, 2.0, 3.0), menyembunyikan kartu konsep 4.0.
   - Halaman 1: menampilkan era 3.0 dan 4.0 (pager "Era 3–4"), menyembunyikan dua kartu pertama.
2. `AutomationBriefing.tsx`: label CTA briefing kini membedakan retry aktif — bila `reflection.active` dan `reflection.result` ada (percobaan ulang sedang berjalan), tombol menampilkan **"Lanjutkan Refleksi 3.0"** alih-alih "Lihat Hasil 3.0". Perilaku navigasi tidak berubah; label hilang saat retry dibatalkan/dikirim.
3. Kartu era menu (tindak lanjut umpan balik desain): Industri 3.0 kini memakai pratinjau diorama asli `public/revo/industry-3-preview.webp` yang di-render dari `AutomationDiorama` (melalui `scripts/revo-preview/`). Komposisi dibuat berbeda dari Industri 2.0: sel otomasi dengan **lengan robot industri sebagai objek dominan**, mesin CNC, kabinet PLC dengan layar menyala, gantry sensor dengan berkas cahaya, konveyor pendukung, derek overhead, rak penyimpanan, tangki coolant, dan tiang lampu — lantai beton bertekstur dengan garis keselamatan, palet gelap/tebal dengan aksen kuningan-merah-sian menyala (bukan krem pucat). Industri 4.0 tetap kartu konsep SVG. Tes `era cards` memverifikasi 3 gambar pratinjau tanpa mengurangi cakupan.

## 4. Hasil pengujian aktual (source/build/config sama)

| Gate | Hasil |
| --- | --- |
| Unit (vitest) | 194 PASS (12 file) |
| Typecheck (`tsc --noEmit`) | PASS |
| Lint (`eslint .`) | PASS |
| Production build (`next build`) | PASS |
| Browser menu (9) | 9 PASS |
| Browser Industri 3.0 (23) | 23 PASS |
| Regresi baseline (158) | 158 PASS |
| Total browser | 181 PASS, 0 fail/skip/flaky, 0 retry |
| `npm audit --omit=dev` | 0 kerentanan |

Catatan lingkungan: eksekusi awal suite 3.0 gagal koleksi karena binary FFmpeg Playwright belum terpasang (`npx playwright install ffmpeg`). Setelah binary dipasang, seluruh 23 kasus lulus; kegagalan koleksi bukan kegagalan aplikasi dan tidak disembunyikan.

Batch regresi baseline: R1 (41), R2 (35), R3 (36), R4 (37) — seluruhnya PASS. Memori pengujian dipertahankan: unit r01 193+1, browser r01–r04, transient 2.0 yang belum terbukti, dan kegagalan koleksi FFmpeg tetap tercatat di [REVO-TEST-RESULTS.md](REVO-TEST-RESULTS.md).

## 5. Bukti visual aktual

Screenshot asli hasil eksekusi Playwright (bukan mockup/AI) disimpan di `docs/revo-009c-media/2026-11-30/finalization/`:

- `main-menu-desktop.png`, `main-menu-mobile.png` (dari tes menu).
- `desktop-briefing.png`, `desktop-explore-after.png`, `desktop-assembly-after.png`.
- `desktop-experiment-normal.png`, `desktop-experiment-sensor-fault.png`, `desktop-experiment-controller-stop.png`, `desktop-experiment-actuator-fault.png`, `desktop-experiment-unmarked.png`.
- `desktop-reflection-feedback-1.png`, `desktop-reflection-feedback-5.png`, `desktop-completed.png`.
- Viewport fixture diberi label: `320-explore-fixture.png`, `390-experiment-fixture.png`, `320-reflection-fixture.png` (menggunakan fixture progres hanya untuk tujuan tampilan).

Video walkthrough singkat alur penuh tanpa fixture (Briefing → Explore 9 → Assembly 8+3 → Experiment 5 → Reflection 5 → Completed): `industry-3-walkthrough.webm` (4.627.463 byte, SHA-256 `7de0b625c79266647d8ed84c394b57bc255fd71048ead98de62a444eb6c932d5`). Video tersimpan lokal (diabaikan `.gitignore`, mengikuti konvensi artefak raw).

## 6. Batasan yang dipertahankan

- Materi tetap **DRAFT — PENDING TEACHER VALIDATION**; form review guru kosong di `REVO-009C-TEACHER-REVIEW.md`.
- NOT TESTED: perangkat sekolah fisik, Firefox/Safari, screen reader formal, profiling heap/GPU jangka panjang, clean-install CI, studi siswa. Viewport dan perilaku diemulasikan.
- Model edukatif (sensor ideal, PLC output-off, langkah 50 ms) bukan emulator perangkat nyata; localStorage bukan nilai akademik resmi.
- Industri 4.0 tetap terkunci; tidak ada perilaku 4.0 yang dibuka dalam sesi ini.

## 7. Ringkasan

- Unit 194 PASS, browser 181 PASS, typecheck/lint/build PASS, audit produksi 0.
- Satu penyebab kegagalan menu diperbaiki (pager CSS), label retry briefing diperbaiki, dan tidak ada assertion yang dilemahkan.
- Verdict untuk prototipe internal: **READY FOR INTERNAL PROTOTYPE** (bukan kesiapan kelas/penelitian; guru belum memvalidasi materi).
