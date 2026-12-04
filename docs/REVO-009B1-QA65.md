**Pembaruan verifikasi — 29 November 2026:** Seluruh 65 kasus tambahan telah ditindaklanjuti. Verifikasi baru mencakup semua 128 kasus browser asli dalam 16 batch pada sumber aplikasi saat ini: **128 PASS, 0 FAIL, 0 SKIP**, tanpa retry. Seluruh 19 kegagalan QA65 awal telah lulus. Typecheck, lint, build, dan 114 unit test PASS; audit produksi 0 kerentanan. Lihat [laporan QA19 terbaru](REVO-009B1-QA19-fixes.md). Isi di bawah dipertahankan sebagai riwayat hasil sebelumnya.

> Catatan arsip Git: tautan raw trace/video menuju metadata arsip lokal beserta checksum; binary aslinya tetap dipertahankan di luar Git.

# REVO-009B.1 — QA lanjutan 65 skenario

**Hasil: 46 PASS, 19 FAIL, 0 SKIP dari 65 skenario. Verdict suite lengkap: REVISE.**

Seluruh 65 kasus yang belum dijalankan pada checkpoint sebelumnya telah dicoba dalam satu run lengkap. Gabungan dengan 63 kasus PASS sebelumnya mencakup **128 kasus unik: 109 PASS, 19 FAIL, 0 SKIP**. Angka 128 adalah agregat beberapa run, bukan satu eksekusi suite penuh.

Tanggal kerja mengikuti konteks pengguna: **25 November 2026, Asia/Jakarta**. Waktu mulai aktual JSON: `2026-11-25T14:30:24.703Z`; durasi run lengkap: **67.4 menit**. Tidak ada commit, push, atau deployment.

## Lingkup dan integritas

Permintaan lanjutan adalah menjalankan 65 tes terlebih dahulu. Kode aplikasi, dependensi, konfigurasi Playwright, dan assertion tes tidak diubah dalam pekerjaan QA ini. Build produksi yang sudah lolos checkpoint dipakai kembali. Hash 13 berkas kode/konfigurasi tes yang tercantum pada manifest checkpoint tetap cocok; seluruh 10 berkas tes dalam seleksi ini juga identik dengan HEAD. Bukti: [source-integrity.json](revo-009b1-media/qa65-2026-11-25/validation/source-integrity.json).

Typecheck, lint, build, 105 unit test, dan audit produksi nol kerentanan adalah hasil checkpoint sebelumnya, **tidak dijalankan ulang** pada QA ini. Laporan sebelumnya tetap menjadi catatan lingkup B.1; hasil baru ini membatasi kesimpulan untuk suite browser lengkap. Reflection 2.0 tidak dikembangkan dalam tugas ini.

## Lingkungan dan reproduksi

Windows, Next.js 16.4.6, production server `127.0.0.1:3001`, Edge/Chromium dengan SwiftShader/WebGL, 1 worker, tanpa retry. Viewport default 1440×1100, reduced motion, expect timeout 10 detik, action timeout 15 detik, timeout kasus default 180 detik (tes tertentu memiliki override sendiri). Browser dari konfigurasi: `local Chromium (see config)`.

Harness menjalankan server produksi, menunggu HTTP siap, mengeksekusi 10 berkas, menyimpan JSON/log/progres bertahap, dan menghentikan server miliknya setelah selesai. FFmpeg Playwright dipasang di direktori kerja untuk tes rekaman. Peluncuran pertama terputus setelah satu PASS; run lengkap ini dimulai ulang dari awal dan satu hasil awal itu tidak dihitung dua kali.

Untuk reproduksi pada checkout dan build yang sama, letakkan isi folder [runner](revo-009b1-media/qa65-2026-11-25/runner/remaining-65-files.json) di folder `work` sejajar dengan `REVO-LAB`, sediakan FFmpeg Playwright pada `work/playwright-browsers`, lalu jalankan dari direktori induk repositori:

```powershell
node work/run-remaining-65.cjs
```

Alternatif, mulai server produksi pada port 3001 lalu gunakan CLI di root repositori. Daftar 10 berkas dipasok persis dari [remaining-65-files.json](revo-009b1-media/qa65-2026-11-25/runner/remaining-65-files.json):

```powershell
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path (Resolve-Path '../work').Path 'playwright-browsers'
node node_modules/@playwright/test/cli.js install ffmpeg
$qaFiles = Get-Content -Raw -LiteralPath 'docs/revo-009b1-media/qa65-2026-11-25/runner/remaining-65-files.json' | ConvertFrom-Json
node node_modules/@playwright/test/cli.js test --config playwright.revo.config.ts @qaFiles
```

Run ini memakai rendering perangkat lunak dan sejumlah kasus memuat banyak screenshot. Batas waktu yang tercapai tetap dicatat FAIL; dugaan pengaruh kinerja tidak mengubah hasil dan belum mengisolasi penyebab.

## Hasil per berkas

| Berkas | Total | PASS | FAIL | SKIP |
| --- | ---: | ---: | ---: | ---: |
| revo-exploration.e2e.spec.ts | 16 | 15 | 1 | 0 |
| revo-briefing.e2e.spec.ts | 6 | 6 | 0 | 0 |
| revo-menu-routing.e2e.spec.ts | 4 | 4 | 0 | 0 |
| revo.e2e.spec.ts | 7 | 2 | 5 | 0 |
| revo-menu.e2e.spec.ts | 5 | 4 | 1 | 0 |
| revo-journey.e2e.spec.ts | 4 | 0 | 4 | 0 |
| revo-filling.e2e.spec.ts | 6 | 3 | 3 | 0 |
| revo-polish.e2e.spec.ts | 4 | 2 | 2 | 0 |
| revo-ui.e2e.spec.ts | 9 | 7 | 2 | 0 |
| revo-design.e2e.spec.ts | 4 | 3 | 1 | 0 |
| **Total** | **65** | **46** | **19** | **0** |

## Temuan dan urutan tindak lanjut

- **Batas waktu kasus/screenshot: 5 kasus.**
- **Keadaan visual/simulasi perlu investigasi: 7 kasus.**
- **Kontrak tes rute/UI lama: 7 kasus.**

Prioritaskan indikator pengisian yang belum selesai dan laju produksi yang tidak mencapai kondisi tunggu. Berikutnya perbarui kontrak tes rute/UI yang terbukti mengacu pada layar lama, sambil mempertahankan cakupan perilaku setara. Untuk kasus kamera dan batas waktu screenshot, isolasi aksi yang gagal dan profil rendering sebelum mengubah batas waktu. Jalankan ulang kasus gagal setelah perbaikan, lalu nilai kembali gate suite penuh.

