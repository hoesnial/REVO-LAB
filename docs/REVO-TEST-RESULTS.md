# REVO-009C — Hasil Pengujian Aktual

## Hasil final 30 November 2026 (finalisasi)

Regresi tuntas pada branch `fix/revo-industry-3-finalization` (dari checkpoint 9736561), source/build/config sama, server production port 3001.

| Gate | Hasil final |
| --- | --- |
| Unit | 194 PASS (12 file; 155 baseline + 39 baru) |
| Browser menu (9) | 9 PASS |
| Browser Industri 3.0 (23) | 23 PASS |
| Regresi baseline (158) | 158 PASS |
| Total browser | 181 PASS, 0 fail/skip/flaky, 0 retry |
| Typecheck / lint / production build | PASS |
| Audit produksi (`npm audit --omit=dev`) | 0 kerentanan |

Perbaikan dalam finalisasi: pager kartu era (`design-system.css`) kini menampilkan Industri 3.0 pada halaman "Era 3–4" tanpa menyembunyikannya, dan label CTA Briefing membedakan retry aktif ("Lanjutkan Refleksi 3.0"). Root cause dan rerun terekam di [REVO-009C-FINALIZATION-REPORT.md](REVO-009C-FINALIZATION-REPORT.md). Lingkungan: binary Playwright FFmpeg dipasang setelah kegagalan koleksi (bukan kegagalan aplikasi). Seluruh riwayat di bawah tetap dipertahankan.

---

## Snapshot sementara (historis)

Snapshot sementara 30 November 2026; regresi masih berlangsung. Baseline implementasi e89edf1, commit kode 3.0 8504825. Jangan membaca jumlah di bawah sebagai hasil final seluruh proyek.

| Gate | Hasil aktual |
| --- | --- |
| npm ci | 435 paket berhasil dipasang, lockfile tetap |
| Production build r03 | PASS, seluruh rute 3.0 terbentuk |
| Typecheck dan lint sesudah perbaikan | PASS, tanpa warning lint baru |
| Unit r03 | 194 PASS; seluruh 155 judul baseline tetap ada, 39 baru |
| Browser baru r04 | 23 PASS, 0 fail/skip/flaky; retry otomatis tetap 0 |
| Inventaris browser | 181: 158 baseline +23 baru |
| Regresi baseline | RUNNING; hasil setiap batch pada outputs/revo-009c-2026-11-30/regression-r01.json |
| Audit produksi r02 | 0 kerentanan pada saat diperiksa |
| Pemindaian pola source/dokumen berubah | 42 file teks, 0 temuan; bukan jaminan semua secret/PII terdeteksi |
| Git staged diff check implementasi | PASS sebelum commit lokal |

## Riwayat yang dipertahankan

1. Unit r01: 193 PASS, 1 FAIL. Uji mengasumsikan nomor scan command secara hardcoded; posisi awal diakumulasi float. Posisi diubah menjadi fungsi ticks × langkah waktu dan tes menguji transisi command pertama serta feedback langkah berikutnya. Unit r02/r03 194 PASS.
2. Build pertama: tipe optional boolean pada badge ditolak. Boolean dikonversi eksplisit. Build kedua lulus.
3. Lint pertama memberi satu unused import Trial; import dihapus, lint akhir lulus. Typecheck uji instrumentasi clearInterval sempat menolak overload Node/DOM; cast overload pada wrapper uji diperbaiki tanpa mengubah assertion.
4. Browser r01 gagal collection karena pengaturan video dalam describe; belum menjalankan kasus aplikasi. Dipindahkan ke tingkat file.
5. Browser r02 tidak dapat membuat page karena binary FFmpeg belum ada. Runner dihentikan; tidak ada laporan JSON final yang diklaim lengkap. Binary resmi Playwright kemudian dipasang. Artefak diagnostik yang tersedia tetap disimpan.
6. Browser r03: 20 PASS, 1 FAIL. Alur penuh mencapai Completed 3/5, tetapi assertion error browser menangkap removeChild saat navigasi meninggalkan scene berpenanda Html. Penanda diganti CanvasTexture/sprite mengikuti pola 2.0, dengan disposal tekstur. Ditambah uji navigasi berulang/timer dan program PLC.
7. Browser r04: 23 PASS, termasuk assertion tidak ada page error serta timer kembali ke baseline setelah keluar. Tidak ada penghapusan assertion, skip atau relaksasi timeout baseline.

Hasil lama 155 unit/158 browser pada checkpoint 2.0 tetap historis. Regresi REVO-009C akan dilaporkan sebagai eksekusi baru setelah benar-benar selesai; tidak mencampurkan pass dari candidate berbeda. Histori dua transien 2.0 yang penyebabnya belum terbukti tetap berada dalam laporan B.4B/C, meskipun eksekusi berikutnya dapat lulus.

## Batas pengujian

Viewport emulasi 1920×1080, 1366×768, 768×1024, 390×844 dan 320×568, bukan perangkat sekolah nyata. Unit clock menguji akumulasi waktu pada host 2/20/60 FPS serta cleanup dan interval hidden; bukan benchmark hardware 20 FPS. Browser menguji jeda, hidden, keluar halaman, storage, keyboard dan WebGL fallback. Profil heap/GPU panjang, Firefox/Safari, screen reader formal, review guru dan studi siswa NOT TESTED. Skor fixture/demo bukan data peserta dan bukan bukti efektivitas pembelajaran.
