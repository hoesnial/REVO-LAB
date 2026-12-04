# Hasil pengujian keamanan dan regresi

Tanggal: 4 Desember 2026, WIB. Lingkungan: macOS, Node24.21.0, Next16.5.0, local Chrome, Playwright, HTTPS loopback3001/3443, data sintetis. Tidak ada scan sekolah/host eksternal. Library OIDC menggunakan TLS dan signature validation; pengecualian trust browser hanya pada konfigurasi test lab.

## Hasil aktual

| Pemeriksaan | Perintah / bukti | Hasil |
|---|---|---|
| Typecheck | npm run typecheck; evidence/typecheck.txt | LULUS |
| Lint / review statis TS | npm run lint; evidence/lint.txt | LULUS |
| Production build | npm run build; evidence/build.txt | LULUS;28 static pages + dynamic security route |
| Local production smoke | next start port3002; evidence/production-smoke.json | 6halaman200 dan API tanpa konfigurasi503 sesuai fail-closed; bukan deployment |
| Seluruh Vitest | npm test; evidence/vitest.txt | **352/352**,16 file; termasuk45 test security/OIDC |
| OIDC/policy browser final | playwright.security config, revo-security.e2e; evidence/security-final.txt | **5/5**; semua role, boundaries, review, revoke, cookies/logout, escaped output, callback fail dan password salah tanpa sesi serta audit kegagalannya |
| Cross-era/menu retest | security-and-menu-final.txt | **6/6**, terdiri2 cross-era dan4 security sebelum penguatan expiry terakhir |
| Core gameplay regression | gameplay-regression-initial.txt + menu retest | Awal10/11; kasus menu diperbaiki lalu lulus tanpa perubahan assertion |
| Additional gameplay | additional-regression.txt + steam-retest.txt | Awal4/5; kasus steam diulang tanpa perubahan kode/assertion dan lulus17,4detik |
| SAST | Semgrep1.187.0, p/typescript+p/javascript, metrics off; semgrep.json | 74rules,183 source targets, **0 finding final**; temuan awal GCM diremediasi |
| SCA | npm audit --json; npm-audit.json | **0 advisory** saat scan lockfile; bukan jaminan bebas CVE masa depan |
| Secret source | Gitleaks8.30.1; scan-secrets.mjs; gitleaks.json | **0 leak** pada tracked+unignored text source; runtime secrets dikecualikan Git |
| Secret history | gitleaks git --redact; gitleaks-history.json | **0 leak** pada history yang dipindai; count commit berubah sesudah commit dokumentasi |
| Passive/non-destructive HTTP | NODE_EXTRA_CA_CERTS=CA npm run security:passive; passive-dast.json | **13/13**; TLS chain/hostname, headers, anonymous endpoints, no-store, unsupported method |
| Manual review | SECURE_CODING_REVIEW; source policy/crypto/API/config/workflow | Dilakukan; batas/residual tertulis, bukan audit independen |
| Remote CI/CD | .github/workflows/security.yml | **PENDING eksekusi remote**; tidak push |
| Peer Red/Blue / video | ROE dan skrip tersedia | **PENDING**, belum dilaksanakan |

## Cakupan regresi fungsional

16 kasus gameplay unik +5 security browser unik mempunyai hasil lulus pada eksekusi terakhir masing-masing. Bukan klaim seluruh suite Playwright proyek dijalankan. Rincian:

- Empat save coexist pada320px, pagination, resume, reset4.0 mempertahankan byte save1.0–3.0.
- Direct route tidak menciptakan prerequisite/progres fiktif.
- Industri1: eksplorasi dan reload; perakitan/cek pemahaman; eksperimen real production+transmisi T menuju refleksi; hasil aktual dan reload/reset.
- Industri2: empat observasi sebab-akibat, reload stopped/reset, refleksi nilai0/4 dan4/4, keyboard/reduced motion tanpa WebGL.
- Industri3: perjalanan penuh tanpa seed dengan simulasi dan feedback nyata; fallback WebGL.
- Industri4: perjalanan penuh enam trial desktop/mobile dengan feedback nyata; fallback WebGL.