Bukti sumber tersedia pada [cuplikan checkout](revo-009b1-media/qa65-2026-11-25/validation/source-excerpts.md). Clock simulasi memakai requestAnimationFrame dan membatasi delta tiap frame ke 0,25 detik; frame yang lambat dapat membuat waktu simulasi berbeda dari waktu nyata. Ini adalah kemungkinan yang perlu diuji, **belum kesimpulan penyebab** seluruh kegagalan pengisian atau produksi.

Kegagalan tunggu pada sebuah kasus menghentikan langkah berikutnya; nama kasus tidak membuktikan seluruh perilaku di dalamnya rusak. Klasifikasi di bawah mempertahankan hasil FAIL asli dan membedakan bukti dari inferensi.

<a id="case-7"></a>

### 7. canonical visual reference captures information and the three laboratory stages

Tes: `tests/revo-design.e2e.spec.ts:58`. Status mentah: **timedOut**; durasi 280.4 detik. Kategori: **Batas waktu kasus/screenshot**.

Kasus monolitik mencapai batas 240 detik saat page.evaluate. Sumber tes mencoba 48 kombinasi screenshot layar/tahap/viewport dalam satu kasus. Tidak ada assertion layout yang dilaporkan gagal sebelum batas waktu ini. Rendering perangkat lunak mungkin berpengaruh, tetapi penyebab belum diisolasi dan kasus tetap FAIL.

Tindak lanjut: Profil durasi per langkah dan pertahankan semua pemeriksaan bila memecah kasus menjadi unit yang lebih kecil. Jangan menyatakan 48 kombinasi lolos dari screenshot parsial.

Lokasi error yang dilaporkan runner: `revo-design.e2e.spec.ts:24:16`.

```text
Test timeout of 240000ms exceeded.

Error: page.evaluate: Test timeout of 240000ms exceeded.

  22 |   for (const [width,height] of sizes) {
  23 |     await page.setViewportSize({width,height});
> 24 |     await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
     |                ^
  25 |     expect(await page.evaluate(()=>[document.documentElement.scrollWidth<=innerWidth,document.documentElement.scrollHeight<=innerHeight,scrollY===0])).toEqual([true,true,true]);
  26 |     if (name === "explore-2") {
  27 |       const overlap = await page.locator(".electric-paths button").evaluateAll(buttons => {
    at shots (D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-design.e2e.spec.ts:24:16)
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-design.e2e.spec.ts:73:171
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/07/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-02).

<a id="case-12"></a>

### 12. era 1: real orbit, zoom and reset preserve image composition

Tes: `tests/revo-exploration.e2e.spec.ts:103`. Status mentah: **failed**; durasi 25.8 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Kasus Industry 1.0 berhenti pada pra-kondisi gambar awal di sumber baris 106: polling screenshot kanvas untuk standar deviasi channel di atas 15 mengalami timeout predicate 10 detik. Langkah orbit, zoom dan reset setelahnya belum dijalankan. Ini bukan kegagalan assertion gerakan kamera. Kasus kamera Industry 2.0 pada berkas yang sama lulus.

Tindak lanjut: Periksa kesiapan render dan pengambilan screenshot pertama pada trace Industry 1.0 sebelum menilai aksi kamera.

Lokasi error yang dilaporkan runner: `revo-exploration.e2e.spec.ts:106:174`.

```text
Error: Timeout 10000ms exceeded while waiting on the predicate

  104 |     await enter(page, era); await expect(canvas(page)).toBeVisible();
  105 |     const image = async () => sharp(await canvas(page).screenshot()).resize(160,100).removeAlpha().raw().toBuffer();
> 106 |     await expect.poll(async () => { const stats = await sharp(await canvas(page).screenshot()).stats(); return Math.max(...stats.channels.map(channel => channel.stdev)); }).toBeGreaterThan(15);
      |                                                                                                                                                                              ^
  107 |     await page.getByRole("button", { name: era === 1 ? "Reset kamera" : "Atur ulang kamera", exact: true }).click();
  108 |     await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  109 |     const original = await image();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-exploration.e2e.spec.ts:106:174
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/12/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/12/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-03).

<a id="case-27"></a>

### 27. mechanism and raised gauge render from multiple angles; pause freezes actual geometry

Tes: `tests/revo-filling.e2e.spec.ts:37`. Status mentah: **timedOut**; durasi 198.8 detik. Kategori: **Batas waktu kasus/screenshot**.

Kasus mekanisme, sudut pandang dan geometri jeda mencapai timeout kasus 180 detik. Hasil ini belum membuktikan bagian mekanisme atau geometri tertentu salah; urutan aksi terakhir ada pada trace.

Tindak lanjut: Ukur waktu screenshot dan pergantian sudut, lalu uji titik terakhir secara terisolasi.

