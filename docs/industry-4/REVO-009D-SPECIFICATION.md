# REVO-009D — Smart Factory Industri 4.0

2 Desember 2026. **DRAFT — PENDING TEACHER VALIDATION.** Dokumen desain dan penerimaan prototipe independen, bukan hasil pengujian atau persetujuan penggunaan kelas.

Baseline: commit `97365616751ede50a593f8c3edf193339bdd5c3d` pada `feat/revo-industry-3`. Workspace `D:\.codex\REVO-LAB-industry-4`, branch `feat/revo-industry-4`. Industri 3.0 sedang difinalisasi tim lain. Dua kegagalan menu baseline tetap menjadi tanggung jawab tim tersebut. Tidak mengubah source internal era 1.0–3.0, menu, registri era, routing bersama, atau schema save bersama. Tidak ada push/merge/deploy dalam mandat ini.

## Tujuan pembelajaran draf

1. Membedakan otomasi lokal 3.0 dari integrasi data dan pemantauan 4.0.
2. Menelusuri perangkat fisik → sensor → controller → gateway → dashboard.
3. Membedakan kondisi fisik aktual, paket yang dikirim, dan snapshot terakhir yang diterima.
4. Menjelaskan bahwa jaringan putus tidak selalu menghentikan kendali lokal.
5. Mengenali data sensor invalid dan alasan data itu tidak boleh memperbarui monitoring.
6. Menjelaskan gangguan mesin melalui keluaran fisik dan digital yang konsisten.
7. Menjelaskan peringatan pemeliharaan berdasarkan ambang model yang transparan, tanpa klaim prediksi AI.
8. Mengamati pemulihan komunikasi dan menunggu paket valid baru sebelum menyatakan data mutakhir.

Model adalah jaringan dan mesin virtual lokal. Tidak menghubungkan perangkat industri nyata, cloud, broker, backend, database atau akun siswa. Suhu/getaran dan produksi adalah besaran ilustratif yang dihitung deterministik; bukan hasil ukur industri atau model termodinamika tervalidasi. Aturan pemeliharaan bukan predictive maintenance berbasis AI. Referensi teknis dan batas penggunaan akhir dicatat pada laporan implementasi.

