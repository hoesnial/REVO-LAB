# Risk register

Skala likelihood (L) dan impact (I): 1 rendah–5 tinggi. Severity: L×I ≥15 tinggi, 8–14 sedang, ≤7 rendah. Residual dinilai setelah kontrol, untuk lab sintetis. Pemilik keputusan: tim proyek/dosen; penerimaan di bawah bukan persetujuan produksi.

| ID | Risiko / ancaman | L/I/severity awal | Mitigasi aktual | Residual | Status / tindak lanjut |
|---|---|---|---|---|---|
| R01 S1 | Spoof/token atau callback substitution | 4/5 tinggi | OIDC trusted lib, S256, state+nonce one-use, signed token validation | 1/5 rendah | MITIGATED; tes negatif issuer/aud/exp/nonce/signature/state |
| R02 T1/I1/E1 | IDOR/lintas kelas/role escalation | 4/5 tinggi | Server policy deny-default, owner binding, attribute scopes, revoke | 1/5 rendah | MITIGATED; unit/integration/browser |
| R03 S2/T3 | Session theft/CSRF | 4/4 tinggi | Secure cookie, opaque/hash/encryption, idle+absolute expiry, Origin+CSRF | 2/4 sedang | MITIGATED; kompromi perangkat/XSS masih mungkin |
| R04 T2/I2 | Copy DB/ubah ciphertext atau metadata | 3/5 tinggi | GCM AAD, key di luar Git, 0700/0600 filesystem | 2/4 sedang | MITIGATED lab; secret manager+key rotation produksi PENDING |
| R05 R1/T2 | Modifikasi audit / rollback ekor | 3/4 sedang | HMAC chain + monitor verified/head; transaksi mutation/audit | 2/4 sedang | PARTIAL: operator simpan checkpoint eksternal; WORM/remote collector PENDING |
| R06 D1 | Flood API/audit growth/disk exhaustion | 4/4 tinggi | Loopback, per-global/per-actor fixed limits, input caps | 3/3 sedang | PARTIAL: reverse proxy quota, retention/rotasi/alert produksi PENDING |
| R07 E2 | Framework/dependency rentan | 4/5 tinggi | Next 16.5.0, lockfile, audit 0, CI SCA/SAST | 2/4 sedang | MITIGATED saat scan; CVE baru memerlukan review rutin |
| R08 I2 | Secret masuk Git/log/artifact | 3/5 tinggi | ignore runtime, scanner source+history, callback log suppression, no token browser | 1/5 rendah | MITIGATED; jangan unggah trace login meskipun akun dummy |
| R09 T1 | localStorage diubah dianggap nilai sah | 5/4 tinggi | Game tetap untrusted; portal eksplisit self-report tanpa nilai otomatis | 2/3 rendah | ACCEPTED untuk belajar; bukan sistem sertifikasi/ujian high-stakes |
| R10 S1 | IdP lab/session adapter tidak tahan restart | 3/3 sedang | Library standar, HTTPS, password scrypt, memory hanya lab | 1/2 rendah lab | ACCEPTED lab; IdP institusi/persistent adapter wajib produksi |
| R11 I2 | XSS di seluruh aplikasi publik | 3/4 sedang | React encoding, typed/validated input; CSP baseline object/frame/base/form | 2/4 sedang | PARTIAL: CSP belum script-src nonce; jangan klaim CSP XSS lengkap |
| R12 operational | HTTP→HTTPS origin membuat save lama tidak tampak | 3/2 rendah | Tidak memodifikasi save; jelaskan browser memisahkan origin | 1/2 rendah | ACCEPTED lab; HTTP lama tetap ada, jangan ekspor data siswa sembarang |
| R13 operational | CI belum dieksekusi remote | 2/3 rendah | Workflow disiapkan; komponen diuji lokal | 2/3 rendah | PENDING sampai push diotorisasi dan workflow benar-benar jalan |
| R14 governance | Peer exercise/video/izin sekolah belum ada | 3/4 sedang | ROE, data sintetis, approval gate dan template | 2/3 rendah lab | PENDING; tidak boleh dilabeli hasil evaluasi nyata |

Temuan yang benar-benar terjadi selama implementasi: tag-length GCM belum eksplisit (sedang, diperbaiki/retest); konfigurasi TLS/claim/CSP lab menghalangi login (fungsi terblokir, diperbaiki); atribut pagination menu hilang pada baseline (usability sedang, perbaikan markup satu atribut). Detail log dan bukti final ada di SECURITY_TEST_REPORT.md. Tidak ada exploit test pada target eksternal.
