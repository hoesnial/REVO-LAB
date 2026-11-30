# REVO-009B.1 — Recovery Report

> Catatan arsip Git: tautan raw trace/video menuju metadata arsip lokal beserta checksum; binary aslinya tetap dipertahankan di luar Git.

Tanggal laporan akhir: **30 November 2026, Asia/Jakarta**. Run audit: `recovery-2026-11-29-01`, dimulai `2026-11-29T05:14:23.797Z` dan dilanjutkan pada 30 November; waktu aktual setiap eksekusi ada dalam JSON. Hasil QA19 sebelumnya adalah baseline historis; hasil di bawah berasal dari eksekusi baru dalam audit ini. Tidak ada commit, push, merge, atau deployment.

## Kondisi sebelum recovery

Pemeriksaan langsung membaca AGENTS.md, README, laporan QA19 dan README di dalam ZIP. Instruksi Next mewajibkan panduan versi terpasang; panduan Playwright lokal dibaca sebelum menyiapkan harness. Tidak ada instruksi sub-agent, sehingga audit dikerjakan tanpa delegasi.

Branch main; HEAD `b73bb09ce85735275d24bd1b50ed3f3d8ab596d7`; remote origin GitHub REVO-LAB. git ls-remote membuktikan main remote sama dengan HEAD pada waktu recovery. Pemeriksaan remote diulang pada `2026-11-29T22:34:52.929Z`: tetap sama dengan HEAD. [Hasil remote akhir](revo-009b1-media/recovery-2026-11-29/final-remote.json). Tidak ada fetch/checkout/reset/clean atau penerapan ulang overlay. Patch staged dan working tree sebelum audit disimpan; 899 file non-ignored di-fingerprint. Node_modules, build dan file yang diabaikan Git tidak termasuk inventaris tersebut.

## ZIP dan overlay

| Pemeriksaan | Hasil aktual |
| --- | --- |
| ZIP | REVO-009B1-QA19-fixes.zip |
| SHA256 seluruh arsip | `67ed3fc8d75061a46a9db325ba211f5e5dfd9cd01886112fc90795cf02884904` |
| Commit dasar | `b73bb09ce85735275d24bd1b50ed3f3d8ab596d7` — cocok dengan HEAD dan GitHub |
| Payload manifest | 691 dari 691 cocok ukuran dan SHA256 |
| Overlay workspace | 375 file cocok, 0 berbeda/hilang |
| PNG / video di ZIP | 59 / 2, termasuk duplikasi evidence pada overlay |
| Tindakan recovery | Baseline sudah pulih; overlay tidak disalin ulang |

[Verifikasi lengkap](revo-009b1-media/recovery-2026-11-29/package-verification.json), [README dari ZIP](revo-009b1-media/recovery-2026-11-29/package-README.md), [manifest](revo-009b1-media/recovery-2026-11-29/package-MANIFEST.json), [snapshot sebelum audit](revo-009b1-media/recovery-2026-11-29/workspace-before.json).

ZIP berisi overlay kode, laporan, raw JSON/log/fingerprint, screenshot dan video; dependensi/build tidak ikut. Versi GitHub sendiri belum memuat perbaikan lokal. Tidak ada file penting yang hilang dan tidak ada rekonstruksi berdasarkan asumsi.

## Perubahan lokal yang diwarisi

Sebagian besar daftar berikut sudah berubah sebelum audit ini dan dipertahankan: storage/pemulihan 2.0, layout compact, clock/filling/audio/navigasi, rendering/kamera/transmisi, penyesuaian tes, dan Next/package lock. File kode baru clock.ts, revo-clock.test.ts serta helper revo-canvas.ts/revo-filling.ts juga sudah ada di overlay. ElectricScene.tsx adalah satu perubahan aplikasi baru pada audit ini, ditandai dalam tabel.

