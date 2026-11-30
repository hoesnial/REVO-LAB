# REVO-009B.4B/C — Laporan Regresi

> Catatan arsip Git: tautan raw trace/video menuju metadata arsip lokal beserta checksum; binary aslinya tetap dipertahankan di luar Git.

Tanggal: **30 November 2026, Asia/Jakarta**. **158 kasus browser lulus pada candidate final**, digabung dari 17 file/batch. Unit **155 PASS**. Typecheck/lint/build PASS; audit dependency produksi 0 kerentanan pada waktu pemeriksaan. [JSON hasil lengkap](revo-009b4bc-media/2026-11-30/final-summary.json).

## Identitas dan protokol

- Source digest: ea79a676590a839b0ab86a5f7f95fda5a3c9d9c18c078a9851ef867aad5c02d0
- Production build: sGoVKfbVj3N_l7oq63zvI
- Quality gates: candidate-r03; seluruh enam proses exit 0.
- Chromium Headless Shell 153.0.8010.12, Playwright revision 1243, Windows. Umumnya SwiftShader; kasus video demo memakai pengecualian Intel D3D11 yang sudah ada.
- Satu worker, retry runner 0, timeout default kasus 180 detik, expect 10 detik, aksi 15 detik. Override kasus yang sudah ada, termasuk canonical visual 240 detik, dipertahankan; tidak dinaikkan untuk meloloskan kegagalan.
- Trace retain-on-failure, DOM/action/source aktif; ARIA snapshot per-action dan screenshot framebuffer trace tetap nonaktif sesuai baseline recovery. Assertion a11y dan screenshot eksplisit tetap berjalan.
- QA memakai salinan source terisolasi di work/revo-009b4bc-candidate agar .next milik dev server pengguna tidak tertimpa. Dependency immutable di-hardlink; tidak menjalankan install/upgrade. Cache QA privat. next-env.d.ts workspace pengguna dipertahankan.
- Source/config/tests dibekukan selama batch. SHA file kedua root, build ID, inventaris dan SHA harness diverifikasi. Hasil source lama/diagnostik terfilter dikeluarkan dari agregat akhir. Ini agregat lintas batch, bukan satu proses monolitik.

## Cakupan hasil akhir

| File | Hasil | Batch terpilih |
| --- | --- | --- |
| revo-assembly.e2e.spec.ts | 8 PASS | full-b08-r02 |
| revo-briefing.e2e.spec.ts | 6 PASS | full-b09-r02 |
| revo-cross-era.e2e.spec.ts | 7 PASS | full-b04-r02 |
| revo-design.e2e.spec.ts | 4 PASS | full-b05-r02 |
| revo-electric-experiment.e2e.spec.ts | 5 PASS | full-b03-r03 |
| revo-electric-reflection.e2e.spec.ts | 30 PASS | full-b01-r03 |
| revo-exploration.e2e.spec.ts | 16 PASS | full-b10-r02 |
| revo-filling.e2e.spec.ts | 6 PASS | full-b11-r01 |
| revo-industry-2.e2e.spec.ts | 27 PASS | full-b02-r03 |
| revo-journey.e2e.spec.ts | 4 PASS | full-b12-r01 |
| revo-learning.e2e.spec.ts | 10 PASS | full-b13-r01 |
| revo-menu-routing.e2e.spec.ts | 4 PASS | full-b14-r01 |
| revo-menu.e2e.spec.ts | 5 PASS | full-b07-r02 |
| revo-polish.e2e.spec.ts | 4 PASS | full-b15-r02 |
| revo-progress.e2e.spec.ts | 6 PASS | full-b16-r01 |
| revo-ui.e2e.spec.ts | 9 PASS | full-b17-r01 |
| revo.e2e.spec.ts | 7 PASS | full-b06-r02 |

Jumlah **158 PASS, 0 FAIL, 0 SKIP, retry runner 0 pada batch terpilih**. Semua 128 judul baseline tetap, ditambah 30 kasus baru; tidak ada judul hilang/duplikat/tambahan asing. Dua file unit baru menyumbang 41 kasus bermakna. [Inventaris awal/final](revo-009b4bc-media/2026-11-30/browser-inventory.json).

