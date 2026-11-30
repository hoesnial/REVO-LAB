# REVO — Regression Test Report

> Catatan arsip Git: tautan raw trace/video menuju metadata arsip lokal beserta checksum; binary aslinya tetap dipertahankan di luar Git.

Tanggal laporan akhir: **30 November 2026, Asia/Jakarta**. Run audit: `recovery-2026-11-29-01`, dimulai `2026-11-29T05:14:23.797Z` dan dilanjutkan pada 30 November; waktu aktual setiap eksekusi ada dalam JSON. Hasil QA19 sebelumnya adalah baseline historis; hasil di bawah berasal dari eksekusi baru dalam audit ini. Tidak ada commit, push, merge, atau deployment.

## Metode dan integritas hasil

Baseline historis QA19: 128 PASS/0 FAIL/0 SKIP dari 16 batch, 114 unit PASS. Run audit ini menjalankan kembali semua 128 judul file+kasus asli; tidak memakai ulang PASS QA19. Seluruh label final diawali recovery-1129 dan waktu mulai sesudah 2026-11-29T05:14:23.797Z. Snapshot aplikasi, konfigurasi, helper, selected test dan BUILD_ID diverifikasi konsisten. Tidak ada kasus hilang, ekstra, duplikat, skip, retry atau flaky outcome pada batch final.

Browser: Chromium Headless Shell 153.0.8010.12 revision 1243, 1 worker, expect 10 s/action 15 s/default 180 s. Batas khusus kasus yang sudah ada tetap berlaku (misalnya rekaman total 120 s dan capture visual 240 s). Rekaman memakai Intel D3D11 di Windows; 127 kasus lainnya SwiftShader. Dibanding baseline, trace tidak lagi mengumpulkan snapshot ARIA per aksi; DOM/actions/sources dan semua assertion accessibility tetap. Tidak ada assertion, threshold kontras/piksel, timeout atau physics yang diubah. Profil visual software 2.0 diperbaiki dan overhead diagnostik trace dikurangi setelah dua timeout ditemukan; seluruh batch final memakai sumber/konfigurasi akhir.

## Hasil aktual dibanding baseline

| Gate | Historis QA19 | Eksekusi baru | Selisih |
| --- | --- | --- | --- |
| Browser | 128 PASS, 0 FAIL, 0 SKIP | 128 PASS, 0 FAIL, 0 SKIP; 16 batch; 0 retry | 0 kasus/0 kegagalan tambahan |
| Unit | 114 PASS | 114 PASS, 0 FAIL | 0 |
| Typecheck | PASS | PASS | Tetap lulus |
| Lint | PASS | PASS | Tetap lulus |
| Build | PASS | PASS; ID r7aWh1GN9cTtaqOjpi8Ao | Build baru, satu perbaikan profil renderer 2.0 |
| Audit produksi | 0 kerentanan | 0 kerentanan | 0 |

[Ringkasan baru](revo-009b1-media/recovery-2026-11-29/recovery-summary.json), [quality gates final](revo-009b1-media/recovery-2026-11-29/dom-trace-fix-checks.json), [audit arsitektur awal](revo-009b1-media/recovery-2026-11-29/architecture-audit.json). Audit dependensi memakai npm audit --omit=dev --json dan diperbarui pada 30 November, [hasil akhir](revo-009b1-media/recovery-2026-11-29/final-audit-production.json) dan [waktu eksekusi](revo-009b1-media/recovery-2026-11-29/final-audit-meta.json). Ini bukan jaminan keamanan seluruh aplikasi atau audit dev dependencies. Pemeriksaan pola terbatas pada 79 berkas source/config tidak menemukan header private key, pola GitHub token atau AWS ID; ini bukan sertifikasi tidak adanya semua jenis secret.

## Hasil per berkas

