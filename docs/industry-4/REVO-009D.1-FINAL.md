# REVO-009D.1 — Penyempurnaan Smart Factory Industri 4.0

**2 Desember 2026 · Asia/Jakarta**
**DRAFT — PENDING TEACHER VALIDATION.**

## A. Baseline

Worktree `D:\.codex\REVO-LAB-industry-4`, branch `feat/revo-industry-4`. HEAD awal `241f5d61e38e1bb3bd6bba65a39318b22a899108` dengan working tree bersih. Build awal `9dPq13uSySvxE1LGB71P1`. Paket dan hasil uji historis diperiksa bersama artefak sebelum perubahan.

## B. Pemulihan lingkungan

Port 3014 semula dipakai PID 8180, server Next lokal milik worktree ini. Build lama merespons HTTP 200 saat launcher Next dan paket lain di `node_modules` hilang dan npm menandai instalasi tidak lengkap. Setelah bukti awal direkam, proses yang memiliki port dihentikan. `npm ci --no-audit` memulihkan 435 paket dari lockfile. Versi Next 16.4.6, Playwright 1.63.0 dan cross-spawn 7.1.2 terpasang kembali.

## C. Temuan visual

Siluet awal memakan sekitar separuh area horizontal kanvas pada bukti laptop. Daftar Explore menggeser detail jauh ke bawah, perakitan bergantung pada dropdown, dan status dashboard berada di bawah panel eksperimen. Kartu serta scene Industri 1.0 dan 2.0 memberi referensi read-only untuk komposisi miniatur, tekstur lantai, struktur jendela, warna REVO dan profil WebGL perangkat lunak.

## D. Detail model

Diorama memakai lantai bertile, struktur jendela, terminal kabinet, sel pengendali, roller logam, indikator motor, housing sensor, port gateway dan bezel monitor yang diperbarui. Tiga puluh roller memakai satu instanced mesh. Render memakai tekstur lantai prosedural yang dipakai ulang dan bayangan hardware beresolusi 512 ketika renderer mendukungnya. Aset Briefing dan kartu mandiri berasal dari ekspor model proyek sendiri.

## E. Kamera dan komposisi

Fit ortografik menghitung rentang proyeksi berdasarkan outline pabrik pada orientasi kamera aktual. Pilihan perangkat menggeser target secara halus dalam batas framing. Preferensi reduced motion menerapkan framing langsung. Zoom, putar, orbit dan reset dibatasi dari fit yang sama. Bulatan penanda memiliki tombol HTML bernama dan posisi disesuaikan untuk mengurangi tabrakan.

## F. Briefing

Judul, bagian misi dan visual pabrik disusun ulang dengan dua kolom. Diagram ringkas menampilkan mesin, sensor, pengendali, gateway dan dashboard. Uji alur penuh memastikan tombol awal memulai eksplorasi dan tombol hasil tersedia setelah penyelesaian sah. Perilaku melanjutkan progres dan retry mengikuti state yang sudah ada.

## G. Explore

Daftar sepuluh perangkat dipadatkan menjadi dua kolom, dengan status belum dipelajari, dipilih, dan dipelajari. Detail pilihan langsung mendapat fokus. Panel mobile mengutamakan detail terpilih. Siswa tetap dapat memilih lewat daftar atau diorama, menutup detail dengan Escape dan melanjutkan ke komponen berikutnya.

## H. Assembly

Penanda dan mesh 3D dapat memilih sumber. Setelah sumber sesuai, target ditandai dan jalur ditampilkan sebagai pratinjau. Konfirmasi memakai domain yang sama seperti dropdown. Uji browser memeriksa bahwa pratinjau tidak menambah hitungan. Delapan sambungan dan tiga cek konsep tetap menjadi prasyarat eksperimen.

## I. Experiment dan Dashboard

Kontrol utama, status jaringan, dua kolom pembacaan dan tombol observasi dapat dilihat bersama pada laptop. Panel membedakan kondisi mesin fisik dan rekaman terakhir pada dashboard, termasuk status pengiriman, waktu sampel, umur data serta hitungan paket. Garis amber, hijau putus-putus dan biru bertitik membedakan daya, kendali dan data. Paket yang diterima ditampilkan berdasarkan tick model. Koneksi pulih dan penerimaan paket valid baru tampil sebagai dua status berurutan. Keenam skenario diverifikasi melalui alur penuh.

## J. Reflection dan Completed

Tombol desktop mengikuti lebar isi. Spasi pertanyaan dan kartu jawaban dipadatkan dengan teks tetap terbaca. Hasil menampilkan 10 komponen, 8 sambungan, 3 cek konsep, 6 kondisi, enam jawaban dan skor formatif terpisah. Hasil, kunci jawaban, percobaan ulang dan akses progres memakai kontrak sebelumnya.

## K. Responsivitas dan akses

