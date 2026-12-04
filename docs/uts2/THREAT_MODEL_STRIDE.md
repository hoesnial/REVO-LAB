# Threat model STRIDE — implementasi aktual

Lingkup: game publik empat era + portal kelas UTS opsional. Data siswa nyata tidak digunakan. Baseline tidak memiliki user/role server; empat role berikut adalah tambahan UTS. Guru/dosen pemilik materi dan operator lab bukan otomatis admin aplikasi.

## Aktor, aset dan entry point

| Aktor | Kemampuan / batas |
|---|---|
| Pengunjung/pelajar lokal | Semua game publik; hanya progres browser sendiri, bukan nilai server |
| Siswa terautentikasi | Membuat/membaca catatan sendiri pada kelas dan industri yang ditugaskan |
| Guru terautentikasi | Membaca dan meninjau catatan kelas/industri penugasannya |
| Admin terautentikasi | Mengubah atribut akses akun lain, mencabut sesi; tidak membaca isi catatan atau audit |
| Auditor terautentikasi | Membaca audit global pseudonim, tidak membaca isi catatan atau mengubah hak akses |
| Operator lab / IdP | Memegang konfigurasi, CA dan kunci; di luar boundary privilege aplikasi |
| Penyerang anonim / akun terbatas | Input browser tidak terpercaya; dapat memanggil API langsung |

Aset: source dan dependency; integritas alur belajar; progres lokal; catatan/tinjauan; atribut izin; opaque session/CSRF/PKCE/nonce; kunci AES/HMAC/IdP; audit dan checkpoint; kapasitas proses/disk. Entry point: UI/URL, localStorage, route API GET/POST/PATCH, callback OIDC, form login IdP, konfigurasi env, SQLite, dependency/CI. Tidak ada upload file, backend nilai, multi-organisasi komersial atau password aplikasi.

## DFD dan trust boundary

```mermaid
flowchart LR
  subgraph U[TB1 — perangkat pengguna tidak dipercaya]
    P[Pelajar / guru / admin / auditor]
    B[Browser portal]
    G[Game empat era]
    L[(localStorage progres)]
    P --> B
    P --> G
    G <--> L
  end
  subgraph A[TB2 — REVO Node server]
    R[API security: validasi + policy + CSRF + rate limit]
    O[openid-client: Code S256 PKCE / OIDC]
    D[(SQLite: metadata + catatan/sesi/akses terenkripsi)]
    T[(Audit append-only via API + HMAC chain)]
    R <--> D
    R --> T
    R <--> O
  end
  subgraph I[TB3 — penyedia identitas terpisah]
    ID[oidc-provider HTTPS loopback lab]
    AC[(Akun sintetis scrypt + RSA signing key)]
    ID <--> AC
  end
  subgraph H[TB4 — operator / filesystem / CI]
    K[Kunci env di luar Git]
    C[Lockfile + CI checks]
  end
  B <-->|HTTPS + opaque HttpOnly cookie| R
  B <-->|Login + state + nonce + PKCE challenge| ID
  O <-->|HTTPS discovery / code exchange / JWKS signature validation| ID
  K --> R
  K --> ID
  C --> R
```

Tidak ada flow game localStorage → otorisasi atau nilai terpercaya server. Catatan dikirim eksplisit oleh siswa dan ditandai self-report. Cohort dan industri adalah boundary resource portal; bukan pembatas akses game publik.

## Ancaman dan kontrol

| ID / STRIDE | Skenario konkret | Kontrol aktual | Bukti |
|---|---|---|---|
| S1 Spoofing | Akun/claim dipalsukan atau login callback ditukar | Library Code+S256 PKCE; state/nonce single-use 5 menit; issuer/aud/exp/RS256/JWKS; mapping ketat | revo-oidc.test.ts; real PKCE browser |
| S2 Spoofing | Cookie sesi dicuri/dipakai sesudah logout | Secure/HttpOnly/Lax/__Host; opaque random 256 bit, hash DB, expiry/idleness, revoke | session lifecycle + browser cookies/logout |
| T1 Tampering | Owner/cohort/role dari body browser, IDOR | Strict schema; owner dari sesi; policy setiap endpoint; resource attributes | route-handler integration + lint; browser boundaries |
| T2 Tampering | Ciphertext/metadata catatan atau audit diedit | AES256GCM IV96/tag128, AAD resource+owner+kelas+industri; audit HMAC chain | encryption/audit tests; scan Semgrep |
| T3 Tampering | Situs asing mengirim perubahan dengan cookie korban | Exact Origin + synchronizer CSRF per session + Lax + JSON | CSRF/cross-origin integration dan browser |
| R1 Repudiation | Pengguna menyangkal login/perubahan/penolakan | Audit actor/role/action/resource/time/outcome/correlation; perubahan+audit transaksi | audit required fields + monitoring actual |
| I1 Disclosure | Siswa/guru membaca kelas lain; admin melihat isi | RBAC+ABAC+ownership; 404 untuk ID asing; auditor tanpa isi catatan; SQL filter sebelum decrypt | policy matrix 20 combinations + negatives; browser |
| I2 Disclosure | SQL/error/log/HTML membocorkan data | Prepared queries, generic errors, React text encoding, no-store/no-referrer, callback log suppression, secrets ignored | stored-string/query test; browser escaped HTML; passive HTTP |
| D1 DoS | Login/API/body dibanjiri | Fixed window SQLite global+actor; body limit 16KiB; IdP 4KiB + login limit; loopback | rate/body tests; lab config review |
| E1 Elevation | Siswa mengubah role; admin self-change | Deny default; trusted issuer mapping; admin-only endpoint; self-change denied; target sessions revoked | policy/route/browser admin tests |
| E2 Elevation | Dependency/CI supply chain | Lockfile, Next upgrade, SCA/SAST/secret scan, CI read-only token, pinned actions | npm-audit.json; workflow review |

## Batas perlindungan

Operator dengan akses proses/kunci dapat mendekripsi data. HMAC chain bukan WORM: truncation ekor/rollback seluruh DB hanya terdeteksi jika kepala dibandingkan dengan checkpoint yang disimpan di luar host. Rate limit bukan perlindungan DDoS dan audit belum memiliki rotasi otomatis. IdP lab memakai adapter in-memory. Risiko residual, keputusan penerimaan dan gate produksi ada di RISK_REGISTER.md. Tidak menyatakan sistem siap data sekolah nyata.

Rujukan primer: [OIDC Core](https://openid.net/specs/openid-connect-core-1_0.html), [PKCE RFC7636](https://www.rfc-editor.org/rfc/rfc7636), [OAuth security BCP RFC9700](https://www.rfc-editor.org/rfc/rfc9700), [openid-client](https://github.com/panva/openid-client), [oidc-provider](https://github.com/panva/node-oidc-provider), [Node crypto](https://nodejs.org/api/crypto.html).
