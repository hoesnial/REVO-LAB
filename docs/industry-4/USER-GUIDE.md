# REVO-009D — Panduan Demo Independen

Workspace `D:\.codex\REVO-LAB-industry-4`, branch `feat/revo-industry-4`, baseline9736561. Menu produksi4.0 tetap terkunci. Entry demo tidak menyatakan integrasi akhir sudah selesai.

Node22.12+ dan npm. Instal dengan `npm ci`, jalankan `npm run build`, lalu `npm run typecheck`, `npm run lint` dan `npm test`. Windows PowerShell dapat memakai `npm.cmd`.

Untuk production lokal, dari workspace4.0 jalankan `npm.cmd run start -- --port 3014`, lalu buka [Briefing4.0](http://127.0.0.1:3014/revo-lab/industry-4-demo/briefing). Development memakai `npm.cmd run dev -- --port 3014`. Jangan menjalankan build/dev bersamaan pada folder `.next` milik server production yang sama; jangan menghentikan server anggota lain.

## Alur demonstrasi

1. Baca Briefing, tujuan, perbedaan otomasi lokal dan monitoring terhubung, serta label data simulasi. Mulai Eksplorasi.
2. Buka sepuluh komponen lewat model/daftar. Telusuri perangkat fisik→sensor→controller→gateway→dashboard. Gunakan orbit, putar, zoom dan reset kamera. Tanpa WebGL, gunakan diagram dan daftar.
3. Setelah10/10, Lanjut ke Perakitan. Pilih komponen dan port tujuan, Pasang sambungan. Pasangan salah menampilkan alasan tanpa menambah bukti. Selesaikan8 hubungan dan3 cek konsep.
4. Mulai Eksperimen. Pilih kondisi, Jalankan simulasi dan bandingkan state fisik dengan snapshot digital, usia data, counter paket dan peringatan. Setelah Percobaan selesai, Catat observasi.
5. Uji Normal, Jaringan terputus, Data sensor tidak valid, Gangguan mesin, Pemeliharaan berbasis kondisi dan Pemulihan sistem. Recovery memerlukan outage/stale teramati dahulu; tekan Pulihkan jaringan ketika tersedia, lalu tunggu paket valid baru. Klik pemulihan saja belum memperbarui snapshot atau menyelesaikan observasi.
6. Jeda menghentikan waktu terlihat. Hidden tab tidak menimbun langkah. Mengubah kondisi memulai trial baru, sementara catatan terminal yang sudah sah tetap tersimpan.
7. Setelah6/6 observasi, Lanjut ke Refleksi. Pilih, Periksa jawaban, baca feedback, lalu lanjut. Setelah6 jawaban diperiksa, Kirim refleksi dan lihat hasil.
8. Completed menampilkan bukti dan skor aktual. Completion aktivitas tidak sama dengan penguasaan materi. Tinjau atau ulangi refleksi bila perlu.

## Data fisik dan digital

Dashboard menunjukkan data simulasi, bukan pengukuran industri. Putus jaringan dapat membekukan snapshot digital sementara produksi lokal tetap berjalan. Paket invalid tidak boleh menggantikan snapshot valid terakhir. Pemeliharaan berdasarkan ambang model yang ditampilkan, bukan AI. Setelah koneksi pulih, tunggu penerimaan paket valid sebelum menganggap informasi mutakhir.

Progres hanya pada browser/perangkat ini. Reload memulihkan bukti sah serta draft refleksi; trial yang masih berjalan tidak dijadikan observasi. Kegagalan penyimpanan memperingatkan bahwa sesi dapat hilang setelah reload. Simpanan rusak/versi depan tidak ditimpa otomatis. Repair memerlukan persetujuan. Konflik tab memerlukan reload.

Reset perakitan mencabut bukti turunannya. Reset eksperimen mencabut observasi dan refleksi; Explore/Assembly tetap. Reset seluruh4.0 tidak menghapus save era lain. LocalStorage dapat dipalsukan, sehingga skor bukan nilai akademik resmi.

Keyboard: Tab, Enter/Space, panah untuk radio dan Escape untuk dialog/informasi. Panel dan daftar dapat bergulir internal pada layar sempit. Viewport emulasi tidak membuktikan keberhasilan pada perangkat sekolah atau screen reader nyata.

## Menjalankan tes4.0

Setelah build dan server3014 aktif: `$env:REVO_BASE_URL='http://127.0.0.1:3014'`, lalu `npm.cmd exec -- playwright test --config playwright.industry-4.config.ts`. Gunakan `REVO_SMART_RUN_ID` berbeda untuk tiap putaran agar bukti gagal tidak tertimpa. Video membutuhkan binary FFmpeg Playwright jika perekaman diaktifkan. Hasil aktual dilaporkan terpisah; jangan menganggap instruksi ini sebagai tes yang sudah PASS.

Materi DRAFT — PENDING TEACHER VALIDATION. Integrasi menu/registry/routes/shared progress masih **PENDING INTEGRATION**. Pengujian regresi menyeluruh era1.0–4.0 perlu dilakukan pada branch integrasi yang diotorisasi setelah finalisasi3.0 tersedia.