## Riwayat yang tidak digabung menjadi angka akhir

| Eksekusi | Hasil aktual | Tindak lanjut |
| --- | --- | --- |
| Pemeriksaan TypeScript awal | TS2683 pada helper pengujian fallback | Beri anotasi this:HTMLCanvasElement; gate final lulus. |
| candidate-r01 + feature-r01 | Enam gate lulus, 155 unit; 30 browser baru PASS | Hasil source lama, dikeluarkan dari agregat final. |
| full-b02-r01 | Dihentikan sengaja setelah 23 PASS, 0 FAIL, 4 belum selesai | Review 320 px menemukan istilah kontrak/kode di feedback siswa dan huruf opsi pucat. Bahasa feedback diperbaiki, rationale internal dihilangkan dari UI, revisi bank 2 dan ink kontras; tambah tes kontras, build ulang dan ulang cakupan source baru. |
| full-b03-r01 | 2 PASS, 1 FAIL, 2 tidak dijalankan setelah fail-fast | Exact PNG equality setelah reduced motion gagal; trace/screenshot/log dipertahankan. Tidak ada assertion/tolerance/timeout/retry diubah. |
| motion-diag-r01…r04 | Empat run privat masing-masing 1 PASS | Aksi/assertion/protokol 900 ms sama, ditambah penyimpanan PNG/rect. Keempat reduced PNG byte-identik, 0 piksel berubah. Tidak dihitung dalam 158. |
| full-b03-r02 | File asli lengkap 5 PASS pada source/build sama | Satu pengulangan manual file yang gagal. Kasus gerak lulus; ini tidak membuktikan akar masalah sudah diperbaiki. |
| full-b10-r01 | 6 PASS, 1 FAIL, 9 belum dijalankan | Tes lintas era membaca key legacy I2 sehingga panjang explored undefined. Kondisi UI sudah mencapai 7/7. Pemilihan key diperbarui untuk I2; 5/7 assertion dan semua langkah I1 tetap. Snapshot briefing ditambah V4; kamera diberi invariant V4 tanpa menghapus legacy assertion. Kode aplikasi tidak berubah. |
| Preflight candidate-r03 | Source guard menolak sebelum gate/test dimulai | Peluncuran pemeriksaan terlalu dini saat persiapan QA belum selesai. Menunggu persiapan exit 0, lalu menjalankan enam gate baru; tidak ada hasil produk yang dianggap gagal/lulus dari penolakan guard ini. |
| candidate-r03 dan 17 batch baru | Enam gate dan seluruh 158 kasus diulang | Semua hasil 99 PASS candidate-r02 dikeluarkan dari agregat final setelah tiga tes campuran berubah. Tidak ada penggabungan lintas digest/build. |
| full-b15-r01 | 0 PASS, 1 FAIL, 3 belum dijalankan | Klik hotspot ketel timeout 15 detik sesudah scroll, sebelum assertion audio. Screenshot menampilkan hotspot dan tidak ada modal penutup; trace belum membuktikan akar masalah. Tidak ada perubahan source, force click atau timeout. |
| full-b15-r02 | File asli lengkap 4 PASS pada source/build sama | Satu rerun manual file audio/polish; kondisi klik transien belum dibuktikan sudah diperbaiki. Bukti failure tetap disimpan. |

