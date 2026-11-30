# REVO-009B.4A — IMPLEMENTATION-PLAN

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Status dan dependensi

Rencana ini belum dieksekusi. B.4A menulis kontrak; implementasi Reflection/Completed, schema V4, dependensi, commit/push/merge/deploy tidak diotorisasi oleh persetujuan B.4A. [Register D01–D07](REVO-009B4A-SPECIFICATION.md) seluruhnya masih menunggu persetujuan. Pengguna perlu menetapkan bank/jumlah soal, kebijakan skor/completion/retry, schema-key/rollback, rute, cakupan tujuan dan kebijakan repair sebelum target ini dibekukan.

## Urutan pekerjaan yang direkomendasikan

| Task usulan | Scope konkret | Dependensi | Acceptance criteria / DoD |
| --- | --- | --- | --- |
|B.4A review keputusan |Tinjau D01–D07 dan daftar guru;catat keputusan nyata |Delapan dokumen ini |Keputusan terdokumentasi atau pilihan yang masih terbuka jelas;tidak mengisi persetujuan guru |
|REVO-009B.4B.1 domain/progress |Bank2.0, reducer attempt, scoring, validator V4, bootstrap/reset/repair dan unit bermakna |D01–D04, D07 disetujui |B4A-REF/ASM/PRG dan tes negatif lulus;legacy/I1 aman;belum memasang setengah migrasi pada rilis |
|REVO-009B.4B.2 Reflection UI/integrasi |Rute Reflection, gate, feedback, review/retry, menu/HUD, storage UX |Domain dan D05/D06 |B4A-UX/REF/SEC;320 px dan keyboard/touch;tidak ada dead link ke Completed yang belum dibangun |
|REVO-009B.4C Completed |Rute hasil, ringkasan, menu resume, reset dan alur utuh |Result sah dan Reflection teruji |B4A-CMP;skor 0/4 maupun 4/4 dan invalid result;tidak membuka3.0;perjalanan utuh dua era |
|QA integrasi candidate |128 kasus lama+kasusbaru, unit, type/lint/build/audit |B4B/B4C feature candidate lengkap |Sumber/build sama, 0 FAIL/0 SKIP/0 retry;riwayat failure utuh;artefak/hash dapat dilacak |
|Gate materi/perangkat/penelitian |Review guru, perangkat, aksesibilitas dan rencana studi terpisah |Materi/build yang dibekukan |Bukti nyata dan keterbatasan tercatat;tidak mengklaim siap kelas/publikasi hanya dari tes otomatis |

Kontrak final menu/rute berlaku setelah B4B+B4C lengkap. Pada candidate B4B internal tanpa Completed, hasil tetap dapat ditinjau pada Reflection dan tautan ke rute Completed tidak diaktifkan. Jangan merilis schema/gate yang baru setengah terpasang. Deployment adalah persetujuan tersendiri, bukan bagian DoD dokumentasi ini.

## Daftar file aktual yang mungkin terdampak setelah persetujuan

| File aktual | Alasan tinjauan implementasi berikutnya |
| --- | --- |
|src/lib/revo/industry-2/progress.ts |Tipe stage/aksi, derived selectors, normalizer/key/bootstrap;tetap pisah1.0 |
|src/components/revo/industry-2/ElectricProgressProvider.tsx |Load/migrate/readback/repair/status storage;mutasi terpusat |
|src/lib/revo/routes.ts |Daftar rute baru dan resume;bedakan rute review dari checkpoint |
|src/components/revo/industry-2/ElectricHud.tsx |Reflection tersedia sesuai gate;reset menjelaskan refleksi/result;stage type |
|src/components/revo/industry-2/ElectricAssembly.tsx |Gate lama menerima checkpoint yang lebih tinggi;reset mencabut turunan |
|src/components/revo/industry-2/ElectricExperiment.tsx |Aksi lanjut refleksi;gate tahap baru;reset dan lifecycle tetap |
|src/components/revo/RevoMainMenu.tsx |Resume retry/result dan status simpan;isolasi era |
|src/app/revo-lab/industry-2/layout.tsx dan CSS era 2 |Integrasi tampilan/rute sesuai ruang;tanpa redesign1.0 |

