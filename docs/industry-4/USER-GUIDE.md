# REVO — Panduan Industri 4.0

**DRAFT — PENDING TEACHER VALIDATION.**

## Menjalankan dari PowerShell

Gunakan Node.js 22.12+ dan npm. Dari checkout baru, instal paket dan buat build lokal.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd run start -- --port 3014
```

Buka menu REVO lalu pilih **Jelajahi Industri 4.0**, atau buka [Briefing Industri 4.0](http://127.0.0.1:3014/revo-lab/industry-4/briefing). Tautan lama `/revo-lab/industry-4-demo` tetap mengarah ke modul ini.

## Alur demonstrasi

1. Baca Briefing dan gunakan **Aktifkan pratinjau 3D** jika ingin melihat diorama sebelum mulai. Pilih **Mulai Eksplorasi**.
2. Buka sepuluh komponen melalui diorama atau daftar. Baca fungsi dan hubungannya. Gunakan tombol putar, zoom dan reset kamera. Jika WebGL gagal, gunakan diagram dan daftar.
3. Pilih **Lanjut ke Perakitan**. Cocokkan komponen dengan port yang diminta pada setiap langkah, lalu pilih **Pasang sambungan**. Petunjuk tersedia. Selesaikan delapan sambungan dan tiga cek konsep.
4. Pilih **Mulai Eksperimen** dan **Jalankan simulasi**. Benda bertanda menuju wadah sortir, benda tanpa tanda menuju wadah lurus. Dashboard menerima sampel tiap detik waktu simulasi. Bandingkan produksi aktual, produksi tercatat, usia data, dan validitas paket. Pada akhir percobaan, pilih **Catat observasi**.
5. Pada **Pemeliharaan berbasis kondisi**, baca dua peringatan. Pilih **Jadwalkan pemeriksaan motor** untuk mengamati lini yang tetap bekerja, atau **Hentikan lini untuk pemeriksaan** untuk mengamati berhentinya produksi tanpa kerusakan motor. Lanjutkan simulasi untuk melihat paket setelah keputusan. Pada **Pemulihan sistem**, amati dahulu status data lama, lalu pilih **Pulihkan jaringan**. Tunggu paket sah berikutnya.
6. Gunakan **Jeda simulasi** dan **Lanjutkan simulasi** untuk mengatur pengamatan. Tab yang tersembunyi menjeda simulasi. Mengubah kondisi memulai percobaan baru dan catatan yang sudah sah tetap tersedia.
7. Setelah 6/6 dicatat, pilih **Lanjut ke Refleksi**. Pilih jawaban, periksa, baca feedback dan lanjutkan. Setelah enam soal diperiksa, pilih **Kirim refleksi dan lihat hasil**.
8. Layar hasil menunjukkan bukti aktivitas dan skor jawaban yang dikirim. Gunakan **Tinjau Refleksi** untuk membaca kembali atau **Ulangi Refleksi** untuk mencoba lagi.

## Mengelola progres dan akses

Progres tersimpan dalam browser ini. Reload memulihkan bukti sah serta draft refleksi. Percobaan yang belum mencapai hasil terminal harus dijalankan lagi. Jika penyimpanan tidak tersedia, peringatan menjelaskan risiko progres sesi hilang setelah reload. Simpanan rusak atau versi mendatang dipertahankan sampai ada keputusan. Konflik tab memerlukan reload.

Reset perakitan mencabut bukti tahap turunannya. Reset eksperimen mencabut observasi dan refleksi. Reset seluruh demo membatasi perubahan pada kunci 4.0. Skor digunakan untuk latihan formatif.

Tekan Tab untuk berpindah, Enter/Space untuk menekan kontrol, panah untuk radio, dan Escape untuk menutup dialog atau detail komponen. Gunakan **Langsung ke kendali** untuk melewati navigasi. Pada layar sempit, ruang diorama, panel kendali atau daftar dapat digulir internal.

## Menjalankan quality gate lokal

Setelah build dan server 3014 aktif, jalankan pada konsol PowerShell lain.

```powershell
Set-Location -LiteralPath 'D:\.codex\REVO-LAB-industry-4'
$env:REVO_BASE_URL = 'http://127.0.0.1:3014'
$env:REVO_SMART_RUN_ID = 'local-verification'
npm.cmd exec -- playwright test --config playwright.industry-4.config.ts
npm.cmd test
npm.cmd run typecheck
npm.cmd run lint
npm.cmd audit --omit=dev
git diff --check
```

Hasil Playwright tersimpan di `test-results/industry-4/` dengan direktori per invokasi. Untuk video opsional pada alur penuh, instal FFmpeg Playwright dan set `REVO_SMART_RECORD_VIDEO=1` sebelum menjalankan suite.

[Laporan pengujian](TEST-REPORT.md) · [Arsitektur dan batas model](IMPLEMENTATION.md) · [Lembar review guru](TEACHER-REVIEW.md)
