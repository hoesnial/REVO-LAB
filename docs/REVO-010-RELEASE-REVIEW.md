# REVO-010 — Integrasi dan review rilis

**DRAFT — PENDING TEACHER VALIDATION.**

Workspace integrasi `D:\.codex\REVO-LAB-integration` menggunakan `integration/revo-all-industries`. GitHub telah merekam merge `e64cf6d` dengan parent `f737c92` (Smart Factory) dan `5fcc7ef` (finalisasi otomasi). Workspace lokal dimajukan ke merge itu dengan fast-forward. Git tidak meminta resolusi konflik. Bundle sebelum integrasi menyimpan ketiga ref. Catatan 009C dan 009D.1 tetap menjadi sumber sejarah masing-masing tahap.

## Arsitektur dan alur siswa

```mermaid
flowchart LR
  M["Menu utama → pilih era"] --> B[Briefing]
  B --> X[Eksplorasi]
  X --> A[Perakitan dan cek konsep]
  A --> E[Eksperimen]
  E --> R[Refleksi formatif]
  R --> C[Ringkasan hasil]
  C --> M
  M --> S[Progres Saya dan lanjutkan per era]
  S --> B
```

Next.js App Router menyediakan menu dan tahap. Industri 1.0 menyimpan sebagian besar tahap di satu simulator, sedangkan 2.0–4.0 memakai rute masing-masing. Komponen React dan R3F/Three menyajikan model di browser. Seluruh era dapat dimulai mandiri dari Briefing. Bukti tahap dalam era yang sama menentukan akses menuju tahap berikutnya dan ringkasan hasil. Provider masing-masing era membuat status tersimpan tersedia di menu. Pada 4.0, dashboard membaca snapshot paket valid dari model yang sama dengan scene fisik sehingga usia data terlihat ketika koneksi putus.

| Modul | Tanggung jawab |
| --- | --- |
| Registri era dan menu | Memetakan kartu, aset, route Briefing dan ringkasan simpanan. Menampilkan dua kartu per halaman pada layar sempit. |
| Pengendali tahap | Menentukan apakah bukti progres mengizinkan Assembly, Experiment, Reflection atau Level Completed. |
| Scene dan simulasi | Menampilkan model interaktif dan mengubah kondisi model berdasarkan pilihan serta waktu simulasi. |
| Cek konsep dan refleksi | Memberi umpan balik per jawaban dan menyimpan hasil penilaian formatif sesuai jawaban yang dikirim. |
| Provider progres tiap era | Memuat, memvalidasi, memigrasi dan menyimpan data era pada origin browser. Menangani reset dan kondisi penyimpanan bermasalah. |

| Era | Komponen dan kegiatan |
| --- | --- |
| 1.0 · Uap | Ketel, pipa, piston, roda gila, mesin tekstil. Eksperimen mengamati gerak, transmisi dan produksi pada batas model. |
| 2.0 · Listrik | Catu, panel, motor, poros, sabuk, konveyor, stasiun. Lima sambungan, tiga cek konsep, empat observasi, empat soal refleksi. |
| 3.0 · Otomasi | Diorama tim mencakup robot, CNC, PLC, sensor, konveyor dan aktuator. Sembilan komponen pembelajaran, delapan sambungan, tiga cek, lima eksperimen dan lima soal refleksi. |
| 4.0 · Smart Factory | Catu, sensor, controller, gateway, jaringan, motor, konveyor, aktuator, dashboard dan pemantauan kondisi. Delapan sambungan, tiga cek, enam skenario dan enam soal refleksi. |

## Integrasi dan keterlacakan