## Kegagalan awal dan retest, tanpa menyembunyikan hasil

| Finding | Akar masalah / bukti | Tindakan dan retest |
|---|---|---|
| SEC-GCM-01 | Semgrep gcm-no-tag-length pada decrypt kode baru; sedang | authTagLength16, IV/tag checks, metadata AAD; unit/SAST ulang lulus |
| LAB-OIDC-01 | Next dev mengganti CA child saat HTTPS, discovery TLS gagal | flag experimental-https-ca; verifikasi CA tetap aktif; browser login lulus |
| LAB-OIDC-02 | Form login Origin:null dengan no-referrer; CSP self memblokir redirect ke RP; custom claims belum diminta ke ID token | strict-origin untuk form IdP, allow exact RP form redirect, essential claims request; tanpa menerima Origin:null atau disable TLS; browser lulus |
| REG-MENU-01 | Baseline markup tanpa data-card-page sementara CSS361–362 memerlukannya. Bukti git show8645fbb dan diff satu atribut | Tambah data-card-page=index/2; assertion count/viewport/save isolation dipertahankan; final2/2 cross-era lulus |
| REG-STEAM-01 | Click Nyalakan mesin timeout pada run gabungan; source tidak dimodifikasi. Durasi wall sangat panjang, belum ada bukti cukup untuk memastikan akar penyebab | Rerun identik dengan batas timeout120s, tanpa force click/ubah selector/assertion: **lulus17,4s**. Klasifikasi **INTERMITTENT / root cause belum pasti**, bukan otomatis pre-existing. Monitor stabilitas software WebGL runner sebelum memperluas klaim |
| TEST-FIXTURE-01 | Mengulang test portal pada DB persisten menghasilkan dua catatan fixture identik; locator guru strict-mode menolak dua target, produk memang menyimpan dua catatan | Fixture memakai UUID per catatan, assertion hasil review tetap mengacu ID resource yang dibuat; escaped output juga diperketat ke teks unik yang baru dikirim, bukan article terakhir. Log awal security-repeated-fixture.txt dipertahankan; retest pada DB yang sama |

Sisa kegagalan reproducible pada kasus terpilih: tidak ada setelah retest. Kegagalan steam awal tetap tersimpan dalam bukti dan tidak dianggap terselesaikan akar penyebabnya. Tidak menambah skip/menurunkan assertion untuk menjadikan hasil hijau.

## Bukti visual aktual

![Portal siswa](evidence/student-desktop.png)
![Review guru](evidence/teacher-desktop.png)
![Kontrol admin](evidence/admin-desktop.png)
![Monitoring auditor](evidence/auditor-desktop.png)
![Monitoring mobile390px](evidence/auditor-mobile.png)

Screenshot berisi identitas/catatan sintetis, bukan hasil kelas. Password/token/private key tidak ada pada screenshot. Trace kegagalan login dapat memuat credential dummy; trace tetap ignored dalam test-results dan tidak disertakan dokumen/commit.

Checksum artefak disimpan dalam `evidence/SHA256SUMS`; verifikasi dengan `shasum -a 256 -c SHA256SUMS` dari direktori evidence. Checksum ini mendeteksi perubahan artefak terhadap commit, bukan tanda tangan pihak independen.

## Reproduksi

```bash
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm audit --audit-level=low
npm run security:sast
npm run security:secrets
gitleaks git --redact --no-banner
npm run security:setup
npm run security:lab
# Terminal terpisah; Node harus memercayai CA sebelum proses dimulai:
NODE_EXTRA_CA_CERTS="$PWD/.local/uts2/ca.pem" npm run security:passive
npx playwright test --config playwright.security.config.ts tests/revo-security.e2e.spec.ts tests/revo-all-industries.e2e.spec.ts
```

Regresi lama memakai playwright.security.config agar HTTPS lab dapat dipakai, tanpa mengubah file assertion. Perintah grep lengkap tersedia pada ringkasan IMPLEMENTATION_LOG dan nama tes pada artefak log. Scan bersifat point-in-time dan terbatas; tidak ada brute force, scanning jaringan, load test atau claim pentest independen.