**Ada dua pengulangan manual file** untuk investigasi gerak listrik dan klik sebelum audio, walaupun retry otomatis Playwright tetap 0. Jangan mengutip angka 158 sebagai “seluruh run tanpa kegagalan atau rerun”. Perbedaan gambar awal belum terulang; pasangan PNG asli yang gagal tidak disimpan, sehingga lokasi perubahan tidak dapat dibuktikan. Hipotesis repaint kamera HTML belum terbukti; helper/animasi tidak diubah. Penyebab timeout klik juga belum terbukti. Risiko ketidakstabilan tes/render/input masih terbuka dan memerlukan pengukuran host/CI representatif. [Analisis gambar](revo-009b4bc-media/2026-11-30/motion-diagnostic-analysis.json), [trace gambar](REVO-ARCHIVED-ARTIFACTS.md#artifact-25), [analisis klik](revo-009b4bc-media/2026-11-30/audio-click-failure-analysis.json), [trace klik](REVO-ARCHIVED-ARTIFACTS.md#artifact-24).

## Kontrak tes lama dan matriks B.4A

Enam file I2/campuran disesuaikan: revo-industry-2, revo-electric-experiment, revo-cross-era, revo-exploration, revo-briefing dan revo-design. Fixture legacy dipisah dari key V4, reset kini tombstone, flag selesai dihitung alih-alih diharapkan tersimpan, rute Reflection/Completed kini guarded 200 alih-alih 404. Tes repair menunggu consent. Eksplorasi membaca key aktif I2 dengan I1 tetap sama; briefing memeriksa tiga key, kamera memeriksa V4 sekaligus legacy. Judul 128 asli dipertahankan; kode/assertion tes khusus Industri 1.0 dan helper canvas tidak diubah. Assertion dalam tes campuran dipertahankan atau diperkuat sesuai kontrak aktif. [Rincian adaptasi](revo-009b4bc-media/2026-11-30/test-contract-adaptation.json), [diagnosis key](revo-009b4bc-media/2026-11-30/exploration-key-failure-analysis.json).

65 TC-B4A merupakan protokol rencana terpisah, bukan 65 tes tambahan yang boleh dijumlah ke 158. Dokumen B.4A tetap snapshot NOT RUN pada waktu spesifikasi. Suite baru menguji risiko yang sama lewat kasus gabungan/parameter; laporan ini hanya memberi PASS pada nama kasus yang benar-benar dijalankan di bawah. Tidak ada klaim 65 protokol formal sudah dijalankan satu per satu. TC008 memiliki perbedaan UX yang dijelaskan di laporan implementasi; TC051 screen reader, TC060 persetujuan guru dan TC061 review pedagogis tetap NOT RUN. Kemiripan tes otomatis tidak menggantikan langkah manual tersebut.

## Kasus browser aktual terpilih

| File | Nama kasus aktual | Status | Bukti batch |
| --- | --- | --- | --- |
| revo-assembly.e2e.spec.ts | keyboard selection, wrong placement, duplicates and assembly-only reset | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | 3D raycast dragging rejects wrong and missed sockets, snaps, and releases controls | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | all knowledge checks require understanding; retries unlock a stopped existing simulator | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | pause, help dialog, menu and return retain assembly and prevent actions | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | assembly fits desktop, tablet, phone and short landscape without document scrolling | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | pausing during a captured drag cancels placement and allows a fresh drag | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | changing stage during a drag restores exploration camera and future assembly dragging | PASS | full-b08-r02 |
| revo-assembly.e2e.spec.ts | tap alternative installs parts and completes checks on a compact screen | PASS | full-b08-r02 |
| revo-briefing.e2e.spec.ts | industry-1 briefing fits four viewports and keeps every original objective readable | PASS | full-b09-r02 |
| revo-briefing.e2e.spec.ts | industry-1 live preview rotates, zooms and resets without writing progress | PASS | full-b09-r02 |
| revo-briefing.e2e.spec.ts | industry-2 briefing fits four viewports and keeps every original objective readable | PASS | full-b09-r02 |
| revo-briefing.e2e.spec.ts | industry-2 live preview rotates, zooms and resets without writing progress | PASS | full-b09-r02 |
| revo-briefing.e2e.spec.ts | briefing fallback preserves the static scene and CTA when WebGL is blocked | PASS | full-b09-r02 |
| revo-briefing.e2e.spec.ts | touch controls remain reachable and context loss restores the image | PASS | full-b09-r02 |
| revo-cross-era.e2e.spec.ts | menu resumes each validated era and resets only the explicitly confirmed era | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | both HUDs expose keyboard objectives, truthful stage status, and safe return navigation | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | visual comparison of the shared menu at six desktop and mobile viewports | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | visual comparison of steam briefing, exploration and objectives at six viewports | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | visual comparison of electric briefing, exploration and objectives at six viewports | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | visual comparison of steam assembly and concept feedback at six viewports | PASS | full-b04-r02 |
| revo-cross-era.e2e.spec.ts | visual comparison of electric assembly and concept feedback at six viewports | PASS | full-b04-r02 |
| revo-design.e2e.spec.ts | canonical visual reference captures information and the three laboratory stages | PASS | full-b05-r02 |
| revo-design.e2e.spec.ts | camera focus is keyboard accessible, reversible, and never changes learning evidence | PASS | full-b05-r02 |
| revo-design.e2e.spec.ts | touch and keyboard can read, navigate and close the inspector without covering the scene | PASS | full-b05-r02 |
| revo-design.e2e.spec.ts | electrical inspector returns focus to the part list and keeps the inspection saved | PASS | full-b05-r02 |
| revo-electric-experiment.e2e.spec.ts | direct route rejects missing checks and forged progress; V2 assembly opens idle without invented evidence | PASS | full-b03-r03 |
| revo-electric-experiment.e2e.spec.ts | records four exact causal observations, restores them stopped, and resets without touching other learning | PASS | full-b03-r03 |
| revo-electric-experiment.e2e.spec.ts | real 3D motion respects Start, interruption, reduced motion, dialog, hidden page and route changes | PASS | full-b03-r03 |
| revo-electric-experiment.e2e.spec.ts | captures all four conditions and completion at six full-screen viewports | PASS | full-b03-r03 |
| revo-electric-experiment.e2e.spec.ts | records all observations on the SVG and status controls without WebGL | PASS | full-b03-r03 |
| revo-electric-reflection.e2e.spec.ts | answer selection, wrong feedback, focus and disabled states retain readable contrast | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | direct routes cannot create completion from visits, missing observations or forged flags | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | selection, checked feedback, immutable answers and backward review remain distinct | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | unchecked draft survives reload and menu resume without submitting itself | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | submitted 0/4 restores the actual result without a mastery threshold | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | submitted 1/4 restores the actual result without a mastery threshold | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | submitted 4/4 restores the actual result without a mastery threshold | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | retry keeps the old result, resumes its draft and accepts a lower latest score | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | cancel retry and reset reflection use confirmation and preserve upstream evidence | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | experiment and assembly resets revoke reflection and retain the independent steam save | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | whole-era reset persists a tombstone, removes legacy and never resurrects it on reload | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | legacy V1 migration preserves bytes and does not invent later evidence | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | legacy V2 migration preserves bytes and does not invent later evidence | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | legacy V3 migration preserves bytes and does not invent later evidence | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | unsupported or corrupt V4 is preserved without a stale legacy fallback: broken JSON | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | unsupported or corrupt V4 is preserved without a stale legacy fallback: {"version":999} | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | supported V4 repairs require consent and discard a forged result while keeping real observations | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | failed writes preserve a visible session result without promising reload persistence | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | real cross-tab changes freeze mutations until the stale tab reloads | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | a failed legacy cleanup keeps the reset tombstone authoritative and warns clearly | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | keyboard, focus and reduced-motion flow need no WebGL canvas | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 1920x1080 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 1440x900 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 1366x768 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 1280x720 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 768x1024 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 390x844 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 320x568 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | reflection and completed fit 844x390 with separate scrolling and reachable actions | PASS | full-b01-r03 |
| revo-electric-reflection.e2e.spec.ts | an unseeded journey completes actual exploration, assembly, observations and reflection | PASS | full-b01-r03 |
| revo-exploration.e2e.spec.ts | era 1: floating card, responsive sheet, progress, resize and keyboard | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 1: real orbit, zoom and reset preserve image composition | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 1440×900 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 1280×720 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 390×844 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 1: completion dock and Assembly navigation fit 320×568 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: floating card, responsive sheet, progress, resize and keyboard | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: real orbit, zoom and reset preserve image composition | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 1440×900 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 1280×720 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 390×844 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | era 2: completion dock and Assembly navigation fit 320×568 | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | both eras retain touch sheet controls and keyboard content without WebGL | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | uap: hotspot tap opens information; hovering alone does not inspect | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | listrik: geometry can be selected directly on the touch canvas | PASS | full-b10-r02 |
| revo-exploration.e2e.spec.ts | listrik: narrow-screen camera framing keeps the supply directly tappable | PASS | full-b10-r02 |
| revo-filling.e2e.spec.ts | mechanism and raised gauge render from multiple angles; pause freezes actual geometry | PASS | full-b11-r01 |
| revo-filling.e2e.spec.ts | coal pile mesh, shovel, firebox and water pump share exactly-once resource actions | PASS | full-b11-r01 |
| revo-filling.e2e.spec.ts | rapid input, capacity limits and keyboard controls remain consistent | PASS | full-b11-r01 |
| revo-filling.e2e.spec.ts | pause and help suspend filling; navigation cancels it without granting resources | PASS | full-b11-r01 |
| revo-filling.e2e.spec.ts | mobile taps and accessible controls fit compact viewports during filling | PASS | full-b11-r01 |
| revo-filling.e2e.spec.ts | accessible filling remains playable on mobile when WebGL is unavailable | PASS | full-b11-r01 |
| revo-industry-2.e2e.spec.ts | opens briefing from the menu; 3D pick and keyboard unlock Explore only after seven distinct parts | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | reload, inter-era navigation, one canvas and reset preserve both independent saves | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | rejects JSON rusak without granting access | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | rejects versi tidak didukung without granting access | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | rejects tahap palsu without granting access | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | repairs fabricated readiness, duplicate and foreign part IDs | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | persists repairs of current-schema evidence before another interaction or reload | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | unwritable storage keeps actual exploration in the session and reports its reload limit | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | a failed repair write still revokes invalid prerequisites and preserves the original save | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | losing a live WebGL context preserves inspected evidence and permits DOM completion | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | DOM fallback with WebGL blocked still teaches and records all seven parts | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1440×900 | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1366×768 | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 1280×720 | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 390×844 | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 briefing and exploration fit 320×568 | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | rejects wrong and duplicate pairs; retains links and accepted checks after reload | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | direct route denies forged V2 exploration; repairs malformed assembly evidence | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | migrates V1 with seven explored IDs and creates no Assembly evidence | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | keyboard completes Assembly without WebGL and shows the connection diagram with reduced motion | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1440×900 with reachable controls and visible keyboard focus | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1366×768 with reachable controls and visible keyboard focus | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 1280×720 with reachable controls and visible keyboard focus | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 390×844 with reachable controls and visible keyboard focus | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | Industry 2.0 assembly fits 320×568 with reachable controls and visible keyboard focus | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | tap the 3D model and DOM controls and toggle all three path views | PASS | full-b02-r03 |
| revo-industry-2.e2e.spec.ts | touch finishes all five connections and checks using the structured list | PASS | full-b02-r03 |
| revo-journey.e2e.spec.ts | main menu → era selection → briefing → existing factory, with both back routes | PASS | full-b12-r01 |
| revo-journey.e2e.spec.ts | unfinished eras explain their disabled state and have no playable route | PASS | full-b12-r01 |
| revo-journey.e2e.spec.ts | keyboard navigation activates each available transition and scrolls the era list | PASS | full-b12-r01 |
| revo-journey.e2e.spec.ts | era selection and briefing fit target viewports with accessible internal scrolling | PASS | full-b12-r01 |
| revo-learning.e2e.spec.ts | objectives use readable briefing cards and a keyboard accessible pausing dialog | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | real output and T inspection unlock reflection below 100, then summary displays measured evidence and actual score | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | unsafe history survives reload and machine reset; explicit experiment retry keeps exploration and assembly | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 1920×1080 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 1440×900 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 1366×768 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 1280×720 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 390×844 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | lecturer viewport 320×568 preserves readable objectives and fullscreen workspace with internal scrolling | PASS | full-b13-r01 |
| revo-learning.e2e.spec.ts | transmission learning remains reachable when WebGL is lost | PASS | full-b13-r01 |
| revo-menu-routing.e2e.spec.ts | Main Menu → Briefing industry-1 → Back returns to canonical menu | PASS | full-b14-r01 |
| revo-menu-routing.e2e.spec.ts | Main Menu → Briefing industry-2 → Back returns to canonical menu | PASS | full-b14-r01 |
| revo-menu-routing.e2e.spec.ts | legacy era route redirects to Main Menu and stays out of browser history | PASS | full-b14-r01 |
| revo-menu-routing.e2e.spec.ts | mobile Main Menu can enter a briefing and return to Main Menu | PASS | full-b14-r01 |
| revo-menu.e2e.spec.ts | main menu fills desktop, tablet, mobile and short viewports without scrolling | PASS | full-b07-r02 |
| revo-menu.e2e.spec.ts | help supports keyboard opening, focus containment, Escape and focus restoration | PASS | full-b07-r02 |
| revo-menu.e2e.spec.ts | journey navigation pauses the machine and preserves exploration, resources, production and sound preference | PASS | full-b07-r02 |
| revo-menu.e2e.spec.ts | era cards show static scene previews and only available eras can be opened | PASS | full-b07-r02 |
| revo-menu.e2e.spec.ts | menu progress, display setting and about use working accessible dialogs | PASS | full-b07-r02 |
| revo-polish.e2e.spec.ts | audio is opt-in, uses one context, preserves Indonesian transcript and saved preference | PASS | full-b15-r02 |
| revo-polish.e2e.spec.ts | engine sound follows simulation pause and stops on menu navigation | PASS | full-b15-r02 |
| revo-polish.e2e.spec.ts | captures REVO-007 screens and a short interactive demo recording | PASS | full-b15-r02 |
| revo-polish.e2e.spec.ts | screen transitions move keyboard focus and reduced motion removes entrance animations | PASS | full-b15-r02 |
| revo-progress.e2e.spec.ts | fresh menu hides Continue and real exploration progress survives menu navigation and reload | PASS | full-b16-r01 |
| revo-progress.e2e.spec.ts | partial assembly and completed knowledge checks reconstruct their visual and stage state after reload | PASS | full-b16-r01 |
| revo-progress.e2e.spec.ts | incomplete experiment reload starts stopped with safe default resources and no unfinished filling | PASS | full-b16-r01 |
| revo-progress.e2e.spec.ts | completed experiment restores safely and reopens a saved checked reflection answer | PASS | full-b16-r01 |
| revo-progress.e2e.spec.ts | completed result survives reload, permits imperfect scores, and confirms whole-level replay | PASS | full-b16-r01 |
| revo-progress.e2e.spec.ts | level-completion screen stays fullscreen without document scrolling at compact and wide sizes | PASS | full-b16-r01 |
| revo-ui.e2e.spec.ts | resource colors, focus, disabled states and feedback remain readable through real filling | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | reflection distinguishes selection from evaluation, retains contrast and preserves scoring | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | assembly immediate checks explain mistakes, keep readable cards and move keyboard focus on success | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 1920x1080 | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 1440x900 | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 1366x768 | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 1280x720 | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 390x844 | PASS | full-b17-r01 |
| revo-ui.e2e.spec.ts | complete interface remains reachable at 320x568 | PASS | full-b17-r01 |
| revo.e2e.spec.ts | the 3D transmission hotspot explains the real drive path and belts follow the paused engine | PASS | full-b06-r02 |
| revo.e2e.spec.ts | exploration counts unique inspections and unlocks Assembly after all five and Experiment after assembly | PASS | full-b06-r02 |
| revo.e2e.spec.ts | manual pause, guidance and stage changes freeze the machine until Experiment resumes | PASS | full-b06-r02 |
| revo.e2e.spec.ts | desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz | PASS | full-b06-r02 |
| revo.e2e.spec.ts | resource controls, depleted fuel, and excessive pressure produce honest safety feedback | PASS | full-b06-r02 |
| revo.e2e.spec.ts | mobile: the 390px layout, component inspection, and machine controls remain usable | PASS | full-b06-r02 |
| revo.e2e.spec.ts | fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes | PASS | full-b06-r02 |

## Yang belum diperiksa

Perangkat sekolah fisik, Firefox/Safari, pembaca layar formal, profiling heap/GPU panjang, clean-install CI, validasi guru dan penelitian efektivitas. localStorage bukan nilai resmi. Frame listrik membatasi delta 50 ms, sehingga potensi perlambatan FPS rendah tetap technical debt lama. Tidak ada hasil siswa buatan atau jaminan penerimaan publikasi.
