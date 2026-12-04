# REVO-009C — Otomasi Industri 3.0

30 November 2026. DRAFT — PENDING TEACHER VALIDATION. Mandat: lampiran pengguna “Full Development Revolusi Industri 3.0”; mengizinkan implementasi lengkap dan commit lokal, tanpa push/merge/deploy. Mandat ini memperbarui batas audit-only pada handoff sebelumnya.

Baseline remote terverifikasi e89edf1c70148f228da8ff5cbcfad9d037d5f682 dari feat/revo-industry-2-complete, bukan main. Workspace terpisah REVO-LAB-industry-3, branch feat/revo-industry-3. Workspace lama dan next-env.d.ts lokalnya dipertahankan. Roadmap rinci 3.0 tidak ditemukan; REVO-NEXT-DEVELOPMENT-PLAN adalah rencana historis 2.0. Registri menetapkan komputer/otomasi. Konsep PLC–sensor–aktuator–konveyor dipilih dari fallback eksplisit pengguna.

## Tujuan dan batas model

1. Mengidentifikasi sembilan komponen dan membedakan aliran daya, masukan, kendali dan gerak.
2. Menghubungkan sensor ke input PLC serta output PLC melalui driver ke beban; PLC bukan sumber daya motor.
3. Membandingkan masukan fisik, logika, perintah dan umpan balik gerak pada lima percobaan.
4. Menjelaskan mengapa perintah elektronik belum menjamin gerak mekanis.
5. Menjelaskan seleksi otomatis berdasarkan tanda objek dan perubahan aturan program.

Model logika diskrit edukatif, bukan emulator/vendor PLC atau petunjuk instalasi listrik. Sensor ideal mendeteksi keberadaan dan tanda yang dikodekan; aktuator memiliki sakelar posisi ideal sebagai feedback. Tidak menghitung arus, latensi perangkat, gaya, keselamatan mesin nyata atau statistik produktivitas. PLC STOP dalam percobaan sengaja dimodelkan output-off; perilaku fault perangkat nyata bergantung konfigurasi. Tidak membahas IoT/cloud/digital twin sebagai fokus 3.0.

Referensi primer: [Siemens, process image dan siklus RUN](https://docs.tia.siemens.cloud/r/simatic_s7_1200_manual_collection_enus_20/plc-concepts/execution-of-the-user-program/processing-the-scan-cycle-in-run-mode). Perangkat tersebut memperbarui keluaran, membaca input dan mengeksekusi program dalam siklusnya. Model ini menyajikan alur kausal input→logika→output dengan langkah edukatif 50 ms; bukan urutan scan atau timing persis S7-1200. [Manual Siemens V4.7](https://cache.industry.siemens.com/dl/files/302/109977302/att_1307432/v1/s71200_system_manual_en-US.pdf). Seluruh geometri 3D baru ditulis dalam kode dengan primitive proyek, tanpa aset eksternal baru.

## Alur dan kontrak penerimaan

```mermaid
flowchart LR
  B[Briefing] --> E[Explore 9 komponen]
  E --> A[Assembly 8 hubungan]
  A --> C[3 cek konsep]
  C --> X[5 observasi eksperimen]
  X --> R[5 refleksi diperiksa]
  R --> S[Submit dan Completed]
```

| ID | Fitur dan acceptance criteria | Verifikasi |
| --- | --- | --- |
| C-01 | Briefing dan Explore: orbit/zoom/reset, pilih mesh/daftar, penjelasan fungsi, visited 9/9, fallback tanpa WebGL | Browser, viewport, keyboard |
| C-02 | Assembly: pilih komponen dan port berarah yang tepat untuk 8 langkah; salah/duplikat tidak menambah progres; cek konsep 3 jawaban benar sebelum Experiment | Unit + browser |
| C-03 | Trial normal menyortir objek bertanda, sensor fault tidak mendeteksi, PLC STOP mematikan output, actuator fault memisahkan command/feedback, objek tanpa tanda lolos | Unit model + browser |
| C-04 | Observasi hanya dapat dicatat dari trial selesai dengan input dan jejak hasil sah; kunjungan/tombol kosong tidak cukup | Unit + browser |
| C-05 | Refleksi lima soal: pilih→check terkunci→next→submit; draft/cursor/retry pulih; latest score, completion terpisah skor termasuk 0/5 | Unit + browser |
| C-06 | Progress terpisah; completion dihitung; stale evidence/revisi mencabut hasil; reset hulu mencabut turunan; storage rusak/future/oversize tidak ditimpa otomatis; konflik freeze | Unit + browser |
| C-07 | Step 50 ms mengakumulasi waktu terlihat tanpa clamp per-frame; pause/hidden/pagehide/keluar menghentikan trial dan listener dibersihkan | Unit clock + browser |
| C-08 | Ringkasan menyajikan bukti aktual; menu resume tahap sah; 4.0 tetap terkunci | Browser |
| C-09 | Desktop 1920×1080, laptop 1366×768, tablet 768, mobile 390 dan 320; kontrol 44 px, tidak overflow, fokus/dialog/feedback terbaca | Browser + screenshot aktual |
| C-10 | Baseline 155 unit dan 158 judul browser dipertahankan; perubahan ekspektasi ketersediaan 3.0 harus eksplisit | Inventaris + regresi penuh |

## Penyimpanan dan arsitektur

Kunci baru revo:industry-3:progress:v4, versi 4 dengan kontrak era sendiri. Tidak ada data lama 3.0 yang perlu dimigrasikan; tidak membaca/menyalin save 1.0/2.0. Normalisasi strict-prerequisite, batas 64 KiB, hasil tidak berwenang dari flag/skor serialisasi. Data tidak kanonis menjadi candidate read-only sampai persetujuan repair. JSON rusak/versi depan dipertahankan sampai reset eksplisit. Compare-before-write/readback mendeteksi konflik, bukan atomic CAS. localStorage tetap dapat dipalsukan pengguna dan tidak menjadi nilai akademik resmi.

Komponen bersama: header, dialog, badge tahap, primitive Three dan clock. Modul baru terisolasi di industry-3; provider global hanya untuk resume menu. Model trial murni terpisah React/3D; tampilan dan catatan memakai state model yang sama. Tidak mengganti engine, dependency, materi atau fisika era sebelumnya. Audio 3.0 tidak ditambahkan: tidak ada graph/audio baru yang dapat tertinggal; kebijakan pause audio 1.0 dipertahankan.

Refleksi 5 soal dengan 3 opsi dan ID stabil; satu poin benar, tanpa ambang kelulusan. Retry mempertahankan hasil lama selama draft lalu mengganti dengan hasil terbaru saat submit. Tidak menyimpan identitas atau seluruh riwayat siswa. Revisi soal dan evidenceRevision mengikat hasil pada prasyarat.

## DoD dan bukti

Seluruh C-01–C-10 terverifikasi, build/typecheck/lint/unit/browser/audit/diff check lulus, gambar dan video dari browser aktual, dokumentasi penggunaan/kontrak/form guru kosong, backup SHA-256 dan prompt handoff. Status aktual berada di REVO-TEST-RESULTS.md; tabel ini adalah rencana penerimaan, bukan klaim PASS. Perangkat sekolah, Firefox/Safari, screen reader formal dan studi siswa harus NOT TESTED sampai benar-benar dijalankan. Materi belum disahkan guru dan tidak ada klaim siap kelas/publikasi.
