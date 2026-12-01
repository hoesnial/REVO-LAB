# REVO-009D — Pengujian aktual

**DRAFT — PENDING TEACHER VALIDATION.** Eksekusi pada 2 Desember 2026 (Asia/Jakarta), Windows, Node.js 22.15.0, npm 10.9.2 dan Chrome 158.0.8127.38 dengan WebGL SwiftShader.

## Riwayat eksekusi

| Putaran | Commit sumber | Hasil |
| --- | --- | --- |
| Pemulihan checkpoint | `9ee0787` | 298 unit di 14 file, lint dan build lulus. Browser 26 lulus, dua gagal. Audit produksi 1 Critical. |
| Diagnosis alur penuh | `9ee0787` | Satu kegagalan direproduksi. Playwright telah memulai tracing, sehingga panggilan start manual gagal sebelum interaksi pengguna. |
| Pemeriksaan lockfile | `8b8e881` | Instalasi bersih memakai cross-spawn 7.1.2. Audit produksi 0 temuan. |
| Pengetesan kedua | `f104da4` | Build 4NMZCFwX8yYz9JFlU84e7. Browser 29 lulus dan satu gagal. Shell bersama memberi fokus pada heading. Pengujian awal berasumsi fokus dimulai sebelum header. Penelusuran fokus menunjukkan skip link dapat dijangkau dengan Tab mundur. Probe keyboard 320 px di b72b82c kemudian lulus. |
| Snapshot final | `b72b82c03bcba53fe473d3fe5cb2281f782e5812` | Build 9dPq13uSySvxE1LGB71P1. 298 unit di 14 file, 30 browser lulus, 0 gagal/skip/flaky, lint, typecheck, build dan Git diff check lulus. Audit produksi 0 temuan. Invokasi: quality-r03-b72b82c-1796168400255. |

Trace baseline cleanup memperlihatkan navigasi balik menuju Briefing karena klik Menu Utama belum menyelesaikan perpindahan. Tes kini menunggu URL dan memeriksa jumlah interval serta visibility listener pada dokumen yang sama. Trace Playwright dikelola runner untuk mencegah tracing ganda. Tinjauan visual 320 px memicu perbaikan gulir detail komponen dan pembingkaian bukti dashboard.

## Matriks keterlacakan

| ID | Sumber bukti pada snapshot final |
| --- | --- |
| D-01 | Alur desktop dan 320 px dari simpanan kosong, pratinjau Briefing, 10 komponen, tes fallback dan smoke klik marker serta seluruh tombol kamera. |
| D-02 | Alur tanpa seed memeriksa pasangan salah tidak menambah progres, kemudian memperoleh 8 sambungan dan 3 cek konsep. Unit memeriksa reducer, penyimpanan dan pencabutan tahap turunan. |
| D-03 | Enam percobaan aktual, perbedaan produksi fisik/digital saat outage, penolakan paket invalid, gangguan motor dan peringatan. Pemulihan dites saat jeda untuk membuktikan snapshot bertahan sampai paket valid berikutnya. |
| D-04 | Unit memeriksa validasi model, jejak dan observasi yang diubah; browser menolak pencatatan awal dan mencatat hasil terminal. |
| D-05 | Alur 4/6 menuju Completed, hasil formatif 0/6 tetap menyelesaikan aktivitas, reload draft serta feedback, retry mempertahankan hasil terdahulu. |
| D-06 | Isolasi byte save era lain, read/write failure, malformed/future/oversize, consent repair, konflik tab walaupun byte lama dikembalikan, reset dan akses langsung. |
| D-07 | Pause dan hidden tab, jadwal render 4 FPS, terminal 160 ticks, pemantauan timer/listener dalam dokumen sama dan kanvas hilang setiap kali meninggalkan eksperimen. |
| D-08 | Viewport 1920×1080, 1366×768, 768×1024, 390×844 dan 320×568. Keyboard, fokus, Escape, skip link, informasi komponen, panel tanpa overflow dokumen dan screenshot aktual. |
| D-09 | Git diff terarah, tes lock menu publik, audit produksi, informasi cabang 3.0 serta probe menu terpisah. |

## Regresi historis dari Industri 3.0

Laporan 30 November 2026, build `FqwFqIFbUCkgDqaL3Sm_D`, mencatat dua kegagalan `revo-menu.e2e.spec.ts`. Yang pertama terkait pemulihan fokus dialog bantuan. Yang kedua terkait elemen kartu era yang diharapkan berada di viewport. Hash spec menu, `RevoMainMenu.tsx`, `RevoDialog.tsx` dan `RevoEraSelection.tsx` cocok dengan fingerprint historis. Probe ulang pada f104da4 menghasilkan satu lulus untuk dialog dan satu gagal kembali untuk kartu era dengan kegagalan toBeInViewport. Bukti kedua putaran dipertahankan. Regresi menyeluruh era 1.0–4.0 menunggu branch integrasi.

## Bukti dan keterbatasan

Bukti visual akhir menunjukkan dua alur baru tanpa penulisan fixture progres. Runner memakai fixture terpisah untuk tes terarah yang memerlukan kondisi simpanan. Arsip visual hanya memakai tangkapan dari dua alur penuh. Log JSON, tangkapan diagnostik dan trace putaran gagal disimpan di arsip bukti pengujian.

Firefox, Safari, perangkat sekolah fisik, screen reader formal, profil sumber daya GPU jangka panjang dan studi siswa belum diuji. Jadwal 4 FPS adalah pembatasan render sintetis pada Chromium. Uji perangkat mobile memakai viewport emulasi.