```text
Test timeout of 180000ms exceeded.
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/27/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-04).

<a id="case-29"></a>

### 29. rapid input, capacity limits and keyboard controls remain consistent

Tes: `tests/revo-filling.e2e.spec.ts:94`. Status mentah: **failed**; durasi 80.6 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Setelah input keyboard dan klik berulang saat tombol nonaktif, progressbar 'Pengisian bahan bakar' masih berjumlah 1 ketika diharapkan 0 setelah 10 detik. Kasus berhenti sebelum pemeriksaan kapasitas penuh; hasil ini tidak membuktikan batas kapasitas salah.

Tindak lanjut: Investigasi penyelesaian pengisian dan waktu tick pada rendering lambat; pertahankan pemeriksaan exactly-once dan kapasitas.

Lokasi error yang dilaporkan runner: `revo-filling.e2e.spec.ts:102:40`.

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true })
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true }) with timeout 10000ms
  - waiting for getByRole('progressbar', { name: 'Pengisian bahan bakar', exact: true })
    19 × locator resolved to 1 element
       - unexpected value "1"


  100 |   const box = await add.boundingBox(); if (!box) throw new Error("Missing fuel control");
  101 |   for (let i = 0; i < 8; i++) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
> 102 |   await expect(progress(page, "coal")).toHaveCount(0); await expect(fuel(page)).toHaveAttribute("aria-valuenow", "50");
      |                                        ^
  103 |   for (let i = 0; i < 4; i++) await fill(page, "coal");
  104 |   await expect(fuel(page)).toHaveAttribute("aria-valuenow", "100");
  105 |   await add.click(); await expect(progress(page, "coal")).toHaveCount(0); await expect(page.locator(".revo-live-feedback")).toContainText("penuh");
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-filling.e2e.spec.ts:102:40
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/29/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/29/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-05).

<a id="case-30"></a>

### 30. pause and help suspend filling; navigation cancels it without granting resources

Tes: `tests/revo-filling.e2e.spec.ts:112`. Status mentah: **failed**; durasi 117.7 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Setelah dialog Panduan belajar ditutup, progressbar 'Pengisian air' masih berjumlah 1 ketika diharapkan 0 setelah 10 detik (langkah sumber baris 129). Bagian pembatalan melalui perpindahan tahap dan kembali ke menu belum tercapai. Pengisian bahan bakar sesudah resume sudah melewati pemeriksaan sebelumnya dalam kasus ini.

Tindak lanjut: Isolasi kelanjutan pengisian setelah menutup dialog. Pisahkan validasi pembatalan navigasi saat investigasi agar tidak tertutup kegagalan awal.

Lokasi error yang dilaporkan runner: `revo-filling.e2e.spec.ts:129:41`.

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('progressbar', { name: 'Pengisian air', exact: true })
Expected: 0
Received: 1
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" getByRole('progressbar', { name: 'Pengisian air', exact: true }) with timeout 10000ms
  - waiting for getByRole('progressbar', { name: 'Pengisian air', exact: true })
    17 × locator resolved to 1 element
       - unexpected value "1"


  127 |   await expect(progress(page, "water")).toHaveAttribute("aria-valuenow", waterFrozen!);
  128 |   await page.getByRole("dialog", { name: "Panduan belajar", exact: true }).getByRole("button", { name: "Tutup dialog", exact: true }).click();
> 129 |   await expect(progress(page, "water")).toHaveCount(0); await expect(water(page)).toHaveAttribute("aria-valuenow", "80");
      |                                         ^
  130 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
  131 |   await page.getByRole("tab", { name: /Eksplorasi/ }).click();
  132 |   await page.getByRole("tab", { name: /Eksperimen/ }).click();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-filling.e2e.spec.ts:129:41
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/30/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/30/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-06).

<a id="case-33"></a>

### 33. main menu → era selection → briefing → existing factory, with both back routes

Tes: `tests/revo-journey.e2e.spec.ts:35`. Status mentah: **failed**; durasi 16.2 detik. Kategori: **Kontrak tes rute/UI lama**.

Tes mengharapkan URL /revo-lab/eras tetapi aplikasi berada di /revo-lab. Sumber src/app/revo-lab/eras/page.tsx:5 memang mengalihkan rute lama ke menu. Empat tes revo-menu-routing yang memeriksa alur menu dan redirect saat ini lulus. Ini adalah ketidakcocokan kontrak tes lama yang terkonfirmasi oleh sumber, bukan bukti bahwa menu kanonis gagal dibuka.

Tindak lanjut: Perbarui jalur perjalanan dan back navigation berdasarkan menu kanonis sambil mempertahankan cakupan kedua era.

Lokasi error yang dilaporkan runner: `revo-journey.e2e.spec.ts:38:22`.

```text
Error: expect(page).toHaveURL(expected) failed

Expected pattern: /\/revo-lab\/eras$/
Received string:  "http://127.0.0.1:3001/revo-lab"
Timeout: 10000ms

Call log:
  - Expect "toHaveURL" with timeout 10000ms
    23 × locator resolved to <html lang="id">…</html>
       - unexpected value "http://127.0.0.1:3001/revo-lab"


  36 |   await page.goto("/revo-lab");
  37 |   await openEraSelection(page);
> 38 |   await expect(page).toHaveURL(/\/revo-lab\/eras$/);
     |                      ^
  39 |   await expect(page.getByRole("heading", { name: "JELAJAHI EMPAT REVOLUSI INDUSTRI" })).toBeVisible();
  40 |   await expect(page.locator(".revo-experience")).toHaveAttribute("data-revo-screen", "era-select");
  41 |   await expect(page.getByRole("article")).toHaveCount(4);
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-journey.e2e.spec.ts:38:22
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/33/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/33/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-07).

<a id="case-34"></a>

### 34. unfinished eras explain their disabled state and have no playable route

Tes: `tests/revo-journey.e2e.spec.ts:71`. Status mentah: **failed**; durasi 11.1 detik. Kategori: **Kontrak tes rute/UI lama**.

Tautan 'Jelajahi Era' berjumlah 0, sedangkan tes mengharapkan 1. Menu saat ini menempatkan kartu era langsung di /revo-lab dan /eras mengalihkan ke sana. Kasus tidak mencapai seluruh pemeriksaan era terkunci; tes menu lain yang memeriksa gating era lulus.

Tindak lanjut: Ganti jalur masuk usang dengan kartu era pada menu, lalu jalankan kembali pemeriksaan akses era yang belum tersedia.

Lokasi error yang dilaporkan runner: `revo-journey.e2e.spec.ts:73:79`.

```text
Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('link', { name: 'Jelajahi Era', exact: true })
Expected: 1
Received: 0
Timeout:  10000ms

Call log:
  - Expect "toHaveCount" getByRole('link', { name: 'Jelajahi Era', exact: true }) with timeout 10000ms
  - waiting for getByRole('link', { name: 'Jelajahi Era', exact: true })
    22 × locator resolved to 0 elements
       - unexpected value "0"


  71 | test("unfinished eras explain their disabled state and have no playable route", async ({ page, request }) => {
  72 |   await page.goto("/revo-lab/eras");
> 73 |   await expect(page.getByRole("link", { name: "Jelajahi Era", exact: true })).toHaveCount(1);
     |                                                                               ^
  74 |   await expect(page.getByRole("article", { name: "THE AGE OF ELECTRICITY", exact: true }).getByRole("link", { name: "Buka Briefing 2.0" })).toHaveAttribute("href", "/revo-lab/industry-2/briefing");
  75 |   for (const [id, title] of [["industry-3", "THE AGE OF AUTOMATION"], ["industry-4", "THE AGE OF INTELLIGENCE"]]) {
  76 |     const card = page.getByRole("article", { name: title, exact: true });
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-journey.e2e.spec.ts:73:79
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/34/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/34/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-08).

<a id="case-35"></a>

### 35. keyboard navigation activates each available transition and scrolls the era list

Tes: `tests/revo-journey.e2e.spec.ts:91`. Status mentah: **failed**; durasi 23.4 detik. Kategori: **Kontrak tes rute/UI lama**.

Fokus keyboard timeout 15 detik pada tautan 'Jelajahi Era' yang tidak ada pada menu saat ini. Bagian transisi dan scrolling sesudahnya tidak dijalankan.

Tindak lanjut: Pertahankan pengujian keyboard dengan target menu kanonis dan urutan fokus yang berlaku saat ini.

Lokasi error yang dilaporkan runner: `revo-journey.e2e.spec.ts:100:18`.

```text
TimeoutError: locator.focus: Timeout 15000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Jelajahi Era', exact: true })


   98 |   await page.keyboard.press("Enter");
   99 |   const enterEra = page.getByRole("link", { name: "Jelajahi Era", exact: true });
