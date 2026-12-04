# Baseline aktual UTS 2

Tanggal: 4 Desember 2026. Baseline `8645fbb`, branch asal `integration/revo-all-industries`; implementasi pada `feature/uts2-security`.

REVO memakai Next.js App Router, React/TypeScript, R3F/Three.js. Empat era memiliki briefing, eksplorasi, perakitan, eksperimen, refleksi dan penyelesaian. Era 1 memakai state/tab; era 2–4 memakai route dan provider masing-masing. Penyimpanan progres browser bersifat tidak terpercaya dan bukan sertifikasi nilai. Tidak ada database server, API privat, password, akun, tenant, atau role autentikasi pada baseline. Aktor aktual: pengunjung/pelajar lokal. Guru/dosen adalah stakeholder materi, belum akun aplikasi.

Tambahan UTS: portal kelas opt-in dengan siswa, guru, auditor, admin; API privat dan SQLite untuk catatan belajar terenkripsi. Identitas OIDC menggantikan identitas dari input browser. Cohort dan daftar industri adalah atribut akses. Fitur permainan publik tetap tersedia; tidak mengklaim localStorage menjadi penyimpanan nilai aman.

Working tree awal berisi upgrade security yang sudah diuji: Next 16.5.0, package-lock, experimental.agentUpgrade. Perubahan dipertahankan. Docker CLI ditemukan tetapi daemon tidak tersedia; lab OIDC native dipilih. Python tidak digunakan.
