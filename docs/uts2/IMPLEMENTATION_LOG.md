# Log implementasi

Tanggal kerja: 4 Desember 2026, WIB. Tidak ada merge, push, atau deployment.

1. Branch `feature/uts2-security` dibuat dari `8645fbb`; tiga perubahan upgrade dependency dari sesi sebelumnya dipertahankan. Commit `94d805e` merekam baseline dan planning.
2. Ditambahkan policy RBAC/ABAC, SQLite, enkripsi GCM, audit HMAC, sesi dan transaksi login opaque, API server, portal kelas, serta lab HTTPS OIDC berbasis library. Tidak mengubah state/progres permainan.
3. Remediasi saat QA: CA harus diteruskan melalui flag HTTPS CA Next; form login IdP memerlukan Origin konkret dan CSP yang mengizinkan redirect hanya ke relying party terdaftar; atribut role/cohort/industry/active diminta eksplisit dalam ID token. Penolakan awal bukan hasil PASS.
4. Semgrep awal menemukan tag length GCM belum eksplisit. Diperbaiki menjadi 16 byte; IV 12 byte dan AAD mengikat identitas resource serta atribut pemilik/kelas/industri. Retest SAST awal: nol temuan.
5. Uji OIDC browser awal setelah perbaikan: 4/4 lulus. Vitest sebelum penguatan AAD metadata: 350/350. Bukti final setelah seluruh perubahan terdapat pada SECURITY_TEST_REPORT.md.
6. Regresi menemukan pagination menu 320 px: CSS mengacu `data-card-page`, tetapi article baseline tidak memiliki atribut tersebut. Bandingkan `git show 8645fbb:src/components/revo/RevoMainMenu.tsx` dengan selector pada `src/app/revo-lab/design-system.css:361`. Assertion tes dipertahankan; perbaikan markup minimal akan direkam terpisah.

Data lab seluruhnya sintetis. Artefak runtime/kunci/password tetap di `.local/uts2` dan `.env.security.local`, diabaikan Git. Tidak pernah memigrasikan atau mereset simpanan permainan pengguna. Setelah format AAD diperketat selama pengembangan, database sintetis percobaan pertama diarsip lokal dan lab final dibuat ulang.