| Requirement | Implementasi dan pemeriksaan |
| --- | --- |
| Empat era dan aset asli | Registri era, kartu WebP, pager dengan kelompok 1–2/3–4. Tes `revo-menu`, `revo-journey` dan `revo-all-industries`. Aset 4.0 hasil render model proyek, identik dengan ekspor yang ditinjau pengguna. |
| Rute 4.0 dan prasyarat | `/revo-lab/industry-4` menuju Briefing. Enam halaman resmi memakai satu implementasi. Bookmark demo dialihkan ke tahap resmi dengan prasyarat yang sama. Tes `revo-smart`. |
| Penyimpanan dan batas akses | V2 uap dan kunci V4 yang terpisah untuk 2.0, 3.0, 4.0. Kunci 4.0 mempertahankan progres demo kompatibel. Simpanan lama yang tersimpan pada origin berbeda tetap terikat ke origin tersebut. Jalur belajar 2.0 memerlukan bukti normal. Riwayat pintasan demo ada dalam parent Git. |
| Simulasi dan lifecycle | Suite uap, listrik, otomasi, Smart Factory dan lintas era menguji gerak, jeda, pemulihan, fallback, audio yang tersedia dan cleanup. |
| Assessment dan review guru | Skor formatif ditampilkan sesuai jawaban. Penyelesaian aktivitas berasal dari bukti tahap. [Form integrasi empat era](REVO-010-TEACHER-REVIEW.md), [form 3.0](REVO-009C-TEACHER-REVIEW.md), [form 4.0](industry-4/TEACHER-REVIEW.md) dan [paket review awal](revo-delivery/01-project-overview.md). |

[Matriks pengujian integrasi](REVO-010-TEST-MATRIX.md) mencatat spesifikasi yang memeriksa setiap requirement dan cara menjalankannya.

Simpanan browser dapat diedit oleh pengguna dan tidak menyediakan integritas untuk nilai resmi. Pemantauan kondisi 4.0 memakai ambang transparan pada model. Data sensor dan jaringan disimulasikan lokal. Validasi guru, penelitian siswa, perangkat fisik sekolah, pembaca layar formal dan browser di luar cakupan bukti tetap perlu pengujian yang sesuai.

## Kontribusi yang tercatat dalam Git

Samuel Tambunan mencatat finalisasi diorama dan sel otomasi Industri 3.0 dalam commit 5fcc7ef serta mencatat merge dua checkpoint dalam e64cf6d. Commit yang ditulis atas nama Git **ilham** mencakup implementasi dan penyempurnaan Smart Factory, telemetri, proyeksi penanda 3D, pengujian 4.0 dan checkpoint f737c92. Periksa perubahan masing-masing melalui riwayat Git dari kedua parent.

## Kandidat GitHub

PR #1 menargetkan `main` dari 2.0. PR #2 menargetkan 2.0 dari 3.0. PR #3 menargetkan 3.0 dari 4.0 dan sudah memuat merge kedua checkpoint. PR #4 tercatat merged ke branch 3.0. Kandidat integrasi lokal membawa riwayat asli dari ketiga PR tersebut. Setelah review dan izin publikasi, tinjau satu PR integrasi menuju `main` dengan metode **merge commit** agar commit asli tetap menjadi ancestor. Bila tim memilih alur PR bertumpuk, gabungkan sesuai urutan dengan metode yang mempertahankan ancestry, lalu periksa ulang diff kandidat akhir. Hindari squash pada rangkaian yang akan digabung lagi melalui kandidat integrasi karena commit asli akan memperoleh identitas berbeda. Evaluasi status PR lama setelah pekerjaan benar-benar tercakup.

Sebelum deployment, verifikasi build dan audit pada SHA yang disetujui, pilih target hosting yang mendukung Next.js, siapkan env dan strategi rollback, lalu uji empat entry URL serta aset di lingkungan target. Otorisasi deployment tetap menjadi keputusan tersendiri.

## Menjalankan lokal

```powershell
Set-Location 'D:\.codex\REVO-LAB-integration'
npm.cmd ci
npm.cmd run build
npm.cmd run start -- --port 3010
```

Buka [menu utama](http://127.0.0.1:3010/revo-lab) dan pilih era. Pada ponsel gunakan pager **Berikutnya** untuk 3.0 dan 4.0. Untuk mengulang, buka pengaturan reset pada era yang sedang dipelajari dan konfirmasi era yang disebut dialog. Gunakan profil browser biasa bila ingin menyimpan progres di perangkat ini.

Pilih **Mulai Eksplorasi** dari Briefing. Buka setiap komponen yang diwajibkan melalui penanda atau daftar, selesaikan sambungan dan cek konsep, lalu jalankan dan catat kondisi eksperimen yang tersedia. Periksa jawaban refleksi sebelum mengirim. Teruskan dari menu melalui **Lanjutkan Belajar** atau buka ringkasan melalui **Lihat Hasil**. Pengulangan refleksi tersedia pada ringkasan era dan mempertahankan bukti tahap sebelumnya.
