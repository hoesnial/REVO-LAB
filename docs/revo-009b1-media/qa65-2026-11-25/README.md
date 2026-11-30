# Bukti QA 65

Hasil lengkap berada di [laporan QA](../../REVO-009B1-QA65.md). Folder validation berisi laporan mentah tanpa mengubah hasil. Folder failures memakai nomor kasus pada laporan dan berisi attachment yang disimpan Playwright. Trace dapat dibuka melalui `node node_modules/@playwright/test/cli.js show-trace <path trace.zip>` pada checkout.

Folder runner mempertahankan harness, reporter, daftar seleksi, dan catatan triase. Tidak ada assertion aplikasi yang diubah untuk menghasilkan hasil ini.