**File BARU yang diusulkan, BELUM ADA:** src/lib/revo/industry-2/reflection.ts (bank/reducer domain; nama akhir dapat dipilih), src/components/revo/industry-2/ElectricReflection.tsx, ElectricLevelCompleted.tsx di folder sama, dan page.tsx pada folder route reflection/completed. Ini usulan lokasi, bukan klaim file sudah ada. Pecah assessment.ts hanya bila kompleksitas membutuhkan; hindari abstraksi generik/refactor QuizPanel 1.0 tanpa kebutuhan.

Tidak mengubah fisika steam, materi/quiz 1.0, clock, ketentuan produksi atau dependency hanya untuk menambah Reflection. Komponen presentasi bersama tetap bebas state kedua era. Snapshot hash source/assertion1.0 sebelum/akhir implementasi memudahkan review perubahan yang memang perlu.

## Definition of Done implementasi berikutnya

Domain: no-op untuk aksi ilegal/ganda, ID/revisi konsisten, hasil dihitung ulang, missing prerequisite mencabut hasil. Storage: migrasi tanpa fabrikasi, read/write/remove/readback failure dan tombstone/rollback diuji;I1 identik. UI: semua state,320 px/keyboard/fokus/kontras/touch/fallback teruji;tanpa claim WCAG penuh dari tes warna saja. Integrasi: seluruh cakupan lama dipertahankan, tes baru menambah risiko nyata, hasil aktual/riwayat tidak dihapus. Materi: status draf/validasi nyata jelas;belum ada hasil siswa buatan. Dokumentasi:kontrak diperbarui sesuai keputusan, artefak source/build berhash tersedia. Git/deploy tetap butuh persetujuan terpisah.

## Technical debt yang tetap di luar B.4A

| Backlog | Kondisi sekarang / risiko | Gate yang diperlukan |
| --- | --- | --- |
|REVO-PERF-2 |ExperimentMotion membatasi delta 50 ms;potensi gerak melambat pada FPS rendah |Pengukuran20/60 FPS dan frame lambat, lifecycle;ubah hanya setelah scope disetujui |
|Trust/penilaian resmi |localStorage dapat diedit;tak ada backend/auth |Desain penilaian formal terpisah bila benar-benar diperlukan;tidak menambah backend sekarang |
|Firefox/Safari |Belum divalidasi |Browser/OS target dan hasil nyata |
|Perangkat sekolah |Belum diuji langsung |Perangkat/grafis/beban nyata, catat keterbacaan dan performa |
|Screen reader |Belum divalidasi |Pilih alat/browser, review alur dan fokus nyata |
|Profiling panjang |Heap/GPU/audio/loop belum diprofilkan jangka panjang |Durasi/metrik target disepakati dan profiling dilakukan |
|Validasi materi/instrumen |Belum ada review guru atau studi siswa |Review bank/batas model/cakupan;validasi instrumen/studi terpisah |

## Kesiapan laporan dan publikasi

Delapan dokumen memberi jejak requirement→AC→kasus dan sumber implementasi untuk bagian pengembangan/perancangan laporan. Audit128/114 adalah bukti software pada build audit, bukan bukti peningkatan hasil belajar. Jangan menyebut instrumen valid/reliabel atau penelitian efektif sebelum ada desain, data dan analisis nyata. Target jurnal/format artikel/metode/partisipan belum ditetapkan dalam scope ini; susun setelah spesifikasi dan review konten, tanpa mengarang data atau menjanjikan penerimaan/akreditasi publikasi.

## Git, packaging dan handoff

Branch usulan setelah izin: docs/revo-009b4a-contracts;commit usulan docs(revo): specify industry2 reflection assessment and progress contracts. Ini rekomendasi, belum dilakukan. Jangan stage seluruh artefak/video/bundle tanpa strategi review. Baseline lama tetap lokal;clone GitHub saja tidak memuatnya. Checkpoint, prompt akun lain dan package dokumen berada di outputs/revo-009b4a-2026-11-30. Handoff harus dibaca sebelum melanjutkan, bukan otomatis memberi izin B4B/C.

**Recommended next implementation task:** REVO-009B.4B.1 setelah keputusan terkait disetujui, lalu 4B.2 dan 4C. Berhenti pada akhir B.4A sesuai instruksi pengguna; tidak menjalankan implementasi diam-diam demi mempercepat publikasi.
