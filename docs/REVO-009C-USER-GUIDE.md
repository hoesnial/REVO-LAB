# REVO-009C — Panduan Lokal dan Demonstrasi

Workspace: D:\.codex\2026-11-25\g\REVO-LAB-industry-3. Branch feat/revo-industry-3 berbasis e89edf1. Workspace lama REVO-LAB berisi baseline 2.0, bukan implementasi 3.0 yang sedang dikembangkan.

Node 22.12+ dan npm. Pada workspace baru: npm ci, npm run build, lalu npm run typecheck, npm run lint dan npm test. Windows PowerShell dapat memakai npm.cmd. npm run dev membuka http://127.0.0.1:3000/revo-lab. Untuk demonstrasi production, npm.cmd run start -- --port 3013 lalu buka http://127.0.0.1:3013/revo-lab. Jangan menjalankan build/dev bersamaan dengan server production yang menggunakan folder .next yang sama.

Browser test memerlukan Chromium yang didukung. Proyek memilih Chrome/Edge lokal bila tersedia; instal browser Playwright bila dibutuhkan. Untuk video, npm.cmd exec -- playwright install ffmpeg. Setelah production build dan server pada 3013, set $env:REVO_BASE_URL='http://127.0.0.1:3013' lalu npm.cmd run test:e2e. Artefak pengujian berada di test-results dan tidak masuk commit biasa. Gunakan outputDir berbeda pada rerun agar bukti gagal tidak terhapus oleh runner.

## Demo tanpa fixture

1. Menu → Jelajahi Industri 3.0 → baca Briefing → Mulai Eksplorasi.
2. Pilih sembilan komponen lewat mesh/penanda atau daftar. Putar/zoom/reset kamera; informasi komponen dapat digulir. Lanjut ke Perakitan setelah 9/9.
3. Untuk tiap langkah pilih komponen yang tepat dan port tujuan sesuai petunjuk. Pasangan salah tidak menambah progres. Selesaikan tiga cek konsep, lalu Mulai Eksperimen.
4. Pada setiap kondisi, pilih kondisi lalu Jalankan simulasi. Tunggu Percobaan selesai, baca input, Q1, feedback dan jalur objek, lalu Catat observasi. Lakukan kelima kondisi. Pergantian kondisi membuang trial sementara, bukan catatan yang sudah sah.
5. Jeda menghentikan waktu; Lanjutkan meneruskan trial. Hidden tab menghentikan trial dan tidak memulai lagi otomatis. Ulangi kondisi memulai trial kosong. Aturan sortir semua adalah eksperimen bebas dan tidak menggantikan lima catatan wajib.
6. Setelah 5/5, Lanjut ke Refleksi. Pilih jawaban, Periksa jawaban, baca feedback, lanjut soal berikutnya. Submit setelah kelima jawaban diperiksa.
7. Completed menunjukkan hasil aktual. Tinjau Refleksi untuk alasan, Ulangi Refleksi untuk percobaan baru, Menu untuk kembali. Completion aktivitas tidak sama dengan menguasai materi.

## Penyimpanan, akses dan reset

Progres hanya pada browser/perangkat ini, tanpa akun siswa/server. Mengganti profil/browser tidak memindahkan progres. Menu menyediakan resume per era. Simpanan rusak/versi depan tetap dipertahankan sampai reset eksplisit; candidate repair memerlukan persetujuan. Konflik tab memerlukan reload. Hindari membuka dua tab yang sama-sama mengubah era yang sama.

Reset perakitan mempertahankan Explore dan mencabut seluruh bukti setelahnya. Reset eksperimen mempertahankan Explore/Assembly, menghapus observasi serta hasil refleksi. Hapus hasil refleksi mempertahankan observasi. Reset seluruh 3.0 memulai lagi Briefing dan tidak menghapus save 1.0/2.0. Penyimpanan diblokir/kuota penuh menampilkan peringatan bahwa reload dapat kehilangan sesi.

Keyboard: Tab menuju kontrol, Enter/Space mengaktifkan tombol, panah memilih radio, Escape menutup informasi komponen/dialog dan mengembalikan fokus pembuka. Di 320 px, panel kendali serta workspace dapat digulir internal; halaman tidak memerlukan gulir horizontal. Tanpa WebGL, gunakan diagram/daftar dan indikator logika yang sama. Jangan menganggap fallback SVG sebagai screenshot model 3D.

Materi DRAFT — PENDING TEACHER VALIDATION. Model tidak dipakai untuk pengkabelan atau keselamatan industri nyata dan skor bukan nilai akademik resmi. Tidak ada data atau hasil penelitian siswa dalam demo.