Viewport diuji pada 1920×1080, 1600×900, 1366×768, 768×1024, 390×844 dan 320×568. Uji meliputi overflow dokumen, fokus, navigasi keyboard, Escape, kamera, tombol utama, fallback WebGL, throttle 4 FPS serta cleanup. Pengujian ponsel memakai emulasi. Semantik DOM diuji melalui role dan label. NVDA, VoiceOver, GPU fisik siswa, dan browser selain Chromium belum diuji.

## L. Perbandingan performa

| Metrik | Sebelum | Sesudah |
| --- | --- | --- |
| Callback rAF per detik | 7.1 | 13.3 |
| Median interval callback (ms) | 150 | 100 |
| P95 interval callback (ms) | 166.7 | 133.4 |
| Draw WebGL selama sampel | 2772 | 3321 |

Jumlah draw total meningkat bersamaan dengan jumlah callback. Roller menggunakan satu batch WebGL. Sampel ini tidak mengukur penggunaan GPU atau performa perangkat siswa.

Sampel pada Chrome 158.0.8127.38 dan SwiftShader pada 1366×768, skenario normal, sekitar tiga detik setelah paket valid pertama. `requestAnimationFrame` mengukur interval callback browser. Hitungan draw berasal dari panggilan WebGL yang diamati. Hasil ini adalah pengukuran lokal dengan satu sampel per versi. Estimasi lebar diambil dari pigmen model dan penanda pada tangkapan kanvas dengan ambang warna yang sama.

## M. Hasil uji aktual

Snapshot suite `c9eea7412830bdcbedfb60accd039131d6f9ae11`. Build aplikasi `4fcURBCsWmcHwiaBHoQpH` dibuat dari runtime `47f2e48`. Commit pengujian sesudahnya hanya menyesuaikan sinkronisasi tes. **298 unit**, termasuk 104 unit khusus 4.0. **32 browser**, mencakup 30 baseline dan dua tambahan, tanpa skip, flaky, atau gagal pada putaran akhir. Typecheck, lint, build, dan Git diff check lulus. Log awal menyimpan dua kegagalan kompilasi terkait tipe callback kamera dan ekspor tipe posisi Drei. Tiga tes preview lulus sebelum finalisasi. Invokasi final D1-final-c9eea74-1796174224863. Putaran browser pertama mencatat satu klik marker yang terjadi saat Explore masih tampil. Trace menunjukkan transisi rute belum selesai. Rerun menunggu URL dan alat perakitan sebelum memilih marker.

## N. Bukti sebelum dan sesudah

Paket visual berisi perbandingan Briefing, Explore awal dan terpilih, Assembly awal dan selesai, Cek Konsep laptop, eksperimen normal/outage/recovery, dashboard, refleksi, dan hasil. Putaran penuh desktop dan 320 px mulai dengan storage kosong. Pembandingan laptop merekam Cek Konsep setelah delapan sambungan sah. Fixture untuk QA terarah tercatat terpisah pada laporan Playwright.

## O. Audit keamanan

Audit produksi pada lockfile aktif menghasilkan **0 temuan**. Audit lengkap mencatat **7 Moderate** pada toolchain pengembangan. Dependensi aplikasi dan lockfile tetap memakai resolusi dari baseline.

## P. Git dan backup

Perubahan bertahap tercatat di branch lokal `feat/revo-industry-4`. Snapshot pengujian adalah `c9eea7412830bdcbedfb60accd039131d6f9ae11`. Checkpoint dokumen, bundle, commit pohon yang dipulihkan, dan SHA-256 dicatat pada manifest keluaran.

## Q. Integrasi tertunda

Ref finalisasi fix/revo-industry-3-finalization belum terlihat di origin. Ref Industri 3.0 yang teramati tercatat pada bukti pemeriksaan remote. Kartu siap dipertimbangkan dari `public/revo/industry-4/menu-card.webp`. Menu utama, registry, routing bersama dan file era 1.0–3.0 berada di luar lingkup commit. Regresi lintas era dan validasi guru masih tertunda. Satu kegagalan kartu era tercatat secara historis.

## R. Menjalankan aplikasi

```powershell
Set-Location -LiteralPath 'D:\.codex\REVO-LAB-industry-4'
npm.cmd ci
npm.cmd run build
npm.cmd run start -- --port 3014
```

Buka [demo lokal Industri 4.0](http://127.0.0.1:3014/revo-lab/industry-4-demo). Jika port 3014 sudah dipakai, identifikasi proses pendengar untuk memastikan asal server sebelum menyalakan ulang.

## S. Verdict

**INDUSTRY 4.0 VISUAL POLISH COMPLETE — READY FOR INTEGRATION.**

Verdict berlaku untuk demo mandiri Industri 4.0. Materi tetap **DRAFT — PENDING TEACHER VALIDATION**.
