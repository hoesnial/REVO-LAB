# REVO — Next Development Plan

Tanggal laporan akhir: **30 November 2026, Asia/Jakarta**. Run audit: `recovery-2026-11-29-01`, dimulai `2026-11-29T05:14:23.797Z` dan dilanjutkan pada 30 November; waktu aktual setiap eksekusi ada dalam JSON. Hasil QA19 sebelumnya adalah baseline historis; hasil di bawah berasal dari eksekusi baru dalam audit ini. Tidak ada commit, push, merge, atau deployment.

**Status rencana: usulan untuk ditinjau, belum diimplementasikan.** Baseline sudah diverifikasi. Tidak ada perluasan fitur, commit, push, merge atau deployment tanpa persetujuan pengguna.

## Urutan berdasarkan dependensi dan risiko

| Prioritas | Task | Dependensi dan alasan |
| --- | --- | --- |
| P0 | REVO-009B.4A — Kontrak refleksi, penilaian dan progres 2.0 | Fondasi sebelum menambah state/rute; melindungi V3 dan dua era dari completion palsu. |
| P1 | REVO-009B.4B — Implementasi Reflection 2.0 | Kontrak 4A disetujui; empat observasi aktual menjadi bukti; validasi guru dibutuhkan sebelum klaim penggunaan kelas. |
| P1 | REVO-009B.4C — Level Completed dan integrasi menu | Memerlukan refleksi yang sudah dipersistenkan; ringkasan tidak boleh mengarang skor/observasi. |
| P1 | REVO-PERF-2 — Waktu animasi listrik pada FPS rendah | Analisis clamp 50 ms pada ElectricScene; hindari mengubah model kualitatif atau replay saat tersembunyi. Dapat dikerjakan terpisah dengan persetujuan. |
| P2 | Penyempurnaan Assembly/Experiment dan kesetaraan UX | Pertahankan 5 sambungan/3 konsep/4 observasi; prioritaskan hasil review guru/perangkat, bukan menambah kompleksitas simulasi tanpa tujuan belajar. |
| Gate rilis | Review guru, perangkat sekolah, aksesibilitas dan deployment | Gate tersendiri; lulus tes otomatis bukan bukti kesiapan kelas. |

## Recommended next task: REVO-009B.4A

**Scope:** spesifikasi terukur sebelum implementasi fitur: matriks tujuan-konsep → empat observasi → pertanyaan/feedback → bukti hasil; kontrak state refleksi/ringkasan, rute, menu resume dan reset; keputusan ekstensi/migrasi V3 yang kompatibel. Tidak menambahkan materi sejarah tanpa sumber atau angka hasil belajar contoh sebagai data nyata.

**Acceptance criteria:**

1. Setiap pertanyaan merujuk konsep dan bukti model yang tersedia; membedakan jawaban dipilih, diperiksa dan disubmit. Skor/retry ditetapkan eksplisit; penyelesaian tidak otomatis mensyaratkan skor sempurna tanpa keputusan pedagogis.
2. Empat observasi sah menjadi prasyarat; legacy V1/V2/V3 tidak memperoleh jawaban atau completion refleksi secara otomatis. Field versi/skema dan kebijakan data rusak/unsupported didokumentasikan.
3. Tabel reset menjelaskan dampak reset eksperimen, perakitan, refleksi dan seluruh era; bukti turunan dicabut ketika prasyarat hilang, data 1.0 tidak berubah.
4. Semua rute langsung, reload, kembali dari menu, storage diblokir, keyboard, reduced motion dan viewport 320 px memiliki skenario penerimaan yang jelas.
5. Draft materi diberi status belum tervalidasi sampai reviewer guru mencatat review nyata; tidak ada klaim efektivitas atau hasil siswa.

**Definition of Done 4A:** spesifikasi dan contoh JSON valid/invalid dapat direview; matriks migrasi/reset dan desain alur disepakati; daftar kasus pengujian dibuat; sumber materi/pertanyaan tercatat dengan status validasinya; pengguna menyetujui implementasi 4B. Kontrak ini tidak dianggap sebagai modul Reflection yang sudah tersedia.

## Acceptance criteria tahap implementasi berikutnya

**4B Reflection:** akses terkunci sebelum observasi lengkap; pilihan tidak langsung diskor; umpan balik membedakan salah/benar; state draft/checked/submitted/retry dipulihkan dengan aman; rute/refokus/dialog/mobile/fallback bekerja; legacy tidak valid tidak membuat hasil; Industri 1.0 dan seluruh 128 kasus dipertahankan, tes baru menambah cakupan nyata, 0 skip/0 retry.

**4C Level Completed:** ringkasan hanya menampilkan evidence tersimpan dan skor aktual, termasuk skor tidak sempurna; menu melanjutkan tahap yang benar; seluruh reset/reload aman; guru tidak dinyatakan menyetujui tanpa review; alur lengkap Explore→Assembly→Experiment→Reflection→Completed diuji dua era dan 320 px.

**PERF2:** tentukan dulu metrik gerak per detik pada 20/60 FPS dan frame lambat; integrasi visual tidak melambat hanya karena clamp delta; pause/dialog/hidden tidak menimbun gerak; model/outcome/observasi tetap sama; bukti perbandingan aktual dan tes lifecycle wajib. Hindari mengubah fisika uap atau geometri tanpa alasan.