> 100 |   await enterEra.focus();
      |                  ^
  101 |   await page.keyboard.press("Enter");
  102 |   await expect(page).toHaveURL(/\/revo-lab\/industry-1\/briefing$/);
  103 |   await page.getByRole("link", { name: "Kembali ke Pilih Era", exact: true }).focus();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-journey.e2e.spec.ts:100:18
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/35/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/35/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-09).

<a id="case-36"></a>

### 36. era selection and briefing fit target viewports with accessible internal scrolling

Tes: `tests/revo-journey.e2e.spec.ts:118`. Status mentah: **failed**; durasi 11.1 detik. Kategori: **Kontrak tes rute/UI lama**.

Selector .revo-flow-header tidak ditemukan setelah membuka /eras yang kini redirect ke menu. Tes masih memakai struktur layar pemilih era lama, sehingga kegagalan ini tidak membuktikan overflow halaman briefing.

Tindak lanjut: Uji batas viewport menu dan briefing melalui rute saat ini tanpa menghapus pemeriksaan scroll dan akses keyboard.

Lokasi error yang dilaporkan runner: `revo-journey.e2e.spec.ts:24:25`.

```text
Error: expect(locator).toBeVisible() failed

Locator: locator('.revo-flow-header')
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.revo-flow-header') with timeout 10000ms
  - waiting for locator('.revo-flow-header')


  22 |
  23 | async function assertFitsViewport(page: Page, locator: Locator) {
> 24 |   await expect(locator).toBeVisible();
     |                         ^
  25 |   const box = await locator.boundingBox();
  26 |   const viewport = page.viewportSize()!;
  27 |   expect(box).not.toBeNull();
    at assertFitsViewport (D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-journey.e2e.spec.ts:24:25)
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-journey.e2e.spec.ts:124:11
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/36/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/36/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-10).

<a id="case-43"></a>

### 43. journey navigation pauses the machine and preserves exploration, resources, production and sound preference

Tes: `tests/revo-menu.e2e.spec.ts:87`. Status mentah: **failed**; durasi 154.5 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Polling produksi mengharapkan nilai lebih besar dari 1, tetapi tetap 1 setelah 30 detik. Kasus berhenti sebelum meninggalkan laboratorium ke menu; karena itu hasil ini tidak membuktikan sumber daya hilang ketika navigasi.

Tindak lanjut: Isolasi kemajuan simulasi dan clock sebelum menilai persistensi saat meninggalkan menu.

Lokasi error yang dilaporkan runner: `revo-menu.e2e.spec.ts:104:114`.

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 1
Received:   1

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  102 |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
  103 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
> 104 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(1);
      |                                                                                                                  ^
  105 |   await page.getByRole("link", { name: "Kembali ke Menu", exact: true }).click();
  106 |   await expect(page).toHaveURL(/\/revo-lab$/);
  107 |   await expect(page.getByRole("button", { name: "Progres Saya", exact: true })).toBeVisible();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-menu.e2e.spec.ts:104:114
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/43/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-11).

<a id="case-46"></a>

### 46. audio is opt-in, uses one context, preserves Indonesian transcript and saved preference

Tes: `tests/revo-polish.e2e.spec.ts:49`. Status mentah: **failed**; durasi 28.2 detik. Kategori: **Kontrak tes rute/UI lama**.

Tes membuka tahap Explore lalu mengharapkan tombol 'Aktifkan suara'. Tombol itu tidak tersedia bagi locator role. Sumber exploration.css:12 menyembunyikan .revo-lab-tools di Explore; kontrol audio berada di dalamnya. Ini mengonfirmasi ketidakcocokan tahap/UI tes. Kasus engine sound pada tahap simulasi lulus; pemeriksaan transcript dan preferensi setelah langkah awal belum tercapai.

Tindak lanjut: Tentukan cakupan audio untuk tahap yang menampilkan kontrol, lalu pertahankan pemeriksaan opt-in, satu AudioContext, transcript dan preferensi.

Lokasi error yang dilaporkan runner: `revo-polish.e2e.spec.ts:67:83`.

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator: getByRole('button', { name: 'Aktifkan suara', exact: true })
Expected: "false"
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toHaveAttribute" getByRole('button', { name: 'Aktifkan suara', exact: true }) with timeout 10000ms
  - waiting for getByRole('button', { name: 'Aktifkan suara', exact: true })


  65 |   await page.goto("/revo-lab/industry-1");
  66 |   await page.getByRole("button", { name: "Jelajahi Ketel uap", exact: true }).click();
> 67 |   await expect(page.getByRole("button", { name: "Aktifkan suara", exact: true })).toHaveAttribute("aria-pressed", "false");
     |                                                                                   ^
  68 |   expect(await page.evaluate(() => (window as Window & { __revoAudioContexts?: number }).__revoAudioContexts)).toBe(0);
  69 |
  70 |   await page.getByRole("button", { name: "Aktifkan suara", exact: true }).click();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-polish.e2e.spec.ts:67:83
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/46/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/46/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-12).

<a id="case-49"></a>

### 49. screen transitions move keyboard focus and reduced motion removes entrance animations

Tes: `tests/revo-polish.e2e.spec.ts:217`. Status mentah: **failed**; durasi 20.2 detik. Kategori: **Kontrak tes rute/UI lama**.

Tes mengharapkan heading 'JELAJAHI EMPAT REVOLUSI INDUSTRI' menerima fokus, tetapi heading layar pemilih era lama itu tidak ada. Pengujian berhenti sebelum seluruh transisi reduced-motion; hasil ini bukan bukti bahwa reduced-motion rusak.

Tindak lanjut: Perbarui target fokus sesuai menu kanonis lalu jalankan seluruh assertion transisi dan reduced-motion.

Lokasi error yang dilaporkan runner: `revo-polish.e2e.spec.ts:224:89`.

```text
Error: expect(locator).toBeFocused() failed