Referensi primer: [NIST SP800-82r3, keamanan Operational Technology](https://csrc.nist.gov/pubs/sp/800/82/r3/final) membahas sistem OT beserta kebutuhan keamanan dan ketersediaannya; prototype ini hanya memakai pemisahan kendali lokal dan monitoring sebagai skenario pembelajaran, bukan implementasi panduan keamanan industri lengkap. [Program Smart Manufacturing Systems Design and Analysis NIST](https://www.nist.gov/programs-projects/smart-manufacturing-systems-design-and-analysis-program) menjadi konteks untuk sistem manufaktur dan integrasi informasi. Jaringan/paket pada model bukan implementasi protokol MQTT atau broker nyata.

## Komponen dan interaksi

Sepuluh komponen: sumber daya, sensor industri, controller, gateway IIoT, jaringan virtual, motor, konveyor, aktuator, dashboard, dan pemantauan kondisi. Explore memiliki pemilihan mesh/daftar, sorotan, fungsi, hubungan, jalur data, orbit/putar/zoom/reset dan visited10/10. Alternatif DOM/diagram tetap menyediakan materi saat WebGL tidak tersedia.

Assembly memvalidasi delapan hubungan komponen/port berarah dan tiga cek konsep. Pilihan salah atau duplikat tidak menambah bukti. Pemasangan ini konseptual, bukan petunjuk instalasi listrik/jaringan perangkat nyata. Reset perakitan mencabut observasi dan refleksi turunannya.

```mermaid
flowchart LR
  B[Briefing demo] --> E[Explore10 komponen]
  E --> A[Assembly8 hubungan dan3 konsep]
  A --> X[Experiment6 observasi]
  X --> R[Reflection6 soal diperiksa]
  R --> C[Submit dan Level Completed]
```

```mermaid
flowchart LR
  P[Mesin fisik model] --> S[Sensor]
  S --> V[Validasi controller]
  V --> G[Gateway virtual]
  G --> N[Jaringan virtual]
  N --> D[Dashboard last-valid snapshot]
  N -. putus .-> ST[Data menjadi stale]
  BAD[Paket invalid] -. ditolak .-> V
  LC[Kendali lokal] --> P
```

## Kontrak eksperimen

Model memakai ticks50ms, terpisah dari FPS render. Paket dikirim periodik. Dashboard menyimpan snapshot valid terakhir; paket invalid/drop tidak memperbarui waktu sampel atau menyamarkan staleness. Seluruh skenario memiliki konfigurasi tetap agar observasi dapat diverifikasi terhadap model.

| ID | Kondisi dan hubungan sebab-akibat | Bukti penerimaan yang diperlukan |
| --- | --- | --- |
| D-EXP-01 | Normal: kontrol lokal, sensor, gateway dan komunikasi berfungsi | Produksi fisik bertambah; paket valid diterima; monitoring merepresentasikan snapshot beserta usia datanya |
| D-EXP-02 | Jaringan putus sementara kendali lokal tetap berjalan | Drop tercatat, produksi dapat terus bertambah, snapshot lama ditandai stale; tidak menyatakan mesin berhenti hanya karena monitoring terputus |
| D-EXP-03 | Data sensor tidak valid | Paket ditolak; counter validasi dan peringatan terlihat; last-valid snapshot/waktu tidak diperbarui oleh data invalid |
| D-EXP-04 | Gangguan mesin | Gerakan/produksi mengikuti kegagalan fisik; paket valid berikutnya menampilkan kondisi gangguan yang sesuai |
| D-EXP-05 | Kondisi melewati ambang ilustratif | Peringatan berasal dari aturan numerik eksplisit dan data valid, bukan angka acak atau AI |
| D-EXP-06 | Pemulihan setelah outage teramati | Pengguna menekan Pulihkan jaringan setelah gangguan; data baru mutakhir setelah paket valid berikutnya, bukan saat tombol ditekan |

Trial biasa berakhir setelah160 ticks model. Recovery baru dapat diminta mulai tick80 apabila stale sudah teramati, lalu perlu pengamatan pascapemulihan. Observasi memerlukan terminal trial serta validasi penuh input, state, jejak indikator dan waktu recovery. Kunjungan halaman/klik tombol saja tidak menambah observasi. `simulateSmartScenario` hanya helper fixture yang memanggil transisi model yang sama; screenshot berprasyarat fixture harus diberi label, terpisah dari walkthrough tanpa seed.

## Kontrak progres dan assessment

Entry independen: `/revo-lab/industry-4-demo/briefing`, `/explore`, `/assembly`, `/experiment`, `/reflection`, `/completed`. Provider dan kunci save hanya milik4.0. Unlock produksi di menu bersama tidak diubah; integrasi akhir **PENDING INTEGRATION** pada branch terpisah setelah persetujuan dan checkpoint final3.0 tersedia.

Pola penyimpanan mengikuti validasi V4 yang tersedia: bukti hulu menentukan prasyarat, completion/skor dihitung ulang, batas raw64KiB, JSON rusak/versi depan dipertahankan, candidate repair memerlukan persetujuan, dan konflik tab membekukan mutasi sampai reload. Compare-before-write/readback adalah deteksi konflik, bukan CAS atomik. Tidak mengarang progres4.0 untuk pengguna lama dan tidak menghapus key era lain.

Refleksi mempunyai enam soal dengan tiga opsi ber-ID stabil, feedback spesifik, pilih→check terkunci→next→submit. Draft/cursor/hasil valid dipulihkan setelah reload. Skor0–6 formatif terpisah completion; retry mempertahankan hasil lama sampai submit hasil terbaru. Revisi bank dan evidenceRevision mengikat hasil pada bukti. LocalStorage dapat dipalsukan dan bukan nilai akademik resmi.

## Requirement traceability dan test matrix

| Requirement | Acceptance criteria | Verifikasi direncanakan |
| --- | --- | --- |
| D-01 Briefing/Explore | Tujuan dan batas model;10 komponen; kamera/seleksi/jalur data/fallback | Browser alur penuh, keyboard, screenshot |
| D-02 Assembly |8 hubungan dan3 cek benar; salah/duplikat tidak menambah progres; reload/reset aman | Unit dan browser |
| D-03 Model/dashboard |6 skenario berbeda; kendali fisik dan telemetry memakai model yang sama; invalid/stale transparan | Unit deterministik, browser real trial |
| D-04 Evidence | Trial belum selesai, hasil diubah, atau recovery belum sah ditolak | Unit negatif dan browser tombol Catat |
| D-05 Reflection | Prasyarat6 observasi; draft/check/submit/retry; skor tidak menjadi syarat completion | Unit dan browser |
| D-06 Storage | Isolasi lintas era, read/write failure, invalid/future/oversize, repair consent, konflik tab | Unit dan browser |
| D-07 Lifecycle | Waktu terlihat tidak bergantung FPS, pause/hidden/page-exit tidak menimbun langkah, listener/timer dibersihkan | Unit fake host dan browser |
| D-08 Responsif/akses |1920×1080,1366×768,768,390,320; tidak overflow horizontal, panel/kontrol terjangkau, keyboard/fokus/dialog | Browser viewport dan screenshot aktual |
| D-09 Integrasi aman | Tidak mengubah file bersama atau era1–3; demo dapat berjalan mandiri; unlock produksi tetap | Git diff dan baseline smoke baca-saja |

Semua baris di atas adalah rencana penerimaan, **belum otomatis PASS**. Hasil eksekusi, failure dan rerun harus dicatat pada laporan pengujian aktual. Tidak menambahkan skip atau melemahkan assertion untuk menyembunyikan error. Perangkat sekolah, Firefox/Safari dan screen reader formal diberi NOT TESTED jika tidak tersedia.

## Definition of Done independen

Seluruh aktivitas Briefing→Completed dapat didemonstrasikan, unit/browser4.0/typecheck/lint/build/audit selesai, bukti aktual desktop/mobile tersedia, dokumentasi/form guru kosong/backup SHA/handoff tersedia. Hasil lama tetap dipertahankan. Kesiapan independen dibedakan dari penyelesaian integrasi seluruh aplikasi; belum boleh mengklaim seluruh regresi1.0–4.0 lulus sebelum integrasi akhir.
