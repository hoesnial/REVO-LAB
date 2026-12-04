# REVO-009B.4B/C — Implementasi Reflection, Assessment dan Completed

Tanggal: **30 November 2026, Asia/Jakarta**. **Selesai untuk prototipe internal, dengan keterbatasan.** Industri 2.0 kini memiliki alur Briefing → Explore → Assembly → Experiment → Reflection → Completed. Industri 3.0/4.0 tetap terkunci. Materi baru **DRAFT — PENDING TEACHER VALIDATION**.

Pengguna meminta “yu lanjut sampe selesai” setelah delapan kontrak B.4A selesai. D01–D07 dipakai sebagai default prototipe sebagaimana disampaikan pada awal pekerjaan. Persetujuan itu mengizinkan implementasi dan QA lokal; tidak mengisi persetujuan guru, menetapkan penilaian akademik, atau memberi izin commit/push/merge/deploy. [Kontrak B.4A](REVO-009B4A-SPECIFICATION.md) tetap disimpan sebagai snapshot historis; status “belum diimplementasikan” di dalamnya merujuk waktu penyusunan B.4A.

## Perilaku yang tersedia

| Keputusan prototipe | Implementasi aktual |
| --- | --- |
| D01 | Empat soal, tiga opsi, urutan tetap, ID stabil. Revisi bank electric-reflection-draft-2. Normal/no-power/no-drive/blocked menjadi sumber pembanding. |
| D02 | Satu poin per jawaban benar; skor 0–4 dan persen satu desimal dihitung dari ID jawaban. Completion mensyaratkan seluruh bukti dan empat jawaban diperiksa lalu submit, termasuk skor 0/4; tidak ada ambang penguasaan. |
| D03 | Retry penuh tanpa penalti/batas. Result lama tetap tersedia saat draft retry aktif; submit sah menggantinya dengan hasil terbaru, meskipun lebih rendah. Tidak menyimpan seluruh riwayat siswa. |
| D04 | V4 memakai revo:industry-2:progress:v4. V3 asli tetap sebagai adaptor legacy; migrasi V1/V2/V3 tidak mencipta hasil/observasi. Tombstone reset mencegah progres legacy muncul kembali. |
| D05 | /revo-lab/industry-2/reflection dan /revo-lab/industry-2/completed adalah rute baru. Menu mengutamakan draft retry, lalu hasil, lalu checkpoint sah. Review tahap sebelumnya tidak menurunkan checkpoint. |
| D06 | Empat soal menguji sebab-akibat model. Produksi massal dan dampak sosial belum diukur memadai; tidak diklaim semua enam tujuan tercapai. |
| D07 | Batas raw 64 KiB. Konflik lintas tab membekukan mutasi dan meminta reload. Repair V4 memerlukan konfirmasi; compare-before-write/readback mendeteksi konflik, bukan kunci transaksi/CAS. |

Pilihan belum diperiksa tidak menambah skor/hasil. Check mengunci jawaban dan menampilkan feedback spesifik opsi serta penanda teks benar/salah; Back meninjau jawaban read-only. Next/submit hanya tersedia setelah bukti yang diperlukan lengkap. Aksi ganda/ilegal tidak membuat result baru. Reload dan menu memulihkan draft/cursor. Pada input kosong tombol Check dinonaktifkan dan reducer menolak submit kosong; pesan/fokus khusus untuk submit kosong pada usulan TC-B4A-008 tidak diimplementasikan sebagai interaksi tersendiri. Ini perbedaan UX yang tercatat, bukan kasus formal yang diam-diam diberi PASS.

Completed menampilkan 7/7 komponen, 5/5 sambungan, 3/3 konsep, 4/4 observasi, skor dan nomor percobaan aktual. Hasil lama diberi label saat retry belum dikirim. Tinjau refleksi, retry, menu dan reset tersedia terpisah. Akses langsung ke rute bukan bukti selesai.

## Penyimpanan dan pemulihan

