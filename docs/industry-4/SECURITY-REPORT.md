# REVO-009D — Audit keamanan dependensi

**DRAFT — PENDING TEACHER VALIDATION.** Audit dependensi npm pada 2 Desember 2026, Windows dan Node.js 22.15.0/npm 10.9.2.

| Snapshot lockfile | Produksi `npm audit --omit=dev` | Semua dependensi `npm audit` |
| --- | --- | --- |
| Checkpoint `9ee0787`, cross-spawn 7.0.6 | 1 Critical | 1 Critical dan 7 Moderate |
| Lockfile dengan cross-spawn 7.1.2 | 0 temuan | 7 Moderate di rantai lint development |

Rantai produksi: `@react-three/drei@10.7.9 → cross-env@7.0.3 → cross-spawn`. Rantai development: `eslint@9.39.5 → cross-spawn`. npm memakai satu resolusi bersama. Rentang induk `^7.0.1` dan `^7.0.6` mencakup 7.1.2, dengan syarat Node dan dependensi anak yang sama. Perubahan lockfile terbatas pada versi, URL paket dan integritas entri tersebut.

Advisory kritis Windows ini mencakup versi `>=7.0.0 <7.1.0` dan versi lama `<6.0.7`. Perbaikan pada lini yang dipakai dimulai dari 7.1.0. Lini 7.x terpublikasi 7.1.2 ketika diperiksa. Temuan ini berbeda dari advisory ReDoS tahun 2024 yang sudah diperbaiki sejak 7.0.5. [GHSA-ghv9-86vm-4v8m/CVE-2026-137199](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) · [cross-spawn 7.1.2](https://github.com/moxystudio/node-cross-spawn/releases/tag/v7.1.2) · [GHSA-3xgq-45jj-v275/CVE-2024-21538](https://github.com/advisories/GHSA-3xgq-45jj-v275)

Tujuh entri Moderate berasal dari dua advisory pada `minimatch` development dan propagasi status ke enam paket TypeScript ESLint. Perubahan pada toolchain lint lintas era ditinggalkan untuk tinjauan integrasi. Angka tujuh adalah jumlah paket yang dilaporkan npm, dengan dua advisory langsung pada dependensi transitif. [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249) · [GHSA-c859-jr93-m5j4](https://github.com/advisories/GHSA-c859-jr93-m5j4)

Ulangi audit pada lockfile yang disepakati sesudah resolusi integrasi. Audit paket bergantung pada data registry saat perintah dijalankan. Pengujian perangkat lunak mencakup batas normal penyimpanan dan navigasi demo. Model jaringan dan telemetri pendidikan berjalan lokal.