Locator: getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' })
Expected: focused
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeFocused" getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' }) with timeout 10000ms
  - waiting for getByRole('heading', { name: 'JELAJAHI EMPAT REVOLUSI INDUSTRI' })


  222 |   expect(await page.locator(".revo-menu-era-intro").evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  223 |   await openEraSelection(page);
> 224 |   await expect(page.getByRole("heading", { name: "JELAJAHI EMPAT REVOLUSI INDUSTRI" })).toBeFocused();
      |                                                                                         ^
  225 |   expect(await page.locator(".revo-era-intro").evaluate(element => getComputedStyle(element).animationName)).toBe("none");
  226 |   await page.getByRole("link", { name: "Jelajahi Era", exact: true }).click();
  227 |   await expect(page.getByRole("heading", { name: "Era Mesin Uap", exact: true })).toBeFocused();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-polish.e2e.spec.ts:224:89
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/49/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/49/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-13).

<a id="case-50"></a>

### 50. resource colors, focus, disabled states and feedback remain readable through real filling

Tes: `tests/revo-ui.e2e.spec.ts:66`. Status mentah: **failed**; durasi 52.9 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Meter 'Persediaan air' tetap 65 ketika diharapkan 80 setelah pengisian. Assertion warna/kontras bukan penyebab kegagalan yang dilaporkan. Kasus pengisian melalui mesh/pompa dan versi mobile pada berkas filling lulus, sehingga jangan mengubah nilai air atau aturan sumber daya hanya berdasarkan satu kegagalan ini.

Tindak lanjut: Periksa kapan pengisian dimulai/selesai dan apakah clock aktif pada setup kasus ini.

Lokasi error yang dilaporkan runner: `revo-ui.e2e.spec.ts:81:82`.

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Persediaan air', exact: true })
Expected: "80"
Received: "65"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Persediaan air', exact: true }) with timeout 10000ms
  - waiting for getByRole('meter', { name: 'Persediaan air', exact: true })
    17 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="65" aria-valuemax="100" class="revo-meter-track" aria-label="Persediaan air">…</div>
       - unexpected value "65"


  79 |   await expect(page.getByRole("progressbar", { name: "Pengisian air", exact: true })).toBeVisible();
  80 |   await expect(fuel).toBeDisabled(); await readable(fuel);
> 81 |   await expect(page.getByRole("meter", { name: "Persediaan air", exact: true })).toHaveAttribute("aria-valuenow", "80");
     |                                                                                  ^
  82 |   await expect(water).toBeEnabled();
  83 |   await expect(page.locator(".revo-control-feedback")).toContainText("Air ditambahkan");
  84 |   await fuel.click(); await expect(page.getByRole("meter", { name: "Bahan bakar", exact: true })).toHaveAttribute("aria-valuenow", "50");
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-ui.e2e.spec.ts:81:82
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/50/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/50/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-14).

<a id="case-53"></a>

### 53. complete interface remains reachable at 1920x1080

Tes: `tests/revo-ui.e2e.spec.ts:135`. Status mentah: **timedOut**; durasi 194.4 detik. Kategori: **Batas waktu kasus/screenshot**.

Kasus mencapai timeout 180 detik saat page.screenshot, setelah font dinyatakan siap. Ini adalah batas waktu pengambilan gambar, bukan assertion layout yang gagal. Kasus antarmuka pada 1440×900, 1366×768, 1280×720 dan 390×844 lulus dalam run yang sama.

Tindak lanjut: Profil screenshot 1920×1080 secara terisolasi; pertahankan pemeriksaan seluruh layar yang belum tercapai.

Lokasi error yang dilaporkan runner: `revo-ui.e2e.spec.ts:139:70`.

```text
Test timeout of 180000ms exceeded.

Error: page.screenshot: Test timeout of 180000ms exceeded.
Call log:
  - taking page screenshot
  - waiting for fonts to load...
  - fonts loaded


  137 |     const folder = `test-results/revo/revo-008r1-1/${width}`; await mkdir(folder, { recursive: true });
  138 |     const measurements: unknown[] = [];
> 139 |     async function shot(name: string) { await fits(page); await page.screenshot({ path: `${folder}/${name}.png` }); }
      |                                                                      ^
  140 |     await page.goto('/revo-lab'); await target(page.getByRole('link',{name:'Jelajahi Industri 1.0',exact:true}));
  141 |     const menuImage = page.locator('[data-era="industry-1"] .revo-menu-era-art img');
  142 |     await expect(menuImage).toBeVisible();
    at shot (D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-ui.e2e.spec.ts:139:70)
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo-ui.e2e.spec.ts:176:73
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/53/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-15).

<a id="case-59"></a>

### 59. the 3D transmission hotspot explains the real drive path and belts follow the paused engine

Tes: `tests/revo.e2e.spec.ts:76`. Status mentah: **timedOut**; durasi 241.8 detik. Kategori: **Batas waktu kasus/screenshot**.

Kasus tercatat timedOut pada batas 180 detik. Pada pemeriksaan terakhir setelah Hentikan mesin, meter Kecepatan diharapkan 0 dalam 15 detik tetapi masih 1. Log menunjukkan nilainya turun dari 11 menuju 1, sehingga bukan bukti clock berhenti sama sekali atau mesin tidak pernah berhenti. Pemeriksaan gambar setelah kecepatan nol belum tercapai.

Tindak lanjut: Isolasi perlambatan mesin dan budget waktu skenario pada rendering perangkat lunak. Bedakan laju simulasi dengan waktu nyata sebelum mengubah assertion.

Lokasi error yang dilaporkan runner: `revo.e2e.spec.ts:127:77`.

```text
Test timeout of 180000ms exceeded.

Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Kecepatan', exact: true })
Expected: "0"
Received: "1"
Timeout:  15000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Kecepatan', exact: true }) with timeout 15000ms
  - waiting for getByRole('meter', { name: 'Kecepatan', exact: true })
    3 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="11" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "11"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="9" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "9"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="8" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "8"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="6" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "6"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="5" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "5"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="4" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "4"
    2 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="3" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "3"
    3 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="2" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
      - unexpected value "2"
    - locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="1" aria-valuemax="100" aria-label="Kecepatan" class="revo-meter-track">…</div>
    - unexpected value "1"


  125 |   // Coasting follows the simulation clock, which caps long frames. Under a
  126 |   // loaded software renderer, wall time alone does not prove the engine rests.