**Penyempurnaan Assembly/Experiment:** review pasangan berarah, salah/duplikat, konsep dan penjelasan empat keadaan dengan guru; perbaiki hanya issue yang dapat direproduksi; jangan menyamakan sabuk transmisi dengan konveyor atau menambahkan asumsi rekayasa baru tanpa tujuan dan sumber. Smoke perangkat sekolah dan penilaian keterbacaan menjadi masukan prioritas.

**DoD tahap implementasi:** 4B selesai jika kriteria refleksi di atas, migrasi/reset, dan regresinya lulus serta bukti tersimpan dapat dipulihkan; 4C selesai jika alur lengkap dan ringkasan aktual lulus tanpa completion palsu. PERF2 selesai jika perbandingan laju gerak dan lifecycle memenuhi metrik yang disetujui dengan bukti pengukuran. Penyempurnaan Assembly/Experiment selesai jika setiap issue yang disetujui mempunyai reproduksi, perbaikan, bukti penerimaan guru bila menyangkut materi, dan regresi terkait yang lulus. Semua tahap juga memenuhi DoD umum di bawah.

**Gate rilis — acceptance criteria:** reviewer guru mencatat identitas/peran, tanggal, bagian materi yang ditinjau dan koreksi; perangkat sasaran sekolah ditetapkan dan alur penuh diuji pada perangkat tersebut; browser dan alat bantu aksesibilitas sasaran disepakati lalu diperiksa; kebutuhan profiling resource ditentukan dari target penggunaan. Target hosting, konfigurasi environment, perintah build, URL uji dan prosedur rollback harus jelas sebelum meminta persetujuan deployment. Tidak ada kredensial di repository. **DoD gate rilis:** seluruh hasil dan keterbatasan terdokumentasi, temuan yang menghalangi penggunaan ditutup, dan pengguna memberikan persetujuan terpisah untuk deployment. Review rencana ini belum merupakan pelaksanaan gate rilis.

## Definition of Done umum

- Scope disetujui; perubahan minimal dan typed; kompatibilitas mundur terbukti; tidak ada refactor besar tanpa kebutuhan.
- Unit dan browser sesuai perubahan, seluruh cakupan 1.0 tetap, 0 FAIL/0 SKIP/0 retry; typecheck/lint/build serta audit produksi lulus. Kegagalan dan percobaan ulang tetap dicatat.
- Keyboard/fokus/dialog, 320 px, fallback WebGL/reduced motion, storage/reload/reset, hidden/menu/audio dan waktu lambat relevan diuji.
- Dokumen, hash sumber/build, hasil aktual dan screenshot dapat ditelusuri; tidak ada nilai atau validasi guru yang dibuat-buat.
- Tidak ada secret/env sensitif; review diff dan pemisahan artifact besar selesai; persetujuan Git/deploy tetap tindakan terpisah.

## Rekomendasi Git dan PR — belum dieksekusi

Branch usulan: `audit/revo-009b1-recovery-2026-11-30`. HEAD masih main dan perubahan masih lokal. Tinjau diff sebelum memilih hunk; jangan memasukkan seluruh folder jejak/video besar tanpa strategi artifact.

| Commit usulan | Cakupan review |
| --- | --- |
| chore(deps): update Next.js to 16.4.6 | package.json dan lockfile, perubahan diwarisi dari paket. |
| fix(revo): harden electric progress recovery and compact layouts | Perbaikan B.1 storage/provider/Explore/CSS yang sudah ada. |
| fix(revo): reduce electric scene load on software renderers | ElectricScene.tsx baru: deteksi renderer,DPR 0,8,tanpa bayangan pada software; hardware tetap. |
| fix(simulation): stabilize steam timing and software rendering | clock/hook/scene/transmisi/audio-navigasi terkait dan unit regresi. |
| test(revo): preserve journeys and deterministic visual checks | Helper/tes/config yang disesuaikan, dengan riwayat diagnosis. |
| docs(revo): record recovered baseline and fresh regression audit | Empat laporan ini dan bukti terpilih; raw trace/video besar disimpan sebagai artifact berhash. |

Draft judul PR: **Recover REVO B.1 baseline and verify all 128 regression cases**.

Draft deskripsi: Pulihkan ketertelusuran perubahan lokal terhadap commit dasar/overlay, perbaiki profil scene listrik pada renderer perangkat lunak dan pengumpulan trace yang berlebih setelah dua timeout ditemukan, lalu verifikasi seluruh 128 kasus browser pada sumber/konfigurasi akhir dalam 16 batch tanpa retry. Unit 114/typecheck/lint/build lulus, audit produksi 0 kerentanan. Industri 2.0 tetap berakhir pada Experiment; Reflection/Level Completed dan validasi guru belum tersedia. Tidak ada fitur pembelajaran baru yang diimplementasikan dalam audit recovery.

**Kesiapan:** dapat direview untuk commit setelah persetujuan; push/PR/merge/deployment belum dilakukan. Deployment belum siap dinyatakan untuk kelas: target hosting, konfigurasi environment dan smoke URL belum diuji/diotorisasi. Hasil baseline yang lulus tidak menghilangkan gate guru/perangkat.