| Kondisi | Perilaku |
| --- | --- |
| V4 tidak ada | Baca legacy yang sah; persist V4 tanpa mengubah byte legacy; tanpa Reflection buatan. |
| V4 valid | Pulihkan bukti/jawaban; hitung ulang completion dan skor. Field completion tidak diserialisasi sebagai otoritas. |
| V4 valid perlu repair | Tampilkan candidate read-only; raw tidak ditulis sebelum konfirmasi eksplisit. |
| V4 rusak/versi depan | Pertahankan raw, blok mutasi dan tampilkan pemulihan; tidak fallback ke legacy yang basi. |
| Gagal read/write/readback/remove | Pesan sesuai kondisi; hasil sesi tidak dijanjikan bertahan setelah reload; legacy tidak dihapus bila tombstone gagal ditulis. |
| Perubahan tab lain | Bekukan tab lama; reload diperlukan. Race lintas proses yang sangat berdekatan tetap mungkin. |
| Reset eksperimen/perakitan | Cabut bukti turunan termasuk draft/result; evidenceRevision berubah. |
| Reset refleksi | Pertahankan seluruh bukti hulu; hapus draft/result. |
| Reset penuh | Tulis briefing V4 lebih dahulu, baru hapus legacy. Gagal remove diberi peringatan parsial. Kunci Industri 1.0 tidak disentuh. |

Result/draft terikat contentRevision dan evidenceRevision. Revisi berbeda atau prasyarat hilang mencabut hasil turunan. LocalStorage dapat dipalsukan secara konsisten oleh pengguna; validasi ini tidak membuat nilai tepercaya. Build lama tidak membaca V4; rollback bukan menghapus V4 lalu mengandalkan legacy, karena legacy dapat basi. Simpan salinan raw dan desain konversi terpisah bila rollback benar-benar diperlukan.

## Struktur implementasi

| Area | File utama |
| --- | --- |
| Bank dan assessment | src/lib/revo/industry-2/reflection-questions.ts; reflection.ts |
| Storage/domain | src/lib/revo/industry-2/progress-v4.ts; progress.ts V3 asli dipertahankan |
| Provider/feedback | ElectricProgressProvider.tsx; ElectricStorageBoundary.tsx |
| UI/gate | ElectricReflection.tsx; ElectricLevelCompleted.tsx; ElectricEvidence.tsx; ElectricAssessmentGate.tsx |
| Integrasi | ElectricHud.tsx; ElectricBriefing.tsx; ElectricAssembly.tsx; ElectricExperiment.tsx; RevoMainMenu.tsx; routes.ts |
| Routing/style | industry-2/reflection/page.tsx; completed/page.tsx; reflection.css; layout.tsx |
| QA baru | tests/revo-electric-reflection.test.ts; revo-electric-progress-v4.test.ts; revo-electric-reflection.e2e.spec.ts; helpers/electric-progress-v4.ts |

Tidak ada backend, akun, database, identitas/telemetri siswa, dependency upgrade atau perubahan fisika/materi/quiz Industri 1.0 pada tahap ini. Enam file browser I2/campuran disesuaikan untuk kontrak V4/rute baru; 128 judul asli tetap tersedia. Assertion Industri 1.0 dipertahankan; snapshot briefing diperluas untuk memeriksa V4 selain kedua kunci lama. [Laporan regresi](REVO-009B4BC-REGRESSION-REPORT.md).

## Bukti dan batas kesiapan

Typecheck, lint, production build lulus; unit **155 PASS** (114 awal + 41 baru), browser akhir **158 PASS** (128 awal + 30 baru) dalam 17 batch pada source/build yang sama, production audit **0**. Riwayat memuat tiga kegagalan: gambar gerak listrik, pembacaan key lama di tes eksplorasi, dan timeout klik hotspot sebelum tes audio. Key tes telah disesuaikan lalu semua gate/build dan 158 kasus diulang pada snapshot final; 99 PASS candidate lama tidak dicampur. Dua kegagalan transien mempunyai diagnostik/rerun PASS, tetapi penyebabnya belum terbukti dan tidak diklaim sudah diperbaiki. Dua pengulangan manual file dicatat terpisah dari retry runner 0. Lihat [regresi](REVO-009B4BC-REGRESSION-REPORT.md) dan [media](revo-009b4bc-media/2026-11-30/README.md).

Delapan viewport diuji, termasuk 320×568, landscape pendek, keyboard/fokus, reduced motion dan tanpa WebGL. Pemeriksaan otomatis dan review screenshot bukan audit WCAG/screen reader penuh. Guru, perangkat sekolah, Firefox/Safari, profiling panjang dan studi siswa belum dilakukan. [Review guru revisi aktual](REVO-009B4BC-TEACHER-REVIEW.md), [peta bukti publikasi](REVO-PUBLICATION-EVIDENCE-MAP.md).

Branch tetap main; HEAD b73bb09ce85735275d24bd1b50ed3f3d8ab596d7; seluruh perubahan lokal belum di-commit/push/merge/deploy. Paket sumber memuat snapshot lokal, bukan jaminan clone GitHub sudah berisi pekerjaan ini.
