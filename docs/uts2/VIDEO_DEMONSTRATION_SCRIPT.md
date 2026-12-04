# Skrip demonstrasi UTS 2

Status rekaman: **PENDING**. Screenshot dalam evidence berasal dari aplikasi aktual; bukan video atau feedback peserta. Durasi sasaran 8–10 menit; tidak ada nama sekolah/siswa nyata pada data layar.

| Waktu | Tampilan / narasi / bukti |
|---|---|
| 0:00–1:00 | Judul REVO, baseline8645fbb dan branch UTS. Jelaskan empat game tetap publik dan localStorage bukan nilai terverifikasi. Buka menu dan resume satu era tanpa menghapus save lain. |
| 1:00–2:00 | DFD STRIDE dan risk register. Tunjukkan boundary browser, server policy, IdP, DB/key. Pilih contoh spoofing, IDOR dan repudiation; sebut mitigasi beserta residual. |
| 2:00–3:00 | Login student-a melalui IdP HTTPS. Jelaskan Code+S256 PKCE, state/nonce, validasi issuer/aud/signature/expiry. Jangan menampilkan password, token, tab Network sensitif atau file env. |
| 3:00–4:00 | Kirim catatan sintetis industri2. Tunjukkan label self-report. Dalam sesi terpisah student-b/teacher-other, akses catatan di luar hak ditolak (pakai hasil automated test atau UI/API demo yang disepakati ROE). |
| 4:00–5:00 | Teacher-a melihat kelasnya dan memberi tinjauan. Tunjukkan siswa dapat membaca tinjauan tanpa mengubah penilaian game. |
| 5:00–6:00 | Admin mengubah assignment akun dummy lain; sesi target tidak berlaku lagi. Jangan mengubah akses diri sendiri atau memperagakan pada data nyata. |
| 6:00–7:00 | Auditor melihat audit action/actor/outcome/correlation dan hash chain verified. Jelaskan GCM dan AAD; demonstrasi tamper melalui unit test temp, bukan merusak DB demo. Batas truncation tanpa checkpoint eksternal disebutkan. |
| 7:00–8:00 | Tampilkan hasil aktual unit/build/SAST/SCA/Gitleaks/passive check dan regresi. Bedakan tes lokal lulus dengan CI remote yang belum dijalankan. |
| 8:00–9:00 | ROE dan rencana pertukaran peran dengan kelompok lain. Sebut kegiatan mitra/video belum terjadi; jangan memasukkan skor palsu. |
| 9:00–10:00 | Logout dan kembali ke game. Sebut batas produksi: IdP institusi, secret manager, audit remote/retention, review dosen dan data governance. |

## Checklist sebelum rekam

- [ ] Persetujuan dosen/peserta dan jadwal nyata tersedia.
- [ ] Browser/proyektor hanya menampilkan data sintetis; password manager, env, credentials.json dan trace tertutup.
- [ ] npm run security:lab aktif; CA lab dipercaya sesuai kebijakan perangkat, bukan disable TLS global.
- [ ] Baca SECURITY_TEST_REPORT terbaru; jangan menarasikan pending sebagai PASS.
- [ ] Rekam commit/branch, bukti retest, checkpoint audit eksternal dan siapa menjalankan demo.
- [ ] Setelah video dibuat, tambahkan path/URL, tanggal, durasi, peserta, consent dan hash artefak. Sampai itu terjadi, tetap PENDING.

Screenshot aktual untuk slide: `evidence/student-desktop.png`, `teacher-desktop.png`, `admin-desktop.png`, `auditor-desktop.png`, `auditor-mobile.png`. File ini tidak membuktikan uji kelas atau kolaborasi eksternal.
