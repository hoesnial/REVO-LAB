# REVO-009C — Implementasi Otomasi 3.0

DRAFT — PENDING TEACHER VALIDATION. Status quality gate aktual ada di [hasil pengujian](REVO-TEST-RESULTS.md). Baseline e89edf1, branch feat/revo-industry-3. Mandat pengguna mengizinkan pengembangan prototipe penuh dan commit lokal; tidak mengizinkan push, merge atau deployment. Industri 4.0 tetap terkunci.

## Arsitektur

Rute App Router industry-3 memiliki Briefing, Explore, Assembly, Experiment, Reflection dan Completed. Modul berada di src/lib/revo/industry-3 dan src/components/revo/industry-3. Header, dialog, indikator tahap, primitive Three/R3F dan clock tetap memakai sistem proyek. Provider 3.0 terpisah dipasang pada RevoExperience agar menu dapat memulihkan progres era ini tanpa menggabungkan save.

```mermaid
flowchart TD
  UI[Kontrol pengguna] --> D[Reducer dan validasi prasyarat]
  D --> S[Provider: compare-before-write dan readback]
  S --> LS[Kunci storage khusus Industri 3.0]
  T[Clock waktu terlihat: langkah 50 ms] --> M[Model trial murni]
  M --> V[Scene 3D dan indikator DOM]
  M --> O[Catatan terminal tervalidasi]
  O --> D
  D --> R[Reflection dan ringkasan aktual]
```

## Aktivitas

Explore menyediakan sembilan komponen: catu, PLC, sensor, motor, driver, konveyor, aktuator, panel dan objek. Pilihan mesh/penanda atau daftar membuka penjelasan fungsi dan hubungan; komponen aktif disorot. Kamera memakai orbit/zoom/reset dan tombol putar. Semua materi tetap tersedia lewat daftar ketika WebGL gagal. Penanda menggunakan CanvasTexture/sprite Three dengan disposal tekstur eksplisit; tidak memakai portal HTML pada canvas.

Assembly adalah delapan hubungan konseptual berarah. Pengguna memilih komponen dan port tujuan; pasangan salah memberi alasan, tanpa menambah progres. Setelah semua hubungan, tiga cek konsep mengenai input, logika dan feedback harus dijawab benar. UI dan reducer sama-sama memeriksa prasyarat; kunjungan URL tidak menyelesaikan tahap. Reset perakitan mencabut sambungan, konsep, observasi dan refleksi, mempertahankan Explore.

Experiment menjalankan satu objek dari x=-3 sampai 3,5 pada model spasial tanpa satuan fisika. Langkah 50 ms dengan kecepatan satu unit model/detik; lima kondisi memakai konfigurasi dan aturan yang tetap untuk pencatatan. Input sensor aktif di zona deteksi, keputusan sortir disimpan sampai objek tiba di gerbang, output Q1 memerintah pendorong, dan input posisi I1 tertunda satu langkah model. Nilai interval adalah pilihan visual edukatif, bukan spesifikasi perangkat industri.

| Kondisi | Masukan/keputusan yang dapat diamati | Hasil model |
| --- | --- | --- |
| Normal, bertanda | Sensor terdeteksi, Q1 pernah aktif, feedback pernah aktif | Masuk jalur sortir |
| Sensor gagal | Objek bergerak, tetapi sensor tidak memberi input | Lolos lurus |
| PLC STOP | Kebijakan output-off model; Q0/Q1 tidak bekerja | Objek berhenti; trial selesai setelah 3 detik observasi |
| Aktuator macet | Sensor dan Q1 bekerja; posisi/feedback tidak aktif | Lolos lurus |
| Tanpa tanda | Keberadaan terdeteksi, aturan bertanda tidak memerintah Q1 | Lolos lurus secara sengaja |

User dapat mengganti aturan menjadi sortir semua objek terdeteksi. Ini eksperimen bebas: hasil berubah untuk objek tanpa tanda, tetapi tidak menggantikan salah satu dari lima bukti wajib. Input/aturan diubah dengan memulai trial baru; tidak menempelkan konfigurasi baru pada hasil trial lama.

Pencatatan memerlukan terminal trial serta kecocokan konfigurasi dan seluruh jejak state terhadap model deterministik. Disimpan: konfigurasi, ticks, posisi, input, latch, command, aksi, feedback, flag pernah-terjadi, jarak dan hasil sortir. Tidak menyimpan screenshot sebagai otoritas completion. Browser tetap dapat memalsukan data yang konsisten; ini bukan bukti penilaian akademik yang tepercaya.