| File | PASS | FAIL | SKIP | Batch baru |
| --- | ---: | ---: | ---: | --- |
| revo-briefing.e2e.spec.ts | 6 | 0 | 0 | recovery-1129-b09-r02 |
| revo-design.e2e.spec.ts | 4 | 0 | 0 | recovery-1129-b07-r02 |
| revo-exploration.e2e.spec.ts | 16 | 0 | 0 | recovery-1129-b08-r02 |
| revo-filling.e2e.spec.ts | 6 | 0 | 0 | recovery-1129-b01-r03 |
| revo-journey.e2e.spec.ts | 4 | 0 | 0 | recovery-1129-b02-r03 |
| revo-menu-routing.e2e.spec.ts | 4 | 0 | 0 | recovery-1129-b10-r03 |
| revo-menu.e2e.spec.ts | 5 | 0 | 0 | recovery-1129-b06-r02 |
| revo-polish.e2e.spec.ts | 4 | 0 | 0 | recovery-1129-b03-r03 |
| revo-ui.e2e.spec.ts | 9 | 0 | 0 | recovery-1129-b05-r03 |
| revo.e2e.spec.ts | 7 | 0 | 0 | recovery-1129-b04-r03 |
| revo-assembly.e2e.spec.ts | 8 | 0 | 0 | recovery-1129-b11-r02 |
| revo-cross-era.e2e.spec.ts | 7 | 0 | 0 | recovery-1129-b12-r02 |
| revo-electric-experiment.e2e.spec.ts | 5 | 0 | 0 | recovery-1129-b13-r03 |
| revo-industry-2.e2e.spec.ts | 27 | 0 | 0 | recovery-1129-b14-r01 |
| revo-learning.e2e.spec.ts | 10 | 0 | 0 | recovery-1129-b15-r01 |
| revo-progress.e2e.spec.ts | 6 | 0 | 0 | recovery-1129-b16-r01 |
| **Total** | **128** | **0** | **0** | **16 batch, 0 retry** |

## Pemetaan persyaratan minimum

| Persyaratan | Bukti baru |
| --- | --- |
| Mobile termasuk 320 px | revo-ui, journey, industry-2, design dan electric-experiment; viewport 320×568, kontrol/kontras/overflow/target sentuh. |
| Progres V3/reload/storage unavailable | industry-2 27 kasus, electric-experiment, cross-era; ID palsu/duplikat, repair, migrasi V1/V2, write failure, reset terpisah. |
| FPS rendah | revo-clock unit mencakup frame lambat/integrasi/determinisme; browser memakai SwiftShader; probe waktu baru di bawah. |
| Pause/resume/hidden | revo-filling, revo utama, electric-experiment, unit clock. |
| Audio/menu | revo-polish: opt-in,satu context,jeda,menu; revo-menu memeriksa resource/produksi tidak berubah saat lab tersembunyi. |
| Kamera/keyboard/fokus | exploration,design,menu-routing,journey,polish; klik/touch model,zoom/orbit/reset, dialog dan pemulihan fokus. |
| Regresi Industri 1.0 | filling,journey,polish,revo utama,UI,menu,assembly,learning,progress dan tes lintas era. |

Probe diagnostik build baru: pengisian selesai pada **5.41 detik**, termasuk pengiriman input dan sampling; [data FPS/timing aktual](revo-009b1-media/recovery-2026-11-29/qa19-clock-recovery-1129.json). Rerata interval callback requestAnimationFrame adalah **221.2 ms**, sekitar **4.5 callback/detik**, dengan frame terlama 599.9 ms. Ini laju callback browser yang terukur, bukan pengukuran throughput GPU tersendiri. Probe memakai Edge dengan SwiftShader pada mesin yang sama, terpisah dari 128 kasus Chromium; bukan benchmark universal. Fisika uap dibatasi backlog 5 s, dan animasi listrik memiliki clamp 50 ms seperti dicatat di status proyek.

Variasi durasi lingkungan cukup besar. Kasus transmisi 1.0 pada batch final memerlukan 133.4 detik dari budget 180 detik. Angka runtime aktual tersimpan per kasus pada JSON; kelulusan ini tidak dinyatakan sebagai hasil benchmark universal atau bukti bahwa performa setiap perangkat sekolah memadai.

## Riwayat eksekusi audit ini

| Percobaan selain batch final | File | Status | PASS tercatat | FAIL tercatat | Belum selesai/skip |
| --- | --- | --- | ---: | ---: | ---: |
| recovery-1129-b01-r01 | revo-filling.e2e.spec.ts | passed | 6 | 0 | 0 |
| recovery-1129-b02-r01 | revo-journey.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b03-r01 | revo-polish.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b04-r01 | revo.e2e.spec.ts | passed | 7 | 0 | 0 |
| recovery-1129-b05-r01 | revo-ui.e2e.spec.ts | interrupted-environment | 2 | 0 | 7 |
| recovery-1129-b05-r02 | revo-ui.e2e.spec.ts | passed | 9 | 0 | 0 |
| recovery-1129-b06-r01 | revo-menu.e2e.spec.ts | passed | 5 | 0 | 0 |
| recovery-1129-b07-r01 | revo-design.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b08-r01 | revo-exploration.e2e.spec.ts | passed | 16 | 0 | 0 |
| recovery-1129-b09-r01 | revo-briefing.e2e.spec.ts | passed | 6 | 0 | 0 |
| recovery-1129-b10-r01 | revo-menu-routing.e2e.spec.ts | interrupted-environment | 0 | 0 | 4 |
| recovery-1129-b10-r02 | revo-menu-routing.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b11-r01 | revo-assembly.e2e.spec.ts | passed | 8 | 0 | 0 |
| recovery-1129-b12-r01 | revo-cross-era.e2e.spec.ts | passed | 7 | 0 | 0 |
| recovery-1129-b13-r01 | revo-electric-experiment.e2e.spec.ts | failed-or-interrupted | 2 | 1 | 2 |
| recovery-1129-b13-r02 | revo-electric-experiment.e2e.spec.ts | passed | 5 | 0 | 0 |
| recovery-1129-b01-r02 | revo-filling.e2e.spec.ts | passed | 6 | 0 | 0 |
| recovery-1129-b02-r02 | revo-journey.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b03-r02 | revo-polish.e2e.spec.ts | passed | 4 | 0 | 0 |
| recovery-1129-b04-r02 | revo.e2e.spec.ts | failed-or-interrupted | 3 | 1 | 3 |

