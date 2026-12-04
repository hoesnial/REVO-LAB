# REVO-009B.1 — Perbaikan dan verifikasi QA19

> Catatan arsip Git: tautan raw trace/video menuju metadata arsip lokal beserta checksum; binary aslinya tetap dipertahankan di luar Git.

**Hasil: 128 PASS, 0 FAIL, 0 SKIP. Semua 19 kegagalan QA65 telah lulus pada sumber aplikasi saat ini. Verdict: GO untuk prototipe internal dalam lingkup B.1.**

Tanggal laporan mengikuti konteks pengguna: **29 November 2026, Asia/Jakarta**. Diagnosis dan pengujian awal dimulai pada 26 November; setiap JSON menyimpan waktu run aktual. Tidak ada commit, push, atau deployment. Reflection dan Level Completed Industri 2.0 tetap di luar lingkup B.1; validasi materi oleh guru belum dilakukan.

## Cakupan dan bukti

Seluruh 128 judul kasus asli diperiksa ulang melalui **16 batch per berkas**, masing-masing 1 worker dan tanpa retry. Ini cakupan baru pada sumber aplikasi yang sama, bukan satu proses monolitik. Tidak ada kasus tambahan untuk menggelembungkan jumlah, kasus hilang, duplikat, skip, atau hasil flaky pada batch final. Hash aplikasi, konfigurasi, helper, serta berkas tes yang dijalankan pada setiap batch cocok dengan checkout akhir. Build produksi: `BsOr8-TJKhQ4JQm0P139V`.

Sumber dan hasil dapat diaudit melalui [ringkasan 128 kasus](revo-009b1-media/qa19-2026-11-29/validation/qa19-summary.json), JSON/log/progres tiap batch, dan [hasil pemeriksaan kode](revo-009b1-media/qa19-2026-11-29/validation/qa19-checks.json). Hasil historis 109 PASS/19 FAIL tetap disimpan dalam [ringkasan QA65](revo-009b1-media/qa19-2026-11-29/validation/qa65-summary.json); percobaan diagnosis baru berada di folder history dalam paket ini dan tidak dihitung sebagai PASS final.

Lingkungan batch final: **Playwright Chromium Headless Shell 153.0.8010.12**, sesuai browser yang dipatok Playwright; [konfigurasi browser](revo-009b1-media/qa19-2026-11-29/runner/qa19-browser.json). Diagnosis awal memakai Edge 158, sedangkan driver terpasang mematok Chromium 153. Snapshot sumber juga merekam identitas browser; hasil Edge tidak digunakan ulang sebagai hasil batch Chromium final. Probe timing sebelum/sesudah dalam laporan memakai Edge pada mesin yang sama.

Kasus rekaman demo memakai Chromium yang sama dengan renderer Intel Direct3D 11 agar encoding video tidak bersaing dengan rasterisasi perangkat lunak pada CPU. Kasus lain mempertahankan SwiftShader; [probe renderer aktual](revo-009b1-media/qa19-2026-11-29/validation/qa19-gpu-probe.json). Ini perbedaan konfigurasi renderer yang disengaja, bukan hasil SwiftShader untuk kasus video.

| Pemeriksaan | Hasil |
| --- | --- |
| Typecheck | PASS |
| ESLint seluruh proyek | PASS |
| Vitest | 114 PASS, 0 FAIL |
| Build produksi | PASS |
| Audit dependensi produksi | 0 kerentanan |
| Browser, 16 batch sumber saat ini | 128 PASS, 0 FAIL, 0 SKIP, tanpa retry |
| Pemetaan 19 kegagalan QA65 | 19 PASS |

## Perbaikan aplikasi

