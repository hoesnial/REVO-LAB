# REVO-010 · Matriks pengujian integrasi

**DRAFT — PENDING TEACHER VALIDATION.**

| Area | Pemeriksaan | Spesifikasi Playwright |
| --- | --- | --- |
| Menu utama | Empat kartu dan aset, pager, fokus keyboard, dialog, ukuran viewport, status empat simpanan dan reset terisolasi | revo-menu, revo-journey, revo-cross-era, revo-all-industries |
| Industri 1.0 | Selesaikan alur dari progres kosong, rakit dan cek konsep, lihat gerak dan transmisi, lakukan eksperimen uap aman, kirim refleksi dan lihat hasil | revo, revo-assembly, revo-filling, revo-learning, revo-progress, revo-polish, revo-ui |
| Industri 2.0 | Selesaikan alur dari progres kosong, amati empat kondisi konveyor, verifikasi hasil dan retry, migrasi data lama, blokir bukti palsu, uji keyboard tanpa WebGL | revo-industry-2, revo-electric-experiment, revo-electric-reflection |
| Industri 3.0 | Perjalanan dari progres kosong, diorama dan sinyal PLC, lima eksperimen, penyortiran, refleksi, penyimpanan, fallback, jeda dan cleanup | revo-automation |
| Industri 4.0 | Enam kondisi, gerak pabrik dan usia data, penolakan paket, pemulihan koneksi, refleksi, hasil, route kanonis dan bookmark lama | revo-smart |
| Aksesibilitas dan responsivitas | Periksa keterbacaan, fokus, semantik tombol, keyboard, sentuh dalam emulasi, reduced motion, kontras yang diuji, panel dan tombol yang dapat dijangkau | revo-briefing, revo-design, revo-exploration, revo-ui, revo-electric-reflection, revo-automation, revo-smart |
| Bukti visual tambahan | Tangkapan layar dari fixture yang mengisi simpanan khusus tes dan memeriksa layout halaman aktual | revo-010d-screenshots dengan konfigurasi terpisah |

Dari terminal kedua setelah server lokal berjalan di port 3010, jalankan rangkaian dengan konfigurasi repository.

~~~powershell
$env:REVO_BASE_URL = 'http://127.0.0.1:3010'
npm.cmd run typecheck
npm.cmd run lint
npm.cmd test
npm.cmd run test:e2e
npx.cmd playwright test --config playwright.010d.config.ts
~~~

Walkthrough menggunakan browser otomatis dari simpanan kosong. Skor dan angka observasi dalam bukti visual dihasilkan oleh interaksi pengujian. Bukti yang memakai simpanan tes berlabel fixture. Pengujian dilakukan pada Windows dengan viewport yang ditentukan dalam spesifikasi. Hasilnya mendukung verifikasi perangkat lunak. Peninjauan materi oleh guru dan evaluasi pembelajaran siswa memerlukan data terpisah.

## Putaran awal

Build 4jvggN3dIhMcPhjuXCAHK menjalankan seluruh 215 kasus utama dengan 208 lulus, 7 gagal dan 0 dilewati. Jejak dan log putaran awal tetap tersimpan di D:\.codex\outputs\revo-010\browser\full-r01. Putaran berikutnya dicatat dalam laporan A–U dan JSON masing-masing putaran. Bukti ini mempertahankan riwayat kegagalan, termasuk selisih tangkapan kanvas yang sempat terulang pada 2.0.

## Kandidat terverifikasi

Build gN-elIcYQ9jvuUhYVplFm memperkecil ruang ilustrasi kartu di desktop pendek. Perbandingan Git memperlihatkan perubahan runtime satu deklarasi CSS menu. Putaran terfokus pada build ini memeriksa ulang 15 kasus, termasuk tujuh kegagalan awal, dengan 15 lulus dan 0 dilewati. Rekonsiliasi memberi setiap kasus utama satu hasil. Totalnya 215 lulus dan 0 yang belum lulus. Kedua putaran disimpan untuk menelusuri hasil.

Keempat walkthrough dari progres kosong lulus pada kandidat. Unit test pada kandidat mencatat 304 lulus. Typecheck, lint dan build produksi lulus. Audit npm akhir untuk produksi dan paket lengkap melaporkan 0 temuan. Konfigurasi visual 010D mencatat 25 lulus dan 0 dilewati pada putaran terpisah.