> 127 |   await expect(page.getByRole("meter", { name: "Kecepatan", exact: true })).toHaveAttribute("aria-valuenow", "0", { timeout: 15_000 });
      |                                                                             ^
  128 |   const settled = await page.screenshot({ clip: machinery });
  129 |   await page.screenshot({ clip: machinery, path: path.join(screenshots, "power-transmission-coast-a.png") });
  130 |   await page.waitForTimeout(900);
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:127:77
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/59/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-16).

<a id="case-61"></a>

### 61. manual pause, guidance and stage changes freeze the machine until Experiment resumes

Tes: `tests/revo.e2e.spec.ts:174`. Status mentah: **failed**; durasi 117.0 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Pada langkah awal setelah Nyalakan mesin, produksi tetap 1 ketika tes menunggu nilai lebih besar dari 1 selama 30 detik (sumber baris 179). Kasus belum mencapai klik Jeda simulasi, Panduan belajar, maupun pergantian tahap. Ini tidak membuktikan freeze/resume pada ketiga jalur tersebut rusak.

Tindak lanjut: Investigasi kemajuan produksi dan clock pada setup ini, kemudian jalankan pemeriksaan pause/resume secara terpisah.

Lokasi error yang dilaporkan runner: `revo.e2e.spec.ts:179:114`.

```text
Error: expect(received).toBeGreaterThan(expected)

Expected: > 1
Received:   1

Call Log:
- Timeout 30000ms exceeded while waiting on the predicate

  177 |   await finishAssembly(page);
  178 |   await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
> 179 |   await expect.poll(async () => Number(await page.getByTestId("production").textContent()), { timeout: 30_000 }).toBeGreaterThan(1);
      |                                                                                                                  ^
  180 |
  181 |   await page.getByRole("button", { name: "Jeda simulasi", exact: true }).click();
  182 |   await expect(page.getByRole("button", { name: "Lanjutkan simulasi", exact: true })).toBeVisible();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:179:114
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/61/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/61/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-17).

<a id="case-62"></a>

### 62. desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz

Tes: `tests/revo.e2e.spec.ts:207`. Status mentah: **timedOut**; durasi 212.5 detik. Kategori: **Batas waktu kasus/screenshot**.

Alur desktop penuh mencapai timeout kasus 180 detik saat locator.click pada 'Informasi Transmisi Tenaga'. Tombol ditemukan di DOM, tetapi call log terakhir masih menunggu visible/enabled/stable. Batas waktu keseluruhan tidak mengisolasi apakah anggaran langkah sebelumnya habis atau hotspot memiliki masalah interaksi. Kelulusan bagian pengamatan aman dan kuis tidak dapat disimpulkan dari kasus ini.

Tindak lanjut: Periksa trace pada langkah hotspot setelah interaksi kamera dan profil waktu langkah sebelumnya. Pertahankan cakupan pengamatan serta skor kuis pada pengujian ulang.

Lokasi error yang dilaporkan runner: `revo.e2e.spec.ts:278:89`.

```text
Test timeout of 180000ms exceeded.

Error: locator.click: Test timeout of 180000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Informasi Transmisi Tenaga', exact: true })
    - locator resolved to <button type="button" title="Transmisi Tenaga" aria-label="Informasi Transmisi Tenaga" class="revo-scene-hotspot revo-transmission-hotspot">T</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable


  276 |     await page.screenshot({ clip, path: path.join(screenshots, "mechanism-frame-b.png") });
  277 |     await expect(page.getByRole("button", { name: "Lanjut ke Refleksi", exact: true })).toBeDisabled();
> 278 |     await page.getByRole("button", { name: "Informasi Transmisi Tenaga", exact: true }).click();
      |                                                                                         ^
  279 |     await page.getByRole("button", { name: "Kembali ke mesin", exact: true }).click();
  280 |     await expect(page.getByRole("button", { name: "Lanjut ke Refleksi", exact: true })).toBeEnabled();
  281 |     expect(Number(await page.getByTestId("production").textContent())).toBeLessThan(100);
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:278:89
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:255:3
```

Bukti: [error-context](revo-009b1-media/qa65-2026-11-25/failures/62/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-18).

<a id="case-63"></a>

### 63. resource controls, depleted fuel, and excessive pressure produce honest safety feedback

Tes: `tests/revo.e2e.spec.ts:329`. Status mentah: **failed**; durasi 97.3 detik. Kategori: **Keadaan visual/simulasi perlu investigasi**.

Pada langkah pertama pengisian bahan bakar, meter tetap 35 ketika diharapkan 50 setelah 10 detik (sumber baris 336). Kasus berhenti sebelum pemeriksaan kehabisan bahan bakar, tekanan tinggi, emergency stop dan pemulihan; hasil ini belum membuktikan sistem pengaman pada bagian tersebut salah.

Tindak lanjut: Isolasi penyelesaian pengisian pada setup ini dan jalankan skenario keselamatan secara mandiri agar tetap terukur ketika pengisian gagal.

Lokasi error yang dilaporkan runner: `revo.e2e.spec.ts:336:22`.

```text
Error: expect(locator).toHaveAttribute(expected) failed

Locator:  getByRole('meter', { name: 'Bahan bakar', exact: true })
Expected: "50"
Received: "35"
Timeout:  10000ms

Call log:
  - Expect "toHaveAttribute" getByRole('meter', { name: 'Bahan bakar', exact: true }) with timeout 10000ms
  - waiting for getByRole('meter', { name: 'Bahan bakar', exact: true })
    17 × locator resolved to <div role="meter" aria-valuemin="0" aria-valuenow="35" aria-valuemax="100" class="revo-meter-track" aria-label="Bahan bakar">…</div>
       - unexpected value "35"


  334 |   const water = page.getByRole("meter", { name: "Persediaan air", exact: true });
  335 |   await page.getByRole("button", { name: "Tambah bahan bakar", exact: true }).click();
> 336 |   await expect(fuel).toHaveAttribute("aria-valuenow", "50");
      |                      ^
  337 |   await page.getByRole("button", { name: "Kurangi bahan bakar", exact: true }).click();
  338 |   await expect(fuel).toHaveAttribute("aria-valuenow", "40");
  339 |   await page.getByRole("button", { name: "Tambah air", exact: true }).click();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:336:22
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/63/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/63/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-19).

<a id="case-65"></a>

### 65. fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes

Tes: `tests/revo.e2e.spec.ts:413`. Status mentah: **failed**; durasi 95.0 detik. Kategori: **Kontrak tes rute/UI lama**.