| File tracked | Asal perubahan |
| --- | --- |
| `README.md` | Sudah berubah sebelum audit; dipertahankan. |
| `docs/REVO-009B1.md` | Sudah berubah sebelum audit; dipertahankan. |
| `eslint.config.mjs` | Sudah berubah sebelum audit; dipertahankan. |
| `package-lock.json` | Sudah berubah sebelum audit; dipertahankan. |
| `package.json` | Sudah berubah sebelum audit; dipertahankan. |
| `playwright.revo.config.ts` | Konfigurasi QA19 diwarisi; audit meniadakan snapshot ARIA per aksi untuk trace, tanpa mengubah assertion/timeouts/worker/retry. |
| `src/app/revo-lab/design-system.css` | Sudah berubah sebelum audit; dipertahankan. |
| `src/app/revo-lab/industry-2/electric.css` | Sudah berubah sebelum audit; dipertahankan. |
| `src/app/revo-lab/industry-2/gameplay.css` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/ExplorationCamera.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/FactoryScene.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/PowerTransmission.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/RevoLab.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/RevoScreenHeader.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/industry-2/ElectricExplore.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/industry-2/ElectricProgressProvider.tsx` | Sudah berubah sebelum audit; dipertahankan. |
| `src/components/revo/industry-2/ElectricScene.tsx` | Perbaikan baru: profil renderer perangkat lunak DPR 0,8 tanpa bayangan; kualitas hardware dipertahankan. |
| `src/hooks/useSteamSimulation.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `src/lib/revo/industry-2/progress.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `src/lib/revo/resourceFilling.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-cross-era.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-electric-experiment.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-filling.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-industry-2.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-industry-2.test.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-journey.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-learning.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-polish.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-progress.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo-ui.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |
| `tests/revo.e2e.spec.ts` | Sudah berubah sebelum audit; dipertahankan. |

Dokumentasi QA19/QA65 beserta folder media merupakan pekerjaan lama yang belum di-commit; bukan hasil baru audit ini. Seluruh path/hash awal ada di snapshot, sehingga daftar ringkas tidak menggantikan inventaris lengkap.

## Pelestarian bukti dan hasil recovery

Folder artifact/trace historis memakai nama unik dan tidak dihapus. Sepuluh direktori output screenshot/video bersama disalin ke preserved-generated-media di output run sebelum tes baru memakai nama file yang sama; [daftar pelestarian](revo-009b1-media/recovery-2026-11-29/preserved-generated-media.json). QA19 dalam docs dan ZIP lama tetap utuh.

Audit menambah **REVO-PROJECT-STATUS.md, REVO-009B1-RECOVERY-REPORT.md, REVO-REGRESSION-TEST-REPORT.md, REVO-NEXT-DEVELOPMENT-PLAN.md**, serta media regresi baru. Satu perbaikan fondasi rendering diterapkan pada ElectricScene.tsx dan satu opsi pengumpulan trace di playwright.revo.config.ts disesuaikan; kode kasus tes dan dependensi dipertahankan. Build produksi dihasilkan ulang dengan ID `r7aWh1GN9cTtaqOjpi8Ao` dan seluruh 128 kasus dijalankan pada sumber/konfigurasi final; PASS pada sumber atau konfigurasi sebelumnya tidak digunakan sebagai PASS final.

[Patch tambahan dua file](revo-009b1-media/recovery-2026-11-29/REVO-RECOVERY-changes.patch) relatif terhadap byte baseline QA19. [Verifikasi patch](revo-009b1-media/recovery-2026-11-29/incremental-patch-verification.json) mencatat pemeriksaan forward pada salinan baseline dan reverse pada workspace akhir; keduanya lulus tanpa menerapkan patch. Workspace ini sudah diperbaiki, sehingga overlay atau patch tidak perlu diterapkan lagi.

## Masalah baru, root cause dan perbaikan

