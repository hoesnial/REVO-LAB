# Enkripsi dan audit trail

## Klasifikasi penyimpanan

| Data | Penyimpanan / perlindungan |
|---|---|
| Progres empat game | localStorage existing; tidak diubah, tidak terpercaya sebagai nilai server |
| Isi catatan dan review guru | SQLite AES-256-GCM, nonce acak 12 byte, tag16 byte; AAD mencakup ID/pemilik/cohort/industri |
| Principal sesi dan CSRF | Payload AES-GCM; key session lookup SHA256 dari opaque cookie acak |
| Verifier/nonce/state transaksi login | AES-GCM, single-use dan expiry5 menit |
| Override hak akses | AES-GCM, AAD subject; sesi target dicabut |
| Metadata catatan (subject pseudonim, cohort, industri, waktu) | Plaintext untuk filtering SQL; AAD mengikat metadata akses; bukan enkripsi seluruh database |
| Audit | Metadata pseudonim, tidak berisi payload catatan/password/token; HMAC-SHA256 berantai |
| Password | Tidak dikelola REVO app. Lab IdP menyimpan scrypt N32768/r8/p1, salt acak, output64 byte; password dummy acak disimpan terpisah untuk operator lab |
| Secret/signing key | `.env.security.local` dan `.local/uts2/lab.json`, ignored Git, izin privat; bukan secret manager produksi |

Source kanonis `crypto.ts` dan `store.ts`, bukan algoritma kriptografi buatan sendiri. Node crypto menangani AES/scrypt/HMAC; openid-client/oidc-provider menangani protokol. TLS server+issuer dengan CA lab sendiri. DB menggunakan prepared statements, directory0700 dan DB0600; key dan DB tidak ikut commit atau evidence.

## Audit

Setiap entry memuat actor ID, role, action, resource, timestamp UTC, outcome, correlation ID buatan server, dan cohort. Mutation catatan/review/akses beserta audit berada dalam transaksi SQLite. Login sukses/gagal, logout, akses audit, dan request ditolak dicatat. Tidak memasukkan body, credential, token, stack exception atau query string callback. Request callback tidak masuk access log Next dev; kegagalan protokol hanya mencatat category+correlation.

Rantai: HMAC(keyAudit, previousHash || serializedEvent). Key HMAC terpisah dari key AES; key yang sama ditolak konfigurasi. Auditor membaca hasil setelah verifikasi semua rantai; jika gagal, API memberi SERVICE_ERROR dan tidak mengklaim verified. UI menampilkan 200 entry terakhir dan kepala/checkpoint.

Ini append-only di tingkat API, bukan bukti WORM atau non-repudiation legal. Operator DB/host dapat menghapus tail atau me-rollback DB dan key bersama. Simpan head audit di sistem lain sebelum/sesudah exercise dan cocokkan; remote append-only collector/retention otomatis belum diimplementasikan. Tidak ada endpoint hapus/edit audit.

## Operasi kunci, backup, incident

1. Setup menghasilkan key AES/HMAC random independen; aplikasi fail closed jika konfigurasi tidak valid. Game publik tetap tersedia.
2. Backup DB terenkripsi **bersama** konfigurasi kunci di penyimpanan akses terbatas terpisah. Hilang key berarti isi catatan tidak bisa dipulihkan. Jangan memasukkan backup ke Git/video.
3. Sebelum rotasi: hentikan portal, backup, uji pemulihan di copy sintetis, decrypt/re-encrypt offline dengan key baru dan AAD sama, perbarui secret, revoke seluruh sesi/transaksi. Tool migrasi rotasi otomatis belum dibuat; jangan sekadar mengganti key pada database berisi data.
4. Bila key bocor: stop lab, cabut client credential/signing key, arsip bukti terbatas, buat ulang akun/key sintetis, retest; untuk data nyata perlukan penilaian insiden institusi.

Bukti: tests `uses random IVs`, `authenticates note ownership`, `keeps note content encrypted on disk`, `detects edits to audit records`, lifecycle; screenshot `evidence/auditor-desktop.png`. Nilai key/password tidak pernah menjadi bukti yang dipublikasikan.
