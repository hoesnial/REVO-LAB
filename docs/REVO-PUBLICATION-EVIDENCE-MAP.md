# REVO-LAB — Peta Bukti untuk Laporan dan Rencana Publikasi

Tanggal: **30 November 2026, Asia/Jakarta**. Ini inventaris bukti pengembangan perangkat lunak dan pekerjaan penelitian yang belum dilakukan. Target jurnal, metode penelitian, partisipan, institusi dan data belum diberikan. Tidak ada klaim efektivitas, validitas/reliabilitas instrumen, persetujuan etik atau penerimaan jurnal.

| Bagian laporan/artikel yang dapat disiapkan | Bukti nyata yang tersedia | Batas klaim |
| --- | --- | --- |
| Masalah dan kebutuhan produk | Roadmap 009A, audit recovery, kontrak B.4A dengan requirement/AC | Motivasi pengguna dan kebutuhan desain; bukan hasil survei populasi. |
| Perancangan alur/domain | Kontrak Reflection/Assessment/Progress/Completed, implementasi dan rute aktual | Menjelaskan produk dan keputusan prototipe D01–D07; tidak mengesahkan pilihan pedagogis. |
| Model pembelajaran interaktif | Explore 7, Assembly 5+3, Experiment 4, Reflection 4 dan Completed aktual | Model kualitatif edukasi. Tidak mengukur panas/proteksi/produksi historis atau seluruh tujuan sosial. |
| Implementasi dan reproducibility | Source snapshot, manifest SHA-256, build ID, dependency lock, cara menjalankan di README | Snapshot lokal belum di-push; perangkat/browser lain perlu pengujian tersendiri. |
| Pengujian software | 155 unit PASS; 158 browser PASS pada 17 batch; typecheck/lint/build PASS; audit produksi 0 | Laporkan metode, konfigurasi, tiga failure historis, dua rerun manual file, serta revalidasi penuh setelah adaptasi tes. Bukan bukti hasil belajar. |
| UI dan akses | 16 screenshot pada 8 viewport, keyboard/fokus, fallback/reduced motion, pengukuran kontras tertentu | Bukan sertifikasi WCAG, audit screen reader atau hasil usability peserta. |
| Validasi ahli | Lembar review guru revisi electric-reflection-draft-2 tersedia | Semua nama/tanggal/keputusan belum diisi; belum ada hasil validasi ahli. |
| Efektivitas pembelajaran | Belum tersedia | Tidak boleh membuat skor pre/post, N-gain, p-value, effect size, respon siswa atau ukuran sampel. |

## Bahan yang siap dipakai

[Laporan implementasi](REVO-009B4BC-IMPLEMENTATION.md), [regresi aktual](REVO-009B4BC-REGRESSION-REPORT.md), [media dan JSON](revo-009b4bc-media/2026-11-30/README.md), [form guru](REVO-009B4BC-TEACHER-REVIEW.md) dan delapan kontrak [B.4A](REVO-009B4A-SPECIFICATION.md) dapat menjadi bahan metode pengembangan, arsitektur, deskripsi produk, pengujian fungsional dan keterbatasan. Bedakan screenshot fixture/demo dari data peserta nyata. Empat soal dengan feedback adalah latihan formatif; pengulangan soal yang sama tidak otomatis menjadi instrumen pre/post-test yang valid.

## Pekerjaan yang memerlukan bukti berikutnya

1. Reviewer guru meninjau konsep, bahasa, kunci, miskonsepsi, batas model dan kesesuaian jenjang; isi keputusan nyata serta revisi. Cakupan tujuan 5/6 perlu aktivitas/instrumen terpisah.
2. Tetapkan pertanyaan penelitian, desain, unit analisis, target peserta, prosedur persetujuan dan izin institusi yang sesuai. Belum ada keputusan/dokumen tersebut dalam paket ini.
3. Susun dan validasi instrumen pengukuran terpisah dari latihan yang memberi feedback; tetapkan analisis sebelum data dikumpulkan. Jangan menulis hasil placeholder seolah penelitian selesai.
4. Uji perangkat sekolah dan akses yang ditargetkan; simpan versi OS/browser/GPU, temuan dan tindak lanjut nyata. Investigasi ketidakstabilan screenshot reduced-motion dan performa FPS rendah tetap terbuka.
5. Pilih jurnal tujuan dan periksa panduan penulis/status jurnal dari sumber resmi pada saat pemilihan. Penelitian dan naskah disesuaikan dengan hasil aktual; pengujian software ini tidak menjamin penerimaan jurnal atau status akreditasi tertentu.

Tidak ada pengumpulan identitas siswa, server nilai atau telemetri baru. Jangan menjadikan localStorage sumber penilaian akademik tepercaya. Publikasi/deployment/berbagi data bukan bagian tindakan yang dilakukan pada tahap ini.
