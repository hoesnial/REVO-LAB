# Secure coding dan dependency review

Review berdasarkan source aktual; tidak mengklaim pentest menyeluruh. Aplikasi TypeScript/React/Next, tanpa kode aplikasi Python. Python secure-coding N/A; Semgrep adalah alat audit eksternal, bukan penambahan modul Python aplikasi.

| Area | Implementasi dan pemeriksaan |
|---|---|
| Input | Zod strict schemas: role enum, cohort slug, industries1–4, panjang body/review, input byte16KiB bahkan tanpa Content-Length; field owner tambahan ditolak |
| Output | React text interpolation; tidak ada HTML mentah dari catatan; error generik dengan correlation ID, bukan exception |
| Auth/authorization | Trusted OIDC library, explicit RS256 signature checks, HTTPS issuer, per-request server policy, data ownership dan cohort+industry |
| Session/CSRF | Secure HttpOnly SameSite=Lax __Host cookie, server random/hash/encrypted state; exact Origin+CSRF setiap POST/PATCH termasuk logout |
| Database | node:sqlite prepared statements untuk semua input dinamis; tidak ada concatenation SQL dari input |
| Rate/body | Global1000/min, actor120/min, auth-start30/min; lab IdP login30/min, body4KiB; bukan DDoS control |
| Headers | nosniff, frame DENY, no-referrer, PermissionsPolicy, CSP base/object/frame/form baseline; HSTS1 hari saat security HTTPS dikonfigurasi |
| Secrets/logging | No token di browser/localStorage/log; callback query disembunyikan dari log dev; config fail closed; ignore runtime; source+Git history scan |
| CI | Least privilege contents:read, checkout tanpa persisted credential, pinned actions; npm ci/audit, tests/build, Semgrep, Gitleaks, isolated OIDC smoke |

## Upgrade Next.js

Baseline commit `8645fbb` meminta Next ^16.4.6; instalasi sebelumnya terdeteksi16.4.3 dan startup merekomendasikan pembaruan security. Perintah `next upgrade --agent=security` sudah diminta pengguna pada sesi sebelumnya; hasil Next16.5.0 dan lockfile dipertahankan dalam commit awal UTS. Runtime/build final memverifikasi16.5.0. React/Next/R3F dependency tidak direkayasa ulang. SCA npm audit pada lockfile sekarang menghasilkan nol advisory saat pemeriksaan; ini tidak membuktikan semua versi lama pasti rentan atau setiap CVE historis berlaku pada baseline. Tidak ada advisory spesifik 16.4.3 yang dapat dipastikan hanya dari pesan startup; jangan membuat CVE fiktif.

Rujukan vendor [Next security update](https://nextjs.org/blog/security-update-2025-12-11) memberi konteks kelas risiko RSC, bukan bukti bahwa baseline modern terkena advisory tersebut. Local Next guides route handlers dan logging dibaca sebelum menulis kode. Block AGENTS yang dibuat Next dev dipertahankan.

## Temuan review dan remediasi

- SAST Semgrep awal: `gcm-no-tag-length` di decrypt. Severity sedang; tambah authTagLength16 di cipher/decipher, reject IV/tag length salah, test tamper/wrong-key/AAD. Retest nol temuan.
- Review manual: AAD awal hanya mengikat ID; diperkuat dengan owner/cohort/industry untuk menolak perubahan metadata database. Test khusus ditambahkan.
- Login lab: CA Next child process, Origin:null akibat referrer policy form, CSP redirect IdP, custom ID-token claims. Perbaikan terarah tanpa menurunkan validasi TLS atau menerima Origin:null.
- Regresi menu: CSS baseline memerlukan data-card-page, markup baseline tidak menyediakannya. Tambah atribut index/2 saja; tidak mengubah assertion, game mechanics atau persistence.

## Batas dan follow-up

CSP belum script-src nonce, audit belum remote/WORM/retention, encrypted columns bukan full-disk encryption, key rotation perlu prosedur manual, single SQLite process belum skala multi-replica. Cookie/session hardening tidak melindungi perangkat yang sudah dikuasai. SAST community rules dan npm registry dapat berubah; versi tool dan output disimpan. Remote CI belum dijalankan karena tidak ada izin push. Data nyata/produksi memerlukan gate di risk register.