Dua interupsi lingkungan teramati: batch UI pertama terputus setelah dua PASS, dan batch routing pertama belum menghasilkan inventaris/progres tes. Penyebab mendasar penghentian proses belum dapat dipastikan; tidak ada assertion gagal yang terekam pada kedua interupsi tersebut. Dua timeout berbeda—electric-experiment dan alur desktop 1.0—dianalisis, dengan perbaikan profil renderer dan overhead trace. Setelah sumber atau konfigurasi berubah, semua batch dijalankan ulang; seluruh PASS dari kondisi sebelumnya dan hasil parsial tidak ditambahkan ke 128 hasil akhir. Diagnosis tambahan mencakup 1 PASS gerak listrik, 0 tes karena filter salah, lalu 1 PASS desktop dengan DOM trace; semuanya di luar hitungan final. Ini bukan retry runner untuk menyamarkan kegagalan: trace, sumber sebelum/sesudah, perubahan dan percobaan ulang tetap tersedia.

## Bukti visual dan keterbatasan

- [Menu 320 px](revo-009b1-media/recovery-2026-11-29/screenshots/revo-008r1-1/320/menu.png), [kontrol 320 px](revo-009b1-media/recovery-2026-11-29/screenshots/revo-008r1-1/320/controls.png), [hasil 1.0](revo-009b1-media/recovery-2026-11-29/screenshots/revo-008r1-1/320/summary.png).
- [Inspector mobile](revo-009b1-media/recovery-2026-11-29/screenshots/screenshots/inspector-history-mobile.png), [frame jeda A](revo-009b1-media/recovery-2026-11-29/screenshots/screenshots/power-transmission-paused-a.png), [frame jeda B](revo-009b1-media/recovery-2026-11-29/screenshots/screenshots/power-transmission-paused-b.png).
- [Empat observasi listrik selesai 320 px](revo-009b1-media/recovery-2026-11-29/screenshots/009b3-visual/320-complete.png), [video demo baru](REVO-ARCHIVED-ARTIFACTS.md#artifact-23).

Peninjauan visual atas PNG aktual kontrol 320 px, inspector mobile dan eksperimen listrik 320 px menunjukkan tombol utama tetap terlihat, panel informasi tidak menutupi kontrol, dan status 4/4 observasi terbaca. Screenshot listrik juga secara eksplisit menandai Reflection belum tersedia. Ini pemeriksaan gambar hasil tes, bukan pengujian perangkat fisik atau audit pembaca layar.

State fixture dipakai untuk prasyarat kasus terfokus, bukan data siswa. Alur utuh diuji terpisah. Belum diuji pada run ini: perangkat sekolah fisik, Firefox/Safari, pembaca layar formal, profiling kebocoran jangka panjang, clean npm ci, atau skrip capture tambahan revo-010d-screenshots.spec.ts (konfigurasi tersendiri, bukan inventaris utama 128). Tidak ada klaim PASS untuk hal-hal tersebut.

## Reproduksi

Pakai dependency/lockfile yang sama, Node 22.12+ dan npm. Jalankan npm run typecheck, npm run lint, npm test, npm run build, npm audit --omit=dev. Browser memerlukan server produksi port 3001 dan executable Chromium yang dipatok dokumentasi QA19. Harness audit menjalankan padanan CLI lokal dengan reporter JSON, satu file per batch, fail-fast dan 0 retry. Skrip dan konfigurasi aktual disertakan di folder runner; hasil mentah berada di reports. Harness tidak melakukan reset/commit/push.

Skrip disertakan sebagai rekaman eksekusi aktual. Pada komputer lain, sesuaikan root/repo/out dalam recovery-current.json serta executable browser yang dipatok; jangan memakai lokasi Windows mesin audit secara langsung. Gunakan label dan direktori output baru agar bukti lama tidak tertimpa.

**Kesimpulan: baseline teknis B.1 lulus ulang; kelanjutan produk tetap memiliki batasan pada [status proyek](REVO-PROJECT-STATUS.md).**