Pada iterasi desktop, tes mencari tombol 'Ulangi seluruh level' hanya di dalam .revo-workspace-actions, tetapi elemen itu tidak ditemukan pada scope tersebut. Sumber RevoLab.tsx:318 menempatkan tombol reset level pada bilah aksi game, di luar .revo-workspace-actions yang dimulai pada baris 347. Ini adalah selector container lama yang terkonfirmasi. Tiga viewport berikutnya belum dicapai; bukan bukti seluruh layout HUD gagal.

Tindak lanjut: Perbarui scope tombol reset level sesuai posisinya saat ini sambil mempertahankan pemeriksaan akses dan seluruh empat viewport.

Lokasi error yang dilaporkan runner: `revo.e2e.spec.ts:457:94`.

```text
Error: expect(locator).toBeVisible() failed

Locator: getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true })
Expected: visible
Timeout: 10000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true }) with timeout 10000ms
  - waiting for getByRole('region', { name: 'Laboratorium interaktif' }).locator('.revo-workspace-actions').getByRole('button', { name: 'Ulangi seluruh level', exact: true })


  455 |       await expect(tools.getByRole("button", { name: "Aktifkan suara", exact: true })).toBeVisible();
  456 |       await expect(tools.getByRole("button", { name: "Reset mesin", exact: true })).toBeVisible();
> 457 |       await expect(tools.getByRole("button", { name: "Ulangi seluruh level", exact: true })).toBeVisible();
      |                                                                                              ^
  458 |       await expect(tools.getByRole("button", { name: "Jeda simulasi", exact: true })).toBeVisible();
  459 |       await page.getByRole("button", { name: "Nyalakan mesin", exact: true }).click();
  460 |       await expect(page.getByRole("button", { name: "Hentikan mesin", exact: true })).toBeVisible();
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:457:94
    at D:\.codex\2026-11-25\g\REVO-LAB\tests\revo.e2e.spec.ts:429:5
```

