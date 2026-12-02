# REVO-009D — Arsitektur dan batas model

**DRAFT — PENDING TEACHER VALIDATION.**

## Arsitektur simulasi

App Router merender demo dari `src/app/revo-lab/industry-4-demo/`. Rute dasar mengarah ke Briefing. Layout memasang `SmartProgressProvider` dan `SmartStorageBoundary` untuk keenam layar. Prasyarat layar dihitung dari bukti sebelumnya. Pengamatan tahap eksperimen memakai state aktif di halaman, sementara progres menyimpan hanya observasi yang diterima.

`simulation.ts` menjalankan transisi deterministik setiap 50 ms waktu simulasi. Clock bersama menghitung langkah dari waktu yang terlihat. React Three Fiber menggambar keadaan model yang sama saat diperlukan. Motor, benda kerja dan aktuator mengambil posisi dari model fisik. Monitor 3D serta panel telemetri mengambil snapshot valid. Orbit, tombol kamera dan fallback diagram merupakan lapisan presentasi.

```mermaid
flowchart LR
  C[Controller lokal] --> M[Motor, konveyor, aktuator]
  M --> S[Sensor suhu dan getaran]
  S --> V{Sampel valid?}
  V -->|Ya, jalur tersedia| G[Gateway dan jaringan virtual]
  V -->|Tidak| R[Counter paket ditolak]
  G -->|Terkirim| D[Snapshot valid dan usia data]
  G -->|Gagal dikirim| L[Counter paket tidak terkirim]
  D --> A[Aturan pemeliharaan dan tampilan]
  D --> E[Observasi terminal]
  M --> E
  E --> P[Progres 4.0]
```

Paket dijadwalkan setiap 20 langkah atau 1,00 s model. Snapshot berstatus stale ketika usianya lebih dari 40 langkah atau 2,00 s model. Putusnya jalur dan data invalid tidak menggantikan snapshot. Pemulihan mengaktifkan kembali jalur, lalu dashboard menunggu paket valid yang berikutnya. Peringatan menggunakan suhu ≥ 60 °C model atau getaran ≥ 5 unit model dari snapshot valid.

## Inventaris

| Komponen | Peran di model |
| --- | --- |
| Catu daya | Energi fisik untuk peralatan |
| Sensor industri | Sampel suhu, getaran dan keadaan mesin |
| Edge controller | Kendali lokal dan persiapan sampel |
| IIoT gateway | Penghubung data ke jaringan |
| Jaringan virtual | Jalur paket ke monitoring |
| Motor produksi | Penggerak lini |
| Konveyor produksi | Aliran benda kerja |
| Aktuator lini | Tindakan mekanis mengikuti siklus lokal |
| Dashboard monitoring | Snapshot valid terakhir dan usia datanya |
| Pemantauan kondisi | Evaluasi dua ambang ilustratif |

Sasaran kognitif dan keenam skenario D-EXP-01–06 tercatat dalam [spesifikasi](REVO-009D-SPECIFICATION.md). Refleksi memakai enam soal formatif dengan feedback per respons, pengiriman hasil dan pengulangan. Skor disajikan bersama penyelesaian aktivitas. [Panduan demo](USER-GUIDE.md) dan [lembar review guru](TEACHER-REVIEW.md) mendampingi materi.

## Batas interpretasi

Simulasi berjalan secara lokal dan tidak mengumpulkan identitas siswa. Suhu, getaran, kegagalan motor, siklus aktuator dan produksi adalah asumsi model pembelajaran. Protokol industri, hardware, AI, layanan akun dan sinkronisasi lintas perangkat berada di luar prototipe. Waktu simulasi terukur secara diskrit dan perangkat yang sibuk dapat menampilkan langkah dengan jeda. Diagram dan daftar menjalankan peran materi ketika WebGL tidak tersedia.

Simpan lokal dapat diedit oleh pemilik browser. Konflik antartab dideteksi dengan perbandingan sebelum menulis, pembacaan kembali dan event storage. Operasi sembarang tab masih tidak memiliki jaminan transaksi atomik. Gunakan hasil untuk demonstrasi formatif. Validasi guru, studi siswa, efektivitas belajar dan kelayakan jurnal tetap memerlukan bukti yang terpisah.

Desain mengambil konteks pemisahan kebutuhan kendali dan ketersediaan dari [NIST SP 800-82r3](https://csrc.nist.gov/pubs/sp/800/82/r3/final) dan integrasi informasi manufaktur dari [program Smart Manufacturing NIST](https://www.nist.gov/programs-projects/smart-manufacturing-systems-design-and-analysis-program).