Batch electric-experiment pertama mencatat 2 PASS, 1 timeout total 180 detik, 2 kasus belum dijalankan akibat fail-fast. Trace menunjukkan langkah perilaku mencapai status akhir tetapi banyak waktu habis pada pengambilan screenshot/rendering; dua capture inti memakan sekitar 14,5–14,7 detik dan rangkaian API screenshot sekitar 17 detik. Profil scene listrik memaksa bayangan dan DPR 1–1,45 juga pada SwiftShader, berbeda dengan profil ringan scene uap. Tidak ada mismatch outcome/piksel yang menjadi assertion gagal; masalah yang teramati adalah headroom performa pada renderer perangkat lunak. [Analisis trace](revo-009b1-media/recovery-2026-11-29/electric-motion-failure-analysis.json) dan [trace asli](REVO-ARCHIVED-ARTIFACTS.md#artifact-21).

Perbaikan mendeteksi SwiftShader/llvmpipe/softpipe/software rasterizer dari WebGL dan memakai DPR 0,8 tanpa bayangan; hardware mempertahankan profil sebelumnya. Geometri, kamera, waktu animasi, evaluasi mesin, observasi dan kontrak progres tidak diubah. Ini perbaikan kompatibilitas fondasi scene B.1 yang dipakai lintas tahap, tanpa fitur baru B.4. Dampaknya dibuktikan oleh pengujian terarah dan seluruh regresi sumber baru, bukan dengan memperpanjang timeout atau retry.

Kasus gerak yang semula timeout 180 detik lulus dalam **107.8 detik** pada uji terarah setelah perbaikan, dengan anggaran yang sama. [JSON diagnosis setelah perbaikan](revo-009b1-media/recovery-2026-11-29/reports/qa19-recovery-soft-motion.json). Ini pengukuran diagnostik pada kondisi mesin saat eksekusi, bukan benchmark universal. Kasus diagnosis tambahan ini tidak dijumlahkan ke128 kasus batch final.

Pada batch final setelah penyesuaian trace, kasus gerak listrik yang sama lulus dalam **26.5 detik**. Nilai tersebut berasal dari kasus pada inventaris 128, sedangkan pengukuran terarah di atas tetap dicatat terpisah; perbedaan durasi tidak diatribusikan seluruhnya pada satu faktor mesin.

Run berikutnya menemukan timeout 180 detik pada alur desktop 1.0, setelah tiga kasus lain pada berkas tersebut lulus; tiga kasus sisanya belum dijalankan akibat fail-fast. Trace mencapai bagian akhir kuis sebelum klik Lihat hasil terselesaikan. [Trace desktop asli](REVO-ARCHIVED-ARTIFACTS.md#artifact-22). Pembacaan source Playwright1.63 yang terpasang menunjukkan _captureSnapshot menunggu snapshot DOM lalu snapshot ARIA berisi boxes pada fase sebelum/sesudah banyak aksi. Tambahan snapshot ARIA ini merupakan pekerjaan layout diagnostik, terpisah dari assertion accessibility yang memang diuji.

Uji diagnosis dengan source aplikasi yang sama dan snapshot ARIA per aksi dimatikan (DOM/actions/sources tetap) meluluskan alur desktop dalam **145.6 detik** dengan timeout 180 detik yang sama. [Hasil diagnosis](revo-009b1-media/recovery-2026-11-29/reports/qa19-recovery-desktop-dom-trace-r02.json), [konfigurasi diagnosis sebagai teks](revo-009b1-media/recovery-2026-11-29/runner/recovery-dom-trace.config.ts.txt). Percobaan filter sebelumnya tidak memilih tes dan dicatat sebagai kesalahan setup0 tes, bukan kegagalan fungsional atau PASS. Perbandingan ini bersifat diagnostik, bukan benchmark terkontrol lintas semua kondisi mesin.

Konfigurasi final menonaktifkan hanya snapshot ARIA tambahan pada trace. DOM, aksi, sumber, screenshot eksplisit/failure dan seluruh assertion role/nama/fokus/kontras tetap aktif; batas waktu 180/120/240 s yang sudah ada, expect 10 s,action 15 s,1 worker dan 0 retry tidak berubah. Kedua perubahan code/config dan seluruh hasil gagal dipertahankan agar keputusan ini dapat ditinjau. Setelah konfigurasi berubah, semua16 batch dijalankan ulang; hasil diagnosis tambahan tidak dihitung dalam128 kasus final.

Perbedaan dari ringkasan serah-terima: V3 khusus 2.0, sedangkan 1.0 tetap V2; Assembly dan Experiment memiliki implementasi B.2/B.3 operasional, tetapi tidak dinyatakan selesai secara pedagogis. Next terpasang 16.4.6; React terpasang 19.3.0, sebagaimana lockfile, tanpa pembaruan dependensi pada audit ini. [Sembilan versi paket inti yang dicocokkan dengan lockfile](revo-009b1-media/recovery-2026-11-29/dependency-lock-verification.json); instalasi bersih npm ci tidak dilakukan pada audit ini.

**Recovery berhasil dengan batasan produk terdokumentasi.** [Hasil regresi baru](REVO-REGRESSION-TEST-REPORT.md) dan [status modul](REVO-PROJECT-STATUS.md) menjadi rujukan terkini; dokumen lama dipertahankan sebagai sejarah.
