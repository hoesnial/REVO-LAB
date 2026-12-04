# OAuth 2.0 / OpenID Connect

Source: `src/lib/security/oidc.ts`, `http.ts`, `store.ts`, route API security; lab `scripts/security/{setup-lab,idp,run-lab}.mjs`. Library runtime: openid-client 6.9.1. IdP lab: oidc-provider 9.16.0. Keycloak tidak wajib karena baseline tidak memiliki backend/IdP; integrasi issuer institusi dapat memakai interface OIDC yang sama dengan claim mapping berikut.

## Protokol

1. GET `/api/security/auth/login`: discovery ke issuer HTTPS tetap dari konfigurasi; bukan URL browser. Buat state, nonce, verifier acak; simpan transaksi terenkripsi server 5 menit dan cookie opaque __Host-revo-login. Redirect ke issuer, response_type=code, PKCE S256, scope `openid revo`, prompt=login. Claim role/cohort/industries/active diminta dalam ID token.
2. IdP autentikasi akun sintetis dengan password scrypt; consent otomatis hanya untuk client lab terdaftar. Redirect URI exact `https://localhost:3001/api/security/auth/callback`.
3. Callback mengambil/menghapus transaksi sekali pakai. openid-client menukar code server-to-server dan memvalidasi state, nonce, issuer, audience, expiry serta ID token required. `enableNonRepudiationChecks` secara eksplisit memvalidasi signature RS256 dari JWKS; TLS tetap diverifikasi. Role/atribut divalidasi schema ketat; tidak ada fallback role default.
4. Identitas valid dipetakan ke Principal; override admin diterapkan. Sesi lama direvoke, sesi baru random 32 byte disimpan hash+payload terenkripsi. Browser hanya mendapat cookie opaque, bukan access/ID token. Token langsung dibuang sesudah validasi; scope offline_access/refresh token tidak diminta.
5. Masa sesi minimum expiry ID token atau 8 jam; idle 30 menit. Lab ID token 1 jam. Sesudah expiry pengguna login ulang. POST logout dengan CSRF+Origin mencabut sesi server dan cookie. Ini logout aplikasi; sesi IdP tidak dihapus, namun login berikutnya selalu prompt login. Tidak mengklaim implementasi global single logout/backchannel logout.

```mermaid
sequenceDiagram
  participant B as Browser
  participant R as REVO server
  participant I as OIDC IdP
  B->>R: login
  R-->>B: opaque transaction cookie + authorization redirect
  B->>I: code request + S256 challenge + state + nonce
  I-->>B: login sintetis
  B->>I: credentials (HTTPS)
  I-->>B: callback code + state + issuer
  B->>R: callback (cookie transaksi)
  R->>I: code + verifier + confidential client auth
  I-->>R: tokens
  R->>I: JWKS (signature validation)
  R-->>B: rotated opaque Secure HttpOnly session
```

## Menjalankan lab

Prasyarat Node 24, npm, OpenSSL; port 3001/3443 kosong. Docker tidak diperlukan.

```bash
npm ci
npm run security:setup
npm run security:lab
```

Buka `https://localhost:3001/revo-lab/classroom`. Username/password acak tersedia hanya dalam `.local/uts2/credentials.json`. Jangan memproyeksikan file itu saat merekam video. CA `.local/uts2/ca.pem` berlaku 30 hari; setup tidak memasang trust ke OS. Browser interaktif perlu mempercayai CA lab yang dibuat sendiri sesuai kebijakan perangkat; jangan mengabaikan error sertifikat target lain. Next menerima key/cert/CA melalui flag HTTPS khusus dan Node mempercayai CA tambahan; tidak memakai NODE_TLS_REJECT_UNAUTHORIZED=0.

Game biasa tetap: `npm run dev -- --port 3001` → HTTP 127.0.0.1. Hentikan lab dulu agar port bebas. Browser memisahkan localStorage antara HTTP/HTTPS dan localhost/127.0.0.1; save HTTP lama tidak dihapus, tetapi tidak tampil pada origin lab baru. Gunakan data sintetis untuk lab, jangan memindahkan data siswa tanpa persetujuan.

## Konfigurasi institusi dan batas lab

`.env.example` hanya nama variabel. Inject issuer HTTPS, client ID+secret, origin exact, key AES/HMAC 32 byte terpisah, direktori writable privat dari secret manager. IdP harus menghasilkan signed claim `sub`, role enum, cohort slug, industries angka1–4, active boolean. Jangan izinkan pengguna mengedit claim ini. Aplikasi tidak menerima bearer token buatan klien sebagai sesi. Redirect terbuka/returnTo bebas tidak disediakan.

Adapter IdP lab in-memory; restart menghapus grant/session/code IdP, bukan SQLite portal. Lab login tidak dirancang untuk internet. Produksi membutuhkan IdP institusi, penyimpanan IdP persisten, lifecycle provisioning, MFA sesuai kebijakan, trusted TLS, rate/quota proxy dan key rotation. Test browser menggunakan ignoreHTTPSErrors hanya untuk browser lab; `security:passive` dan discovery server tetap memverifikasi CA/hostname. Uji issuer/aud/exp/nonce/signature/state memakai respon sintetis terkendali terhadap library sesungguhnya (`tests/revo-oidc.test.ts`).

Referensi: [openid-client documentation](https://github.com/panva/openid-client), [claims parameter OIDC](https://openid.net/specs/openid-connect-core-1_0.html#ClaimsParameter), [PKCE](https://www.rfc-editor.org/rfc/rfc7636).
