# Panduan Red Team / Blue Team — PENDING pelaksanaan eksternal

Dokumen ini rencana latihan defensif. Belum ada kolaborasi antarkelompok, izin dosen tertulis, rekaman, atau hasil pentest kelompok lain. Jangan mengisi hasil seolah kegiatan telah terjadi.

## Scope / Rules of Engagement

| Elemen | Ketentuan |
|---|---|
| Pemilik / pemberi izin | Dosen dan penanggung jawab perangkat; nama/tanda tangan/tanggal PENDING |
| Peserta / kelompok mitra | PENDING persetujuan dan penetapan |
| Waktu | Jadwal mulai/akhir dan kontak darurat ditetapkan sebelum latihan |
| Target | Hanya REVO lab pada HTTPS localhost3001, IdP localhost3443 dan SQLite sintetis pada mesin pemilik |
| Data/akun | Akun dummy hasil security:setup; catatan fiktif; tidak ada nama/NIS/email/data siswa nyata |
| Boleh | Review policy/source; browser normal; unit/integration/Playwright yang tersedia; pemeriksaan headers/TLS; akses negatif terbatas memakai akun dummy |
| Dilarang | Target sekolah/internet/akun pribadi, phishing, malware, persistence, credential harvesting, brute force, load/DDoS, destructive deletion, mengubah nilai/progres pengguna, scanning jaringan |
| Volume | Sequential; pakai test suite yang disepakati; jangan menaikkan rate limit atau concurrency tanpa review pemilik |
| Stop | Data nyata terlihat, layanan tidak stabil, disk hampir penuh, scope tidak jelas, pemilik/dosen meminta berhenti |
| Bukti | Correlation ID, waktu, endpoint tanpa token/query, expected/actual dan screenshot tersanitasi; kredensial/trace login tetap lokal |

Loopback tidak dapat diakses kelompok lain dari jaringan. Lakukan di perangkat lab bersama atau review layar dengan izin; jangan membuka bind 0.0.0.0, port forwarding atau tunnel sebagai langkah otomatis. Bila dosen meminta jaringan lab, buat ROE dan konfigurasi TLS/network baru yang terpisah.

## Persiapan dan handover

1. Blue memeriksa branch/commit, menjalankan setup/run lab dan scanner. Simpan checkpoint audit head di catatan eksternal yang hanya dapat diedit petugas.
2. Bagikan kredensial dummy hanya kepada peserta yang memerlukan role; jangan kirim file lab.json/secret ke mitra. Buka sesi browser terpisah per role.
3. Kedua tim menyetujui ROE, data fiktif, waktu, aturan stop dan lokasi bukti. Tanpa persetujuan, hanya demonstrasi internal.
4. Red mengevaluasi daftar kontrol di bawah memakai skenario non-destruktif. Blue memonitor audit/correlation dan kesehatan layanan.
5. Hentikan, tukar peran secara eksplisit, catat siapa evaluator/pemilik. Jangan berbagi sesi admin dengan peserta lain.
6. Setelah exercise: revoke sesi, rotasi/rebuat dummy credentials bila dibagikan, kumpulkan hasil, remediasi terpisah, retest kasus yang sama. Jangan menghapus bukti insiden.

## Checklist evaluasi

- [ ] Anonymous tidak dapat membaca notes/audit.
- [ ] Student-a tidak membaca catatan student-b atau cohort lain.
- [ ] Teacher-a hanya meninjau demo-a dan industri assignment.
- [ ] Industri tidak ditugaskan ditolak walaupun request dibuat langsung.
- [ ] Student/teacher tidak dapat PATCH access; admin tidak membaca notes/audit.
- [ ] Mutation tanpa CSRF/Origin sah ditolak dan tercatat.
- [ ] Logout serta perubahan akses mencabut sesi target.
- [ ] Cookie Secure/HttpOnly/Lax; tidak ada token browser storage.
- [ ] Catatan disimpan terenkripsi; uji tamper hanya pada database temp unit test.
- [ ] Auditor melihat chain verified dan kejadian denied, tanpa isi catatan/password/token.
- [ ] Game empat era dan reset lintas era tetap benar.
- [ ] Rate/body limit diuji hanya lewat unit test terkendali; bukan flood layanan.

## Template vulnerability assessment / penetration test terbatas

ID | evaluator | tanggal/commit | scope/otorisasi | asset | threat ID | langkah minimal dengan fixture sintetis | expected | actual | severity L×I | bukti/correlation | dampak | mitigasi | pemilik | target perbaikan | hasil retest | status.

Isi awal semua hasil: PENDING. Bedakan kelemahan desain, bug implementasi, batas lab yang diterima, dan false positive scanner. Jangan mengklaim “aman dari semua serangan” berdasarkan tes negatif terbatas.

## Template incident report

Incident ID; waktu deteksi UTC/WIB; pelapor; scope; sistem/commit; indikator tanpa secret; data yang mungkin terdampak; correlation ID dan head audit sebelum/sesudah; timeline; tindakan containment; otorisasi tindakan; pemulihan; akar masalah; remediasi; hasil retest; pemilik tindak lanjut; persetujuan penutupan.

Jika indikasi data nyata: hentikan aktivitas, batasi akses, hubungi dosen/pemilik, simpan bukti tersanitasi. Jangan mengunduh/mendistribusikan data yang tidak diperlukan. Semua komunikasi, consent, rotasi peran dan rekaman latihan eksternal tetap PENDING sampai dilaksanakan.
