# Tahapan dan acceptance

1. Audit/planning: baseline aktual, batas kepercayaan, threat model; commit dokumentasi dan upgrade dependency existing.
2. Fondasi: policy deny-default, SQLite parameterized, enkripsi GCM, audit HMAC, sesi opaque, rate limit; unit test kebijakan dan integritas.
3. Identitas/API: library OIDC code+PKCE, issuer/audience/signature/expiry/state/nonce, CSRF/origin, ownership/cohort/industry; lab HTTPS dengan akun sintetis.
4. Portal: login/logout, catatan siswa, review guru, role admin, monitor auditor. Game tetap berjalan.
5. QA/remediation: build/lint/typecheck/Vitest, Playwright autentikasi/policy dan regresi empat era, SAST/SCA/secret scan/DAST lokal; temuan diberi status nyata.
6. Dokumentasi/delivery: traceability, risiko residual, ROE dan skrip video; kolaborasi eksternal/video tetap PENDING.

Tidak merge/push. Commit atomik per tahap. Gate sekolah/produksi memerlukan review dosen, IdP institusi, secret manager, backup, TLS terpercaya dan observabilitas deployment.
