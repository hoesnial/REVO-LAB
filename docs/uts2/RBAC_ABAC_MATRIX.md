# Matriks Actor–Role–Permission–Attribute

Implementasi kanonis: `src/lib/security/policy.ts`. Semua protected operation melewati `src/app/api/security/[...path]/route.ts`. Menyembunyikan form tidak memberikan perlindungan; tes memanggil API langsung.

| Actor / role | Permission | Atribut pengguna/resource/context wajib | Batas |
|---|---|---|---|
| Pengunjung / anonymous | Membuka game, portal login | Tidak ada | Semua API privat 401 |
| Pelajar / student | note:create | active; industry dalam assignment; cohort sama; owner=sub sesi; CSRF + Origin | Tidak boleh menyuplai owner/role pada input |
| Pelajar / student | note:read | active; owner=sub; cohort sama; industry assigned | Akun siswa lain tidak boleh membaca |
| Pengajar / teacher | note:read, note:review | active; cohort sama; industry assigned; review mutation perlu CSRF+Origin | Tidak dapat mengubah role; tidak dapat membuat laporan sebagai siswa |
| Pengelola / admin | access:manage | active; target bukan diri sendiri; schema atribut valid; CSRF+Origin | Tidak mendapat note:read atau audit:read secara implisit |
| Pemeriksa / auditor | audit:read | active; sesi valid | Cakupan audit global untuk lab; identitas pseudonim, tanpa isi catatan |
| Semua authenticated | session:read, auth:logout | opaque session valid; logout perlu CSRF+Origin | Hanya sesi sendiri |

Semua action di luar daftar ditolak. Cohort adalah isolasi kelas baru, bukan klaim bahwa REVO baseline memiliki tenant. Admin adalah control-plane tepercaya: dapat menugaskan role akun lain, termasuk admin; tidak ada delegasi antar siswa/guru. Penugasan hanya memakai subject ID dari issuer terkonfigurasi. Perubahan dicatat dan semua sesi target dicabut; login berikutnya memakai override terenkripsi. Perubahan claim langsung di IdP tidak segera mencabut sesi existing tanpa logout/expiry: gunakan endpoint admin untuk pencabutan segera.

## Akun lab yang dihasilkan

`student-a`, `student-b`: demo-a semua industri; `student-other`: demo-b; `student-limited`: demo-a industri 1 saja; `teacher-a`, `teacher-other`: kelas masing-masing; `admin`; `auditor`. Password acak disimpan lokal di `.local/uts2/credentials.json`, bukan di dokumen/repository. Semua subject sintetis. Tidak ada admin default hardcoded atau password bersama.

## Respons dan pengujian

401 tanpa sesi; 403 policy/CSRF; 404 ID catatan tak ada/tak berhak; 400 schema; 413 body besar; 415 non-JSON; 429 limit; 503 konfigurasi tidak tersedia; 500 kesalahan internal generik. Respons menyertakan correlation ID buatan server. Denial masuk audit tanpa payload rahasia.

`tests/revo-security.test.ts`: 20 kombinasi role/action, owner asing, kelas asing, industri asing, akun inactive, action tak dikenal, API langsung, strict body, self-change, revoke. `tests/revo-security.e2e.spec.ts`: login role nyata, IDOR negatif, review guru, pencabutan sesi, audit restriction. Tidak memakai role dari localStorage atau query parameter.