Bukti: [screenshot](revo-009b1-media/qa65-2026-11-25/failures/65/test-failed-1.png) · [error-context](revo-009b1-media/qa65-2026-11-25/failures/65/error-context.md) · [trace](REVO-ARCHIVED-ARTIFACTS.md#artifact-20).

## Daftar 65 kasus

| No. | Berkas:baris | Kasus | Hasil | Detik |
| ---: | --- | --- | --- | ---: |
| 1 | revo-briefing.e2e.spec.ts:26 | industry-1 briefing fits four viewports and keeps every original objective readable | PASS | 18.8 |
| 2 | revo-briefing.e2e.spec.ts:62 | industry-1 live preview rotates, zooms and resets without writing progress | PASS | 45.7 |
| 3 | revo-briefing.e2e.spec.ts:26 | industry-2 briefing fits four viewports and keeps every original objective readable | PASS | 28.7 |
| 4 | revo-briefing.e2e.spec.ts:62 | industry-2 live preview rotates, zooms and resets without writing progress | PASS | 37.9 |
| 5 | revo-briefing.e2e.spec.ts:105 | briefing fallback preserves the static scene and CTA when WebGL is blocked | PASS | 14.7 |
| 6 | revo-briefing.e2e.spec.ts:125 | touch controls remain reachable and context loss restores the image | PASS | 7.1 |
| 7 | revo-design.e2e.spec.ts:58 | canonical visual reference captures information and the three laboratory stages | [FAIL](#case-7) (timedOut) | 280.4 |
| 8 | revo-design.e2e.spec.ts:75 | camera focus is keyboard accessible, reversible, and never changes learning evidence | PASS | 33.6 |
| 9 | revo-design.e2e.spec.ts:97 | touch and keyboard can read, navigate and close the inspector without covering the scene | PASS | 130.4 |
| 10 | revo-design.e2e.spec.ts:150 | electrical inspector returns focus to the part list and keeps the inspection saved | PASS | 12.1 |
| 11 | revo-exploration.e2e.spec.ts:34 | era 1: floating card, responsive sheet, progress, resize and keyboard | PASS | 95.1 |
| 12 | revo-exploration.e2e.spec.ts:103 | era 1: real orbit, zoom and reset preserve image composition | [FAIL](#case-12) (failed) | 25.8 |
| 13 | revo-exploration.e2e.spec.ts:125 | era 1: completion dock and Assembly navigation fit 1440×900 | PASS | 27.0 |
| 14 | revo-exploration.e2e.spec.ts:125 | era 1: completion dock and Assembly navigation fit 1280×720 | PASS | 26.9 |
| 15 | revo-exploration.e2e.spec.ts:125 | era 1: completion dock and Assembly navigation fit 390×844 | PASS | 22.9 |
| 16 | revo-exploration.e2e.spec.ts:125 | era 1: completion dock and Assembly navigation fit 320×568 | PASS | 21.3 |
| 17 | revo-exploration.e2e.spec.ts:34 | era 2: floating card, responsive sheet, progress, resize and keyboard | PASS | 28.8 |
| 18 | revo-exploration.e2e.spec.ts:103 | era 2: real orbit, zoom and reset preserve image composition | PASS | 19.9 |
| 19 | revo-exploration.e2e.spec.ts:125 | era 2: completion dock and Assembly navigation fit 1440×900 | PASS | 13.8 |
| 20 | revo-exploration.e2e.spec.ts:125 | era 2: completion dock and Assembly navigation fit 1280×720 | PASS | 11.6 |
| 21 | revo-exploration.e2e.spec.ts:125 | era 2: completion dock and Assembly navigation fit 390×844 | PASS | 8.8 |
| 22 | revo-exploration.e2e.spec.ts:125 | era 2: completion dock and Assembly navigation fit 320×568 | PASS | 7.1 |
| 23 | revo-exploration.e2e.spec.ts:180 | both eras retain touch sheet controls and keyboard content without WebGL | PASS | 4.5 |
| 24 | revo-exploration.e2e.spec.ts:201 | uap: hotspot tap opens information; hovering alone does not inspect | PASS | 12.4 |
| 25 | revo-exploration.e2e.spec.ts:211 | listrik: geometry can be selected directly on the touch canvas | PASS | 4.7 |
| 26 | revo-exploration.e2e.spec.ts:233 | listrik: narrow-screen camera framing keeps the supply directly tappable | PASS | 3.6 |
| 27 | revo-filling.e2e.spec.ts:37 | mechanism and raised gauge render from multiple angles; pause freezes actual geometry | [FAIL](#case-27) (timedOut) | 198.8 |
| 28 | revo-filling.e2e.spec.ts:61 | coal pile mesh, shovel, firebox and water pump share exactly-once resource actions | PASS | 105.8 |
| 29 | revo-filling.e2e.spec.ts:94 | rapid input, capacity limits and keyboard controls remain consistent | [FAIL](#case-29) (failed) | 80.6 |
| 30 | revo-filling.e2e.spec.ts:112 | pause and help suspend filling; navigation cancels it without granting resources | [FAIL](#case-30) (failed) | 117.7 |
| 31 | revo-filling.e2e.spec.ts:142 | mobile taps and accessible controls fit compact viewports during filling | PASS | 57.9 |
| 32 | revo-filling.e2e.spec.ts:166 | accessible filling remains playable on mobile when WebGL is unavailable | PASS | 16.0 |
| 33 | revo-journey.e2e.spec.ts:35 | main menu → era selection → briefing → existing factory, with both back routes | [FAIL](#case-33) (failed) | 16.2 |
| 34 | revo-journey.e2e.spec.ts:71 | unfinished eras explain their disabled state and have no playable route | [FAIL](#case-34) (failed) | 11.1 |
| 35 | revo-journey.e2e.spec.ts:91 | keyboard navigation activates each available transition and scrolls the era list | [FAIL](#case-35) (failed) | 23.4 |
| 36 | revo-journey.e2e.spec.ts:118 | era selection and briefing fit target viewports with accessible internal scrolling | [FAIL](#case-36) (failed) | 11.1 |
| 37 | revo-menu-routing.e2e.spec.ts:4 | Main Menu → Briefing industry-1 → Back returns to canonical menu | PASS | 9.8 |
| 38 | revo-menu-routing.e2e.spec.ts:4 | Main Menu → Briefing industry-2 → Back returns to canonical menu | PASS | 10.6 |
| 39 | revo-menu-routing.e2e.spec.ts:23 | legacy era route redirects to Main Menu and stays out of browser history | PASS | 4.5 |
| 40 | revo-menu-routing.e2e.spec.ts:31 | mobile Main Menu can enter a briefing and return to Main Menu | PASS | 3.3 |
| 41 | revo-menu.e2e.spec.ts:48 | main menu fills desktop, tablet, mobile and short viewports without scrolling | PASS | 11.6 |
| 42 | revo-menu.e2e.spec.ts:63 | help supports keyboard opening, focus containment, Escape and focus restoration | PASS | 10.0 |
| 43 | revo-menu.e2e.spec.ts:87 | journey navigation pauses the machine and preserves exploration, resources, production and sound preference | [FAIL](#case-43) (failed) | 154.5 |
| 44 | revo-menu.e2e.spec.ts:152 | era cards show static scene previews and only available eras can be opened | PASS | 9.9 |
| 45 | revo-menu.e2e.spec.ts:200 | menu progress, display setting and about use working accessible dialogs | PASS | 12.7 |
| 46 | revo-polish.e2e.spec.ts:49 | audio is opt-in, uses one context, preserves Indonesian transcript and saved preference | [FAIL](#case-46) (failed) | 28.2 |
| 47 | revo-polish.e2e.spec.ts:105 | engine sound follows simulation pause and stops on menu navigation | PASS | 33.0 |
| 48 | revo-polish.e2e.spec.ts:131 | captures REVO-007 screens and a short interactive demo recording | PASS | 109.4 |
| 49 | revo-polish.e2e.spec.ts:217 | screen transitions move keyboard focus and reduced motion removes entrance animations | [FAIL](#case-49) (failed) | 20.2 |
| 50 | revo-ui.e2e.spec.ts:66 | resource colors, focus, disabled states and feedback remain readable through real filling | [FAIL](#case-50) (failed) | 52.9 |
| 51 | revo-ui.e2e.spec.ts:89 | reflection distinguishes selection from evaluation, retains contrast and preserves scoring | PASS | 48.6 |
| 52 | revo-ui.e2e.spec.ts:119 | assembly immediate checks explain mistakes, keep readable cards and move keyboard focus on success | PASS | 12.8 |
| 53 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 1920x1080 | [FAIL](#case-53) (timedOut) | 194.4 |
| 54 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 1440x900 | PASS | 143.8 |
| 55 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 1366x768 | PASS | 142.1 |
| 56 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 1280x720 | PASS | 122.3 |
| 57 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 390x844 | PASS | 107.9 |
| 58 | revo-ui.e2e.spec.ts:135 | complete interface remains reachable at 320x568 | PASS | 142.8 |
| 59 | revo.e2e.spec.ts:76 | the 3D transmission hotspot explains the real drive path and belts follow the paused engine | [FAIL](#case-59) (timedOut) | 241.8 |
| 60 | revo.e2e.spec.ts:137 | exploration counts unique inspections and unlocks Assembly after all five and Experiment after assembly | PASS | 77.0 |
| 61 | revo.e2e.spec.ts:174 | manual pause, guidance and stage changes freeze the machine until Experiment resumes | [FAIL](#case-61) (failed) | 117.0 |
| 62 | revo.e2e.spec.ts:207 | desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz | [FAIL](#case-62) (timedOut) | 212.5 |
| 63 | revo.e2e.spec.ts:329 | resource controls, depleted fuel, and excessive pressure produce honest safety feedback | [FAIL](#case-63) (failed) | 97.3 |
| 64 | revo.e2e.spec.ts:385 | mobile: the 390px layout, component inspection, and machine controls remain usable | PASS | 88.1 |
| 65 | revo.e2e.spec.ts:413 | fullscreen HUD keeps the scene and learning controls reachable at four viewport sizes | [FAIL](#case-65) (failed) | 95.0 |

## Bukti dan batas kesimpulan

[JSON Playwright asli](revo-009b1-media/qa65-2026-11-25/validation/playwright-remaining-65.json), [log lengkap](revo-009b1-media/qa65-2026-11-25/validation/playwright-remaining-65.log), [progres bertahap](revo-009b1-media/qa65-2026-11-25/validation/remaining-65-progress.jsonl), [inventaris 65](revo-009b1-media/qa65-2026-11-25/validation/remaining-65-tests.log), [ringkasan mesin](revo-009b1-media/qa65-2026-11-25/validation/qa65-summary.json), [63 hasil checkpoint sebelumnya](revo-009b1-media/qa65-2026-11-25/validation/verification-summary.json).

Screenshot kegagalan dan trace mempertahankan kondisi pengujian sebenarnya, termasuk state yang dibuat fixture QA. Keduanya bukan bukti hasil belajar siswa. Status PASS hanya berlaku untuk assertion yang dijalankan dalam lingkungan ini; validasi guru dan perangkat fisik tetap berada di luar pengujian ini.