- Clock fisika kini memakai waktu monoton yang terlihat, terpisah dari FPS WebGL. Integrasi tetap langkah 50 ms dengan rumus dan konstanta fisika yang sama. Publikasi state mengikuti frame browser dengan batas 20 Hz agar render lambat tidak dibanjiri pembaruan React; frame yang lambat tetap mengintegrasikan seluruh selang waktu terlihat, hingga batas backlog lima detik. Jeda, dialog, dan tab tersembunyi tidak menimbun waktu. Sembilan unit test baru menguji penjadwalan lambat, determinisme, tab tersembunyi, cleanup/jeda, pecahan waktu, batas backlog, pembatasan publikasi frame, dan pembatalan frame yang sudah antre.
- Input terlebih dahulu menyelesaikan waktu yang masih tertunda terhadap state sebelumnya. Dengan demikian, pengisian baru dimulai dari klik aktual dan tidak mewarisi selang waktu dari frame sebelum klik; regresi ini juga diuji.
- Rendering berhenti saat idle/jeda; perubahan kamera dan sorotan memicu render sesuai kebutuhan. Geometri statis dimemoisasi dan tick idle mempertahankan identitas state. SwiftShader/renderer perangkat lunak memakai DPR 0,8 tanpa bayangan; jalur GPU tetap memakai kualitas sebelumnya. Roda, mekanisme, dan sabuk memakai gerak yang konsisten serta tidak melompat saat resume/tab kembali.
- Profil perangkat lunak membatasi draw WebGL sampai 10 per detik dan satu frame GPU yang belum selesai. Query fence memakai timeout nol agar tidak menunggu GPU pada thread UI; mekanismenya mengikuti [spesifikasi WebGL 2.0](https://registry.khronos.org/webgl/specs/latest/2.0/). Integrasi fisika tetap terpisah dari frekuensi draw; jalur GPU perangkat keras tetap memakai render sebelumnya.
- Tinggi ilustrasi menu menyesuaikan tinggi viewport. Grid desktop 1366×768 tidak memiliki overflow. Layar mendatar pendek 844×390 memakai gulir internal 19 piksel sesuai kontrak UI, tanpa gulir dokumen; seluruh 12 target judul, deskripsi, dan aksi pada empat kartu terbukti utuh terlihat saat digulir.
- Saat inspector komponen terbuka pada mobile, sidebar memakai tinggi alami dalam satu scroller. Ini mencegah grid berbasis persentase menumpuk Progres Pembelajaran di atas ringkasan sejarah; ukuran teks dan area sentuh tetap dipertahankan.
- Navigasi keluar menghentikan clock, pengisian, dan audio sejak handler onNavigate, sehingga pembaruan simulasi tidak terus berjalan selama transisi menu. Status jeda manual tetap terpisah; kembali ke lab mengaktifkan kembali sesi sesuai statusnya.

Diagnosis sebelum perbaikan menunjukkan pengisian 3,6 detik model membutuhkan **22.03 detik** dari awal aksi driver sampai sampel selesai pada SwiftShader. Probe build akhir mencatat **5.73 detik**. Angka ini mencakup pengiriman input dan interval sampling satu detik; keduanya pengukuran diagnostik pada mesin yang sama, bukan benchmark universal atau janji FPS. Bukti: [sebelum](revo-009b1-media/qa19-2026-11-29/validation/qa19-clock-before.json), [build akhir](revo-009b1-media/qa19-2026-11-29/validation/qa19-clock-final.json). Probe antara sebelum penyempurnaan akhir juga disimpan terpisah.

## Penyesuaian pengujian

Kontrak rute, heading, menu terpadu, fokus, tombol reset, dan status era yang belum tersedia diselaraskan dengan UI aktual. Pemeriksaan 404, navigasi keyboard, semua viewport, tujuan pembelajaran, keamanan, dan resource tetap dipertahankan. Uji audio dimulai di tahap yang menyediakan kontrol audio.

Kasus pengisian, transmisi, dan keselamatan terfokus menyiapkan prasyarat pembelajaran yang sudah selesai melalui fixture progres; simulasi, waktu, resource awal, dan input tetap nyata. Alur inspeksi/perakitan penuh tanpa seed masih diuji terpisah, termasuk fallback WebGL. Transien 3,2–3,6 detik direkam dari DOM melalui MutationObserver agar tidak terlewat oleh round trip driver yang lambat. Untuk menyusun titik jeda/bantuan/navigasi selama transien, helper mengaktifkan handler kontrol UI yang sama saat progres aktual mencapai ambang; keadaan jeda/dialog/tab/rute dan resource sesudahnya tetap diperiksa. Interaksi pointer jeda/resume juga diverifikasi dalam kasus geometri tersendiri. Input cepat mengirim Enter lalu delapan klik pointer melalui input native CDP Chromium, tanpa memalsukan clock atau state model.

Pada tes keselamatan, aksi pengisian, start yang diblokir, vent, dan jeda dipicu melalui kontrol UI yang sebenarnya saat DOM menampilkan ambang terkait. Ini menjaga skenario dari round trip driver yang dapat melewati seluruh fase tekanan tinggi, darurat, dan pemulihan. Pengumuman berhenti darurat dan tekanan puncak direkam sebelum aksi berikutnya mengganti pesan live. Assertion tetap mensyaratkan peringatan tekanan tinggi, penolakan air/batu bara tanpa progres pengisian, tekanan yang ditampilkan mencapai ≥90, pesan/status darurat, start yang ditolak, penurunan tekanan akibat vent lebih dari 15, serta reset nyata oleh pointer. Bukti: [pesan, status, dan tekanan aktual](revo-009b1-media/qa19-2026-11-29/validation/qa19-safety-transitions.json).

Perbandingan gambar memakai screenshot piksel canvas aktual setelah frame browser nyata dan memverifikasi canvas utuh terlihat. Perbandingan diam tetap sama persis, dan gambar bergerak harus berbeda. Screenshot tidak lagi ditempatkan di dalam polling sepuluh detik yang dapat habis sebelum pembacaan framebuffer selesai; ini juga diterapkan pada uji gerak eksperimen listrik. Setelah perubahan status berhenti/reduced motion, gambar menunggu frame akhir lalu tetap harus identik setelah jeda 900 ms. Trace mempertahankan DOM, ARIA, aksi, serta sumber; filmstrip dan duplikasi snapshot layar dimatikan untuk mengurangi beban GPU. Khusus kasus rekaman demo, fixture worker terpisah mematikan trace tambahan; delapan PNG, video 1440×900, semua assertion, dan batas total asli 120 detik termasuk penutupan konteks serta finalisasi video dipertahankan. Fixture ini tidak membuka halaman tambahan yang tidak digunakan; pemeriksaan error halaman demo tetap eksplisit. Bukti rekaman: [video demo aktual](REVO-ARCHIVED-ARTIFACTS.md#artifact-01). Screenshot eksplisit dan screenshot kegagalan tetap aktif. Batas default kasus 180 detik, expect 10 detik, action 15 detik, 1 worker, dan tanpa retry dipertahankan. Artefak runner CJS historis di docs diabaikan ESLint; kode aplikasi dan tes tetap diperiksa.

Bukti visual aktual: [menu 1366×768](revo-009b1-media/qa19-2026-11-29/screenshots/menu-1366x768-qa19.png), [menu 844×390](revo-009b1-media/qa19-2026-11-29/screenshots/menu-844x390-qa19.png), [pengisian dijeda](revo-009b1-media/qa19-2026-11-29/screenshots/coal-filling.png), [transmisi dijeda A](revo-009b1-media/qa19-2026-11-29/screenshots/power-transmission-paused-a.png), [transmisi dijeda B](revo-009b1-media/qa19-2026-11-29/screenshots/power-transmission-paused-b.png). Progres yang terlihat pada screenshot adalah fixture QA.

Pada capture tambahan, assertion awal helper menuntut grid tanpa gulir pada kedua ukuran dan gagal di 844×390. Ini lebih ketat daripada kontrak asli layar pendek yang mengizinkan gulir internal; helper kemudian memeriksa kontrak yang sama, termasuk IntersectionObserver untuk seluruh 12 target. Tidak ada perubahan aplikasi atau pelonggaran 128 tes karena capture tambahan ini. [Pengukuran awal](revo-009b1-media/qa19-2026-11-29/history/qa19-menu-visual-initial-diagnostic.json), [pengukuran dan pemeriksaan keterjangkauan akhir](revo-009b1-media/qa19-2026-11-29/validation/qa19-menu-visual.json), [layar pendek setelah digulir](revo-009b1-media/qa19-2026-11-29/screenshots/menu-844x390-qa19-scrolled.png).

Untuk perbandingan geometri, screenshot menyembunyikan overlay HTML kontrol kamera sementara, tanpa mengubah ukuran canvas atau geometri. Diagnosis dua frame menemukan 98 piksel berbeda hanya pada bayangan toolbar, sementara seluruh piksel mesin tetap identik: [analisis piksel](revo-009b1-media/qa19-2026-11-29/validation/qa19-paused-r05-diff.json). Persamaan piksel geometri tetap wajib; screenshot UI penuh dan tes viewport tetap memeriksa kontrol kamera. PNG bukti berulang disimpan dari buffer screenshot yang sama dengan assertion, sehingga tidak perlu membaca ulang framebuffer hanya untuk menyimpan salinan gambar.

Eksperimen penuh mengurangi bahan bakar sekali melalui tombol nyata sebelum observasi/screenshot panjang; ini menjaga kondisi aman saat jam simulasi berjalan benar. Assertion tekanan aman, produksi, readiness, dan kuis tetap ada; tes keselamatan terpisah tetap memeriksa kondisi bahaya.

## Riwayat diagnosis sebelum batch final

Run lama tetap menjadi bukti historis; perubahan sumber atau sinkronisasi frame setelahnya dibuktikan oleh batch final yang lengkap. Satu batch terputus akibat sesi lingkungan berhenti, lalu diulang. Pemeriksaan transmisi juga sempat gagal pada perbandingan gambar jeda; tes kini menunggu frame browser melukis status jeda sebelum gambar pertama, lalu tetap mensyaratkan persamaan piksel persis setelah 900 ms. Kedua gambar jeda disimpan sebagai bukti. Uji audio menemukan transisi menu yang terlambat ketika clock aktif; handler navigasi kini menghentikan aktivitas sejak awal transisi.

| Run historis | Keadaan akhir | PASS tercatat | FAIL/interrupted tercatat | Tidak dijalankan/skip |
| --- | --- | ---: | ---: | ---: |
| full-b01-r01 | interrupted-after-first-failure | 0 | 1 | 5 |
| full-b01-r02 | failed-or-interrupted | 0 | 1 | 5 |
| full-b01-r03 | interrupted-capture-debug | 0 | 0 | 6 |
| full-b01-r04 | failed-or-interrupted | 1 | 1 | 4 |
| full-b01-r05 | passed | 6 | 0 | 0 |
| full-b02-r01 | passed | 4 | 0 | 0 |
| full-b03-r01 | failed-or-interrupted | 1 | 1 | 2 |
| full-b01-r06 | passed | 6 | 0 | 0 |
| full-b02-r02 | passed | 4 | 0 | 0 |
| full-b03-r02 | passed | 4 | 0 | 0 |
| full-b04-r01 | interrupted-environment | 4 | 0 | 3 |
| full-b04-r02 | failed-or-interrupted | 0 | 1 | 6 |
| full-b04-r03 | failed-or-interrupted | 4 | 1 | 2 |
| full-b04-r04 | failed-or-interrupted | 0 | 1 | 6 |
| full-b04-r05 | failed-or-interrupted | 0 | 1 | 6 |
| full-b04-r06 | failed-or-interrupted | 0 | 1 | 6 |
| full-b04-r07 | failed-or-interrupted | 2 | 1 | 4 |
| full-b04-r08 | failed-or-interrupted | 0 | 1 | 6 |
| full-b04-r09 | failed-or-interrupted | 6 | 1 | 0 |
| full-b03-r03 | failed-or-interrupted | 2 | 1 | 1 |
| full-b03-r04 | failed-or-interrupted | 3 | 1 | 0 |
| full-b05-r01 | failed-or-interrupted | 0 | 1 | 8 |
| full-b03-r05 | passed | 4 | 0 | 0 |
| full-b13-r01 | failed-or-interrupted | 2 | 1 | 2 |
| media-no-trace | diagnosis per kasus; 1 error global | 0 | 0 | 0 |
| media-worker-no-trace | diagnosis per kasus; 1 error global | 0 | 1 | 0 |
| navigation-fix | diagnosis per kasus | 1 | 0 | 0 |
| safety-transients | diagnosis per kasus; 1 error global | 0 | 1 | 0 |
| safety-ui-timing | diagnosis per kasus | 1 | 0 | 0 |
| hud-inspector-fix | diagnosis per kasus | 1 | 0 | 0 |

Percobaan awal targeted terputus setelah 5 PASS dan 4 FAIL dari 19 pilihan; tanpa JSON akhir dan tidak dimasukkan ke agregat final. Progres mentahnya ada dalam history. Angka pada tabel bukan hasil suite final dan tidak dijumlahkan dengan 128 PASS.

## Hasil per berkas

| Berkas | Total | PASS | FAIL | SKIP | Batch |
| --- | ---: | ---: | ---: | ---: | --- |
| revo-briefing.e2e.spec.ts | 6 | 6 | 0 | 0 | full-b09-r01 |
| revo-design.e2e.spec.ts | 4 | 4 | 0 | 0 | full-b07-r01 |
| revo-exploration.e2e.spec.ts | 16 | 16 | 0 | 0 | full-b08-r01 |
| revo-filling.e2e.spec.ts | 6 | 6 | 0 | 0 | full-b01-r07 |
| revo-journey.e2e.spec.ts | 4 | 4 | 0 | 0 | full-b02-r03 |
| revo-menu-routing.e2e.spec.ts | 4 | 4 | 0 | 0 | full-b10-r01 |
| revo-menu.e2e.spec.ts | 5 | 5 | 0 | 0 | full-b06-r01 |
| revo-polish.e2e.spec.ts | 4 | 4 | 0 | 0 | full-b03-r06 |
| revo-ui.e2e.spec.ts | 9 | 9 | 0 | 0 | full-b05-r02 |
| revo.e2e.spec.ts | 7 | 7 | 0 | 0 | full-b04-r10 |
| revo-assembly.e2e.spec.ts | 8 | 8 | 0 | 0 | full-b11-r01 |
| revo-cross-era.e2e.spec.ts | 7 | 7 | 0 | 0 | full-b12-r01 |
| revo-electric-experiment.e2e.spec.ts | 5 | 5 | 0 | 0 | full-b13-r02 |
| revo-industry-2.e2e.spec.ts | 27 | 27 | 0 | 0 | full-b14-r01 |
| revo-learning.e2e.spec.ts | 10 | 10 | 0 | 0 | full-b15-r01 |
| revo-progress.e2e.spec.ts | 6 | 6 | 0 | 0 | full-b16-r01 |
| **Total** | **128** | **128** | **0** | **0** | |

## Pemetaan kegagalan awal

| No. | Berkas | Kasus | QA65 asli | Sesudah perbaikan |
| ---: | --- | --- | --- | --- |
| 1 | revo-design.e2e.spec.ts | canonical visual reference captures information and the three laboratory stages | timedOut | PASS |
| 2 | revo-exploration.e2e.spec.ts | era 1: real orbit, zoom and reset preserve image composition | failed | PASS |
| 3 | revo-filling.e2e.spec.ts | mechanism and raised gauge render from multiple angles; pause freezes actual geometry | timedOut | PASS |
| 4 | revo-filling.e2e.spec.ts | rapid input, capacity limits and keyboard controls remain consistent | failed | PASS |
| 5 | revo-filling.e2e.spec.ts | pause and help suspend filling; navigation cancels it without granting resources | failed | PASS |
| 6 | revo-journey.e2e.spec.ts | main menu → era selection → briefing → existing factory, with both back routes | failed | PASS |
| 7 | revo-journey.e2e.spec.ts | unfinished eras explain their disabled state and have no playable route | failed | PASS |
| 8 | revo-journey.e2e.spec.ts | keyboard navigation activates each available transition and scrolls the era list | failed | PASS |
| 9 | revo-journey.e2e.spec.ts | era selection and briefing fit target viewports with accessible internal scrolling | failed | PASS |
| 10 | revo-menu.e2e.spec.ts | journey navigation pauses the machine and preserves exploration, resources, production and sound preference | failed | PASS |
| 11 | revo-polish.e2e.spec.ts | audio is opt-in, uses one context, preserves Indonesian transcript and saved preference | failed | PASS |
| 12 | revo-polish.e2e.spec.ts | screen transitions move keyboard focus and reduced motion removes entrance animations | failed | PASS |
| 13 | revo-ui.e2e.spec.ts | resource colors, focus, disabled states and feedback remain readable through real filling | failed | PASS |
| 14 | revo-ui.e2e.spec.ts | complete interface remains reachable at 1920x1080 | timedOut | PASS |
| 15 | revo.e2e.spec.ts | the 3D transmission hotspot explains the real drive path and belts follow the paused engine | timedOut | PASS |
| 16 | revo.e2e.spec.ts | manual pause, guidance and stage changes freeze the machine until Experiment resumes | failed | PASS |
| 17 | revo.e2e.spec.ts | desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz | timedOut | PASS |
| 18 | revo.e2e.spec.ts | resource controls, depleted fuel, and excessive pressure produce honest safety feedback | failed | PASS |
| 19 | revo.e2e.spec.ts | fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes | failed | PASS |

## Reproduksi

Gunakan overlay kode dalam ZIP pada checkout dasar `b73bb09ce85735275d24bd1b50ed3f3d8ab596d7`, jalankan `npm ci`, lalu `npm run build`. Salin isi folder runner ke folder work sejajar dengan REVO-LAB; sediakan browser Edge/Chromium sesuai playwright.revo.config.ts dan FFmpeg Playwright pada work/playwright-browsers. Salin qa65-summary.json dan verification-summary.json dari validation paket ke outputs/validation sebagai inventaris dasar. Dari direktori induk repository jalankan:

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Get-Location).Path 'work/playwright-browsers'
node REVO-LAB/node_modules/@playwright/test/cli.js install chromium --only-shell --no-remove
node work/run-qa19-batches.cjs revo.e2e.spec.ts
node work/summarize-qa19.cjs --require-complete
```

Harness menyalakan production server lokal port 3001, menyimpan hasil bertahap dan hash sumber, lalu menghentikan server miliknya. Batch diagnosis memakai fail-fast; hanya batch lengkap tanpa skip/global error yang masuk agregat final. Git dapat memerlukan opsi lokal per perintah `-c safe.directory=D:/.codex/2026-11-25/g/REVO-LAB` pada mesin asal; konfigurasi global dan kepemilikan tidak diubah.

## Daftar 128 kasus final

| No. | Berkas | Kasus | Status | Detik |
| ---: | --- | --- | --- | ---: |
| 1 | revo-briefing.e2e.spec.ts | industry-1 briefing fits four viewports and keeps every original objective readable | PASS | 20.2 |
| 2 | revo-briefing.e2e.spec.ts | industry-1 live preview rotates, zooms and resets without writing progress | PASS | 27.7 |
| 3 | revo-briefing.e2e.spec.ts | industry-2 briefing fits four viewports and keeps every original objective readable | PASS | 20.9 |
| 4 | revo-briefing.e2e.spec.ts | industry-2 live preview rotates, zooms and resets without writing progress | PASS | 16.3 |
| 5 | revo-briefing.e2e.spec.ts | briefing fallback preserves the static scene and CTA when WebGL is blocked | PASS | 4.0 |
| 6 | revo-briefing.e2e.spec.ts | touch controls remain reachable and context loss restores the image | PASS | 3.2 |
| 7 | revo-design.e2e.spec.ts | canonical visual reference captures information and the three laboratory stages | PASS | 116.9 |
| 8 | revo-design.e2e.spec.ts | camera focus is keyboard accessible, reversible, and never changes learning evidence | PASS | 26.4 |
| 9 | revo-design.e2e.spec.ts | touch and keyboard can read, navigate and close the inspector without covering the scene | PASS | 15.8 |
| 10 | revo-design.e2e.spec.ts | electrical inspector returns focus to the part list and keeps the inspection saved | PASS | 18.9 |
| 11 | revo-exploration.e2e.spec.ts | era 1: floating card, responsive sheet, progress, resize and keyboard | PASS | 52.8 |
| 12 | revo-exploration.e2e.spec.ts | era 1: real orbit, zoom and reset preserve image composition | PASS | 18.9 |
| 13 | revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 1440×900 | PASS | 19.9 |
| 14 | revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 1280×720 | PASS | 20.0 |
| 15 | revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 390×844 | PASS | 12.2 |
| 16 | revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 320×568 | PASS | 10.1 |
| 17 | revo-exploration.e2e.spec.ts | era 2: floating card, responsive sheet, progress, resize and keyboard | PASS | 41.6 |
| 18 | revo-exploration.e2e.spec.ts | era 2: real orbit, zoom and reset preserve image composition | PASS | 17.0 |
| 19 | revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 1440×900 | PASS | 13.1 |
| 20 | revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 1280×720 | PASS | 11.3 |
| 21 | revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 390×844 | PASS | 8.7 |
| 22 | revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 320×568 | PASS | 12.9 |
| 23 | revo-exploration.e2e.spec.ts | both eras retain touch sheet controls and keyboard content without WebGL | PASS | 6.8 |
| 24 | revo-exploration.e2e.spec.ts | uap: hotspot tap opens information; hovering alone does not inspect | PASS | 7.5 |
| 25 | revo-exploration.e2e.spec.ts | listrik: geometry can be selected directly on the touch canvas | PASS | 4.6 |
| 26 | revo-exploration.e2e.spec.ts | listrik: narrow-screen camera framing keeps the supply directly tappable | PASS | 3.6 |
| 27 | revo-filling.e2e.spec.ts | mechanism and raised gauge render from multiple angles; pause freezes actual geometry | PASS | 64.0 |
| 28 | revo-filling.e2e.spec.ts | coal pile mesh, shovel, firebox and water pump share exactly-once resource actions | PASS | 26.4 |
| 29 | revo-filling.e2e.spec.ts | rapid input, capacity limits and keyboard controls remain consistent | PASS | 40.3 |
| 30 | revo-filling.e2e.spec.ts | pause and help suspend filling; navigation cancels it without granting resources | PASS | 24.2 |
| 31 | revo-filling.e2e.spec.ts | mobile taps and accessible controls fit compact viewports during filling | PASS | 14.6 |
| 32 | revo-filling.e2e.spec.ts | accessible filling remains playable on mobile when WebGL is unavailable | PASS | 14.2 |
| 33 | revo-journey.e2e.spec.ts | main menu → era selection → briefing → existing factory, with both back routes | PASS | 16.1 |
| 34 | revo-journey.e2e.spec.ts | unfinished eras explain their disabled state and have no playable route | PASS | 2.2 |
| 35 | revo-journey.e2e.spec.ts | keyboard navigation activates each available transition and scrolls the era list | PASS | 7.0 |
| 36 | revo-journey.e2e.spec.ts | era selection and briefing fit target viewports with accessible internal scrolling | PASS | 84.7 |
| 37 | revo-menu-routing.e2e.spec.ts | Main Menu → Briefing industry-1 → Back returns to canonical menu | PASS | 11.5 |
| 38 | revo-menu-routing.e2e.spec.ts | Main Menu → Briefing industry-2 → Back returns to canonical menu | PASS | 8.8 |
| 39 | revo-menu-routing.e2e.spec.ts | legacy era route redirects to Main Menu and stays out of browser history | PASS | 2.9 |
| 40 | revo-menu-routing.e2e.spec.ts | mobile Main Menu can enter a briefing and return to Main Menu | PASS | 3.0 |
| 41 | revo-menu.e2e.spec.ts | main menu fills desktop, tablet, mobile and short viewports without scrolling | PASS | 18.4 |
| 42 | revo-menu.e2e.spec.ts | help supports keyboard opening, focus containment, Escape and focus restoration | PASS | 14.2 |
| 43 | revo-menu.e2e.spec.ts | journey navigation pauses the machine and preserves exploration, resources, production and sound preference | PASS | 147.5 |
| 44 | revo-menu.e2e.spec.ts | era cards show static scene previews and only available eras can be opened | PASS | 12.9 |
| 45 | revo-menu.e2e.spec.ts | menu progress, display setting and about use working accessible dialogs | PASS | 18.8 |
| 46 | revo-polish.e2e.spec.ts | audio is opt-in, uses one context, preserves Indonesian transcript and saved preference | PASS | 19.0 |
| 47 | revo-polish.e2e.spec.ts | engine sound follows simulation pause and stops on menu navigation | PASS | 19.2 |
| 48 | revo-polish.e2e.spec.ts | captures REVO-007 screens and a short interactive demo recording | PASS | 26.8 |
| 49 | revo-polish.e2e.spec.ts | screen transitions move keyboard focus and reduced motion removes entrance animations | PASS | 8.9 |
| 50 | revo-ui.e2e.spec.ts | resource colors, focus, disabled states and feedback remain readable through real filling | PASS | 26.4 |
| 51 | revo-ui.e2e.spec.ts | reflection distinguishes selection from evaluation, retains contrast and preserves scoring | PASS | 38.7 |
| 52 | revo-ui.e2e.spec.ts | assembly immediate checks explain mistakes, keep readable cards and move keyboard focus on success | PASS | 9.1 |
| 53 | revo-ui.e2e.spec.ts | complete interface remains reachable at 1920x1080 | PASS | 125.7 |
| 54 | revo-ui.e2e.spec.ts | complete interface remains reachable at 1440x900 | PASS | 94.0 |
| 55 | revo-ui.e2e.spec.ts | complete interface remains reachable at 1366x768 | PASS | 79.4 |
| 56 | revo-ui.e2e.spec.ts | complete interface remains reachable at 1280x720 | PASS | 78.1 |
| 57 | revo-ui.e2e.spec.ts | complete interface remains reachable at 390x844 | PASS | 49.5 |
| 58 | revo-ui.e2e.spec.ts | complete interface remains reachable at 320x568 | PASS | 43.3 |
| 59 | revo.e2e.spec.ts | the 3D transmission hotspot explains the real drive path and belts follow the paused engine | PASS | 76.8 |
| 60 | revo.e2e.spec.ts | exploration counts unique inspections and unlocks Assembly after all five and Experiment after assembly | PASS | 17.8 |
| 61 | revo.e2e.spec.ts | manual pause, guidance and stage changes freeze the machine until Experiment resumes | PASS | 51.8 |
| 62 | revo.e2e.spec.ts | desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz | PASS | 65.3 |
| 63 | revo.e2e.spec.ts | resource controls, depleted fuel, and excessive pressure produce honest safety feedback | PASS | 110.2 |
| 64 | revo.e2e.spec.ts | mobile: the 390px layout, component inspection, and machine controls remain usable | PASS | 23.4 |
| 65 | revo.e2e.spec.ts | fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes | PASS | 100.1 |
| 66 | revo-assembly.e2e.spec.ts | keyboard selection, wrong placement, duplicates and assembly-only reset | PASS | 13.4 |
| 67 | revo-assembly.e2e.spec.ts | 3D raycast dragging rejects wrong and missed sockets, snaps, and releases controls | PASS | 25.2 |
| 68 | revo-assembly.e2e.spec.ts | all knowledge checks require understanding; retries unlock a stopped existing simulator | PASS | 27.7 |
| 69 | revo-assembly.e2e.spec.ts | pause, help dialog, menu and return retain assembly and prevent actions | PASS | 17.4 |
| 70 | revo-assembly.e2e.spec.ts | assembly fits desktop, tablet, phone and short landscape without document scrolling | PASS | 17.8 |
| 71 | revo-assembly.e2e.spec.ts | pausing during a captured drag cancels placement and allows a fresh drag | PASS | 13.6 |
| 72 | revo-assembly.e2e.spec.ts | changing stage during a drag restores exploration camera and future assembly dragging | PASS | 15.1 |
| 73 | revo-assembly.e2e.spec.ts | tap alternative installs parts and completes checks on a compact screen | PASS | 12.1 |
| 74 | revo-cross-era.e2e.spec.ts | menu resumes each validated era and resets only the explicitly confirmed era | PASS | 10.0 |
| 75 | revo-cross-era.e2e.spec.ts | both HUDs expose keyboard objectives, truthful stage status, and safe return navigation | PASS | 5.9 |
| 76 | revo-cross-era.e2e.spec.ts | visual comparison of the shared menu at six desktop and mobile viewports | PASS | 8.8 |
| 77 | revo-cross-era.e2e.spec.ts | visual comparison of steam briefing, exploration and objectives at six viewports | PASS | 25.2 |
| 78 | revo-cross-era.e2e.spec.ts | visual comparison of electric briefing, exploration and objectives at six viewports | PASS | 24.2 |
| 79 | revo-cross-era.e2e.spec.ts | visual comparison of steam assembly and concept feedback at six viewports | PASS | 15.7 |
| 80 | revo-cross-era.e2e.spec.ts | visual comparison of electric assembly and concept feedback at six viewports | PASS | 13.9 |
| 81 | revo-electric-experiment.e2e.spec.ts | direct route rejects missing checks and forged progress; V2 assembly opens idle without invented evidence | PASS | 11.7 |
| 82 | revo-electric-experiment.e2e.spec.ts | records four exact causal observations, restores them stopped, and resets without touching other learning | PASS | 27.3 |
| 83 | revo-electric-experiment.e2e.spec.ts | real 3D motion respects Start, interruption, reduced motion, dialog, hidden page and route changes | PASS | 61.3 |
| 84 | revo-electric-experiment.e2e.spec.ts | captures all four conditions and completion at six full-screen viewports | PASS | 48.7 |
| 85 | revo-electric-experiment.e2e.spec.ts | records all observations on the SVG and status controls without WebGL | PASS | 3.7 |
| 86 | revo-industry-2.e2e.spec.ts | opens briefing from the menu; 3D pick and keyboard unlock Explore only after seven distinct parts | PASS | 21.2 |
| 87 | revo-industry-2.e2e.spec.ts | reload, inter-era navigation, one canvas and reset preserve both independent saves | PASS | 29.1 |
| 88 | revo-industry-2.e2e.spec.ts | rejects JSON rusak without granting access | PASS | 3.4 |
| 89 | revo-industry-2.e2e.spec.ts | rejects versi tidak didukung without granting access | PASS | 3.3 |
| 90 | revo-industry-2.e2e.spec.ts | rejects tahap palsu without granting access | PASS | 4.5 |
| 91 | revo-industry-2.e2e.spec.ts | repairs fabricated readiness, duplicate and foreign part IDs | PASS | 4.7 |
| 92 | revo-industry-2.e2e.spec.ts | persists repairs of current-schema evidence before another interaction or reload | PASS | 6.2 |
| 93 | revo-industry-2.e2e.spec.ts | unwritable storage keeps actual exploration in the session and reports its reload limit | PASS | 7.0 |
| 94 | revo-industry-2.e2e.spec.ts | a failed repair write still revokes invalid prerequisites and preserves the original save | PASS | 3.0 |
| 95 | revo-industry-2.e2e.spec.ts | losing a live WebGL context preserves inspected evidence and permits DOM completion | PASS | 7.5 |
| 96 | revo-industry-2.e2e.spec.ts | DOM fallback with WebGL blocked still teaches and records all seven parts | PASS | 4.4 |
| 97 | revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1440×900 | PASS | 7.2 |
| 98 | revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1366×768 | PASS | 5.8 |
| 99 | revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1280×720 | PASS | 4.9 |
| 100 | revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 390×844 | PASS | 4.0 |
| 101 | revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 320×568 | PASS | 3.4 |
| 102 | revo-industry-2.e2e.spec.ts | rejects wrong and duplicate pairs; retains links and accepted checks after reload | PASS | 25.4 |
| 103 | revo-industry-2.e2e.spec.ts | direct route denies forged V2 exploration; repairs malformed assembly evidence | PASS | 5.9 |
| 104 | revo-industry-2.e2e.spec.ts | migrates V1 with seven explored IDs and creates no Assembly evidence | PASS | 4.6 |
| 105 | revo-industry-2.e2e.spec.ts | keyboard completes Assembly without WebGL and shows the connection diagram with reduced motion | PASS | 12.0 |
| 106 | revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1440×900 with reachable controls and visible keyboard focus | PASS | 8.3 |
| 107 | revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1366×768 with reachable controls and visible keyboard focus | PASS | 7.0 |
| 108 | revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1280×720 with reachable controls and visible keyboard focus | PASS | 7.2 |
| 109 | revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 390×844 with reachable controls and visible keyboard focus | PASS | 4.9 |
| 110 | revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 320×568 with reachable controls and visible keyboard focus | PASS | 4.0 |
| 111 | revo-industry-2.e2e.spec.ts | tap the 3D model and DOM controls and toggle all three path views | PASS | 3.5 |
| 112 | revo-industry-2.e2e.spec.ts | touch finishes all five connections and checks using the structured list | PASS | 10.5 |
| 113 | revo-learning.e2e.spec.ts | objectives use readable briefing cards and a keyboard accessible pausing dialog | PASS | 17.2 |
| 114 | revo-learning.e2e.spec.ts | real output and T inspection unlock reflection below 100, then summary displays measured evidence and actual score | PASS | 25.8 |
| 115 | revo-learning.e2e.spec.ts | unsafe history survives reload and machine reset; explicit experiment retry keeps exploration and assembly | PASS | 6.3 |
| 116 | revo-learning.e2e.spec.ts | lecturer viewport 1920×1080 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 17.9 |
| 117 | revo-learning.e2e.spec.ts | lecturer viewport 1440×900 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 14.4 |
| 118 | revo-learning.e2e.spec.ts | lecturer viewport 1366×768 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 12.8 |
| 119 | revo-learning.e2e.spec.ts | lecturer viewport 1280×720 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 13.3 |
| 120 | revo-learning.e2e.spec.ts | lecturer viewport 390×844 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 9.0 |
| 121 | revo-learning.e2e.spec.ts | lecturer viewport 320×568 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | 6.5 |
| 122 | revo-learning.e2e.spec.ts | transmission learning remains reachable when WebGL is lost | PASS | 7.9 |
| 123 | revo-progress.e2e.spec.ts | fresh menu hides Continue and real exploration progress survives menu navigation and reload | PASS | 17.6 |
| 124 | revo-progress.e2e.spec.ts | partial assembly and completed knowledge checks reconstruct their visual and stage state after reload | PASS | 19.4 |
| 125 | revo-progress.e2e.spec.ts | incomplete experiment reload starts stopped with safe default resources and no unfinished filling | PASS | 15.8 |
| 126 | revo-progress.e2e.spec.ts | completed experiment restores safely and reopens a saved checked reflection answer | PASS | 8.0 |
| 127 | revo-progress.e2e.spec.ts | completed result survives reload, permits imperfect scores, and confirms whole-level replay | PASS | 7.5 |
| 128 | revo-progress.e2e.spec.ts | level-completion screen stays fullscreen without document scrolling at compact and wide sizes | PASS | 3.7 |
