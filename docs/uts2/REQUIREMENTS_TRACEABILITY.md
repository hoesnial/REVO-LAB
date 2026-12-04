# Requirements traceability UTS 2

Baseline dan implementasi dibandingkan secara eksplisit. “Implemented” berarti tersedia pada source dan telah diuji sesuai bukti; bukan persetujuan produksi/sekolah. Empat kontrol utama: server RBAC/ABAC, OIDC Code+PKCE, encryption/TLS, integrity-protected audit.

| Req | Persyaratan | Implementasi / source | Ancaman / pengujian | Status |
|---|---|---|---|---|
| U01 | Audit baseline dan branch | BASELINE_AUDIT; SPRINT_PLAN; branch feature/uts2-security dari8645fbb | Git log/status; upgrade existing dipertahankan | IMPLEMENTED |
| U02 | STRIDE/DFD/risiko | THREAT_MODEL_STRIDE; RISK_REGISTER | S1–E2; setiap kontrol terhubung tes | IMPLEMENTED |
| U03 | RBAC semua role aktual | policy.ts; API handler; RBAC_ABAC_MATRIX | 20 role/action combinations; unknown action deny | IMPLEMENTED |
| U04 | ABAC/ownership/isolation | Principal/cohort/industry; server owner binding, SQL filter | owner asing, cohort asing, industri tidak ditugaskan; API/browser | IMPLEMENTED untuk portal; tenant game N/A |
| U05 | OAuth/OIDC Code PKCE | oidc.ts; trusted openid-client; isolated oidc-provider | real browser PKCE/S256, state/callback; synthetic issuer/aud/exp/nonce/signature negative | IMPLEMENTED lab |
| U06 | Session/login/logout/lifecycle | encrypted server session, hashed opaque cookie, expiry/idle/revoke; prompt login | lifecycle unit + real cookie/logout/admin revoke | IMPLEMENTED; global IdP logout bukan scope |
| U07 | TLS/encryption/password | setup/run lab, crypto.ts/store.ts; scrypt hanya IdP lab | CA/hostname positive; disk plaintext absence; tamper/wrong key/AAD | IMPLEMENTED lab; app password/Python N/A |
| U08 | Audit required fields+monitor | audit HMAC chain, actor/action/resource/time/outcome/correlation; auditor portal | tamper detection + actual monitor screenshot + denied requests | IMPLEMENTED; WORM/remote checkpoint automation PENDING |
| U09 | Secure coding | strict Zod, React encoding, CSRF/origin, cookies/headers, rate/body, parameter SQL, safe errors | route integration; passive DAST13; manual source review | IMPLEMENTED bounded controls |
| U10 | Framework/dependency | Next16.5.0 upgrade + lockfile | npm audit; type/lint/build; game regressions | IMPLEMENTED; no fabricated CVE attribution |
| U11 | SAST/SCA/secrets | Semgrep1.187.0 74rules; npm audit; Gitleaks8.30.1 source/history | JSON evidence; GCM finding remediated/retested | IMPLEMENTED local |
| U12 | Unit/integration/regression | tests/revo-security.test.ts; revo-oidc.test.ts; security E2E; existing gameplay suites | SECURITY_TEST_REPORT actual counts and residual failures | EXECUTED; final status in report |
| U13 | CI/CD gates | .github/workflows/security.yml | Read-only token, pinned actions, lockfile, scans/build/test/isolated lab | IMPLEMENTED config; remote execution PENDING (no push) |
| U14 | Red/Blue ROE, dummy data, templates | RED_BLUE_TEAM_GUIDE; generator accounts; audit monitor | Consent+scope gate; non-destructive local checks only | PREPARED; peer activity PENDING |
| U15 | Video/presentation | VIDEO_DEMONSTRATION_SCRIPT; actual PNG evidence | No fabricated scores/feedback/exercise | PREPARED; video PENDING |
| U16 | Preserve all four game flows | Game domains/state/scoring/persistence untouched; only menu pagination attribute fix | Core journeys, gating, save isolation/reset, fallback; see report | VERIFIED within selected regression scope |
| U17 | Reproducibility and delivery | README; 14 docs; package scripts; atomic local commits | Fresh lab HTTPS, build, source/history scan, Git clean gate | See final report; no merge/push/deploy |

## Threat-control-test trace

| Threat | Kontrol | Test/evidence |
|---|---|---|
| S1 | Signed OIDC + state/nonce+PKCE | revo-oidc.test7; real PKCE e2e; invalid callback |
| S2 | Opaque cookie/hash/GCM/revoke | session lifecycle and browser secure cookie/logout |
| T1/I1/E1 | server policy+Zod+ownership+attributes | security.test matrix and handler tests; browser teacher/admin boundaries |
| T2 | GCM/AAD/HMAC | encryption+disk+metadata tamper+audit edit tests; Semgrep retest |
| T3 | exact origin+CSRF | integration/browser mutation negative |
| R1 | event schema+transaction audit+monitor | audit field assertions; auditor screenshot and access:change check |
| I2 | React encoding+safe errors+no-store+secret management | browser literal HTML; passive headers; Gitleaks source/history |
| D1 | bounded inputs/rates/loopback | body limit/rate unit; config review; no load test claimed |
| E2 | locked dependency+CI gates | npm audit JSON; build; workflow review; remote PENDING |

Lihat RISK_REGISTER untuk risiko yang dikurangi sebagian; keberadaan test negatif tidak dianggap bukti tidak adanya semua kerentanan.