Reflection memakai mekanika 2.0 yang diadaptasi dalam modul sendiri: lima pertanyaan berbasis lima kondisi, tiga opsi per soal dengan feedback spesifik. Pilihan belum diperiksa adalah draft. Check mengunci jawaban; Next tidak melewati soal unchecked. Submit lengkap menyimpan hasil. Skor 0–5 dihitung ulang dari ID jawaban; 0/5 dapat menyelesaikan aktivitas, tanpa klaim penguasaan. Retry menyimpan hasil sebelumnya selama draft, lalu hasil terbaru menggantikannya setelah submit. Tidak menyimpan identitas atau seluruh riwayat peserta.

Completed menampilkan 9 komponen, 8 hubungan, 3 konsep, 5 observasi, 5 jawaban yang benar-benar dikirim serta skor dan nomor percobaan. Tinjau tahap lama tidak menghapus hasil. Saat retry aktif, hasil sebelumnya diberi label. Tombol menu, tinjau refleksi, ulang refleksi dan reset seluruh era tersedia dengan tindakan terpisah.

## Kontrak penyimpanan

- Kunci baru revo:industry-3:progress:v4; version=4, bukan migrasi save 2.0 ke 3.0. Tidak ada schema legacy 3.0 yang perlu dikonversi.
- Prasyarat, skor, stage dan completion dihitung dari bukti, bukan flag serialisasi.
- evidenceRevision dan automation-reflection-draft-1 mengikat hasil pada bukti/revisi konten. Reset hulu mencabut draft/result.
- Batas raw 64 KiB; JSON rusak/versi depan tidak ditimpa otomatis. Candidate normalisasi menjadi read-only sampai konfirmasi repair.
- Gagal baca/tulis/readback memberi peringatan. Sesi dapat berjalan tanpa jaminan persisten. Peringatan memakai baris layout sendiri agar header tidak tertutup.
- Perubahan storage tab lain membekukan mutasi; reload diperlukan. Compare-before-write/readback mendeteksi konflik, bukan CAS atomik. Race yang sangat berdekatan tetap mungkin.
- Reset menulis progres kosong hanya pada kunci 3.0. Kunci 1.0, legacy 2.0 dan V4 2.0 tidak dibaca/disalin/dihapus oleh domain 3.0.

## Waktu, resource dan keterbatasan

Model berjalan lewat clock terlihat, terpisah dari render 3D. Clock mengakumulasi langkah penuh pada FPS rendah; tidak membuang delta per frame. Jeda, hidden tab, pagehide dan unmount menghentikan trial; kembali ke halaman memerlukan Run baru. Clock bersama membatasi gap tugas terlihat sampai 5 detik sebagai perlindungan stall ekstrem; bukan jaminan real-time di semua perangkat. Rendering demand, tanpa bayangan/postprocessing, DPR dibatasi; jalur software memakai 0,8.

Tidak ada audio baru 3.0: tidak dibuat graph atau oscillator baru. Kebijakan pause audio era 1.0 tetap berlaku ketika meninggalkan rutenya. Timer dan listener milik trial dibersihkan pada unmount, tekstur penanda di-dispose dan resource scene mengikuti lifecycle R3F. Tes lifecycle dan kondisi terukur tidak menggantikan profiling heap/GPU panjang di perangkat sekolah.

Feedback posisi pada model ini dipakai untuk observasi/perbandingan, bukan pengendali keselamatan tertutup atau PID. Tidak menghitung arus, daya nyata, latensi scan vendor, beban, panas, gaya atau failure mode industri lengkap. Semua geometri baru ditulis di source dengan primitive proyek; tidak menambah aset berlisensi pihak ketiga, telemetry, backend, authentication atau database.

## Integrasi dan regresi

Menu mengaktifkan 3.0 dengan briefingHref, menambah resume dan ringkasan progres 3.0; 4.0 tetap tidak punya rute playable. Dua tes menu/journey lama hanya diadaptasi pada ekspektasi ketersediaan 3.0: sebelumnya terkunci, kini playable. Assertion 4.0 terkunci dan assertion perilaku 1.0/2.0 dipertahankan. Config menambah satu file browser baru. Tidak mengubah bank soal, fisika, model penyimpanan atau layout internal era 1.0/2.0.

Referensi dan matriks C-01–C-10: [spesifikasi](REVO-009C-SPECIFICATION.md). [Panduan demo](REVO-009C-USER-GUIDE.md), [form guru kosong](REVO-009C-TEACHER-REVIEW.md), [checkpoint](REVO-CHECKPOINT.md). Pengujian aktual dan failure/rerun tidak boleh disimpulkan hanya dari dokumen implementasi ini.
