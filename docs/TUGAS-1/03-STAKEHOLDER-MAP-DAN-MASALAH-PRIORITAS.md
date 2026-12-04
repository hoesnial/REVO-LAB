# Peta Pemangku Kepentingan dan Rumusan Masalah Prioritas

Tugas 1 — Paket Identifikasi Masalah dan Pemangku Kepentingan
Mata Kuliah: Informatika Terapan | Semester Ganjil 2026/2027

---

## 1. Metode

Identifikasi pemangku kepentingan dilakukan berdasarkan bukti lapangan (B-01 s.d. B-04) dan analisis peran dalam ekosistem pembelajaran di SMAN 16 Bandung. Pemetaan menggunakan pendekatan dua dimensi: **kepentingan (interest)** dan **pengaruh (power)**.

## 2. Tabel Pemangku Kepentingan

| Stakeholder | Deskripsi | Kepentingan | Pengaruh | Strategi Keterlibatan |
|-------------|-----------|-------------|----------|------------------------|
| Siswa SMA | Pengguna akhir media pembelajaran | Tinggi (terdampak langsung) | Rendah–sedang | Melibatkan sebagai responden uji coba |
| Guru Sejarah | Pengguna dan penilai media di kelas | Tinggi | Sedang | Melibatkan dalam penentuan kebutuhan dan uji coba |
| Wakil Kepala Sekolah Bidang Kurikulum | Pengambil keputusan kurikulum dan fasilitas | Sedang–tinggi | Tinggi | Memperoleh persetujuan penggunaan sarana dan integrasi media |
| Kepala Sekolah | Otoritas tertinggi sekolah | Sedang | Sangat tinggi | Memformalkan kemitraan |
| Pengelola Lab Komputer / Staf TU | Penyedia sarana teknis | Rendah–sedang | Sedang | Koordinasi jadwal penggunaan lab |
| Dosen Pengampu / Pendamping | Pembimbing akademik proyek | Tinggi | Tinggi (dalam lingkup kampus) | Konsultasi rutin |
| Tim Mahasiswa | Pengembang solusi | Tinggi | Tinggi (pelaksana) | Pengelolaan internal tim |
| Orang tua/wali | Pihak terdampak tidak langsung | Rendah | Rendah | Komunikasi melalui sekolah bila diperlukan |

## 3. Matriks Kepentingan–Pengaruh

| | Kepentingan Rendah | Kepentingan Tinggi |
|---|---|---|
| **Pengaruh Tinggi** | Kepala Sekolah (jaga kepuasan — *keep satisfied*) | Wakil Kepala Sekolah Bidang Kurikulum, Guru Sejarah, Dosen Pengampu (kelola erat — *manage closely*) |
| **Pengaruh Rendah** | Orang tua/wali, Staf TU (pantau — *monitor*) | Siswa, Tim Mahasiswa (jaga informasi — *keep informed*) |

**Implikasi strategi:**
- Kelompok *manage closely* (Wakasek Kurikulum, Guru Sejarah, Dosen): libatkan aktif sejak penentuan kebutuhan hingga evaluasi.
- Kelompok *keep satisfied* (Kepala Sekolah): komunikasikan hasil dan manfaat proyek secara berkala.
- Kelompok *keep informed* (Siswa): pastikan kebutuhan dan kenyamanan pengguna menjadi pertimbangan utama.
- Kelompok *monitor*: pantau tanpa mengalokasikan banyak sumber daya.

## 4. Rumusan Masalah Prioritas

### 4.1 Pernyataan Masalah

> Pembelajaran sejarah Revolusi Industri di SMAN 16 Bandung masih didominasi metode konvensional (ceramah dan buku teks), sehingga siswa cenderung pasif, mudah bosan, dan kesulitan memahami alur serta konteks historis. Sementara itu, sekolah telah memiliki sarana komputer yang belum dimanfaatkan untuk pembelajaran sejarah.

**Bukti pendukung:**
- B-02: observasi kelas menunjukkan metode ceramah dan rendahnya keterlibatan siswa.
- B-03: guru mengonfirmasi kesulitan siswa membayangkan suasana historis dan belum adanya media interaktif.
- B-01: sarana lab komputer tersedia tetapi belum digunakan untuk pembelajaran sejarah.

### 4.2 Analisis Prioritas

Masalah kandidat yang muncul dari bukti lapangan:

| Kode | Masalah Kandidat |
|------|-------------------|
| M1 | Motivasi belajar sejarah rendah karena metode monoton |
| M2 | Siswa sulit memahami konsep abstrak dan alur kronologis Revolusi Industri |
| M3 | Belum tersedia media pembelajaran interaktif untuk sejarah |
| M4 | Lab komputer belum dimanfaatkan untuk pembelajaran lintas mata pelajaran |

Penilaian berdasarkan kriteria (skala 1–5):

| Kriteria | M1 | M2 | M3 | M4 |
|----------|----|----|----|----|
| Dampak terhadap siswa | 4 | 5 | 5 | 3 |
| Frekuensi/keluasan | 4 | 4 | 5 | 3 |
| Urgensitas | 3 | 4 | 4 | 2 |
| Potensi penyelesaian | 4 | 4 | 5 | 4 |
| Kesesuaian SDM & sarana | 4 | 4 | 5 | 4 |
| **Total** | **19** | **21** | **24** | **16** |

M2 dan M3 memiliki total tertinggi dan saling berkaitan: kesulitan memahami konsep abstrak merupakan akibat dari belum adanya media interaktif. Keduanya dirumuskan menjadi satu masalah inti.

### 4.3 Penetapan Masalah Prioritas

**Masalah prioritas:**

> Belum tersedia media pembelajaran interaktif untuk sejarah Revolusi Industri yang memanfaatkan sarana komputer yang ada, sehingga siswa kesulitan memahami materi dan motivasi belajarnya rendah.

**Justifikasi:**
1. Didukung bukti lapangan langsung (observasi dan wawancara — B-01 s.d. B-03).
2. Berada dalam jangkauan solusi rekayasa perangkat lunak yang kompeten bagi tim.
3. Relevan dengan kebutuhan nyata mitra (guru menyatakan kebutuhan media interaktif yang mudah dijalankan tanpa instalasi).
4. Memanfaatkan sarana yang sudah ada (lab komputer), sehingga layak diimplementasikan.

### 4.4 Keterkaitan dengan Rekayasa Perangkat Lunak

Masalah prioritas ini menjadi dasar tahap *analysis* pada metode ADDIE yang digunakan dalam proyek tim. Solusi yang dirancang adalah **REVO (Jelajah Revolusi Industri)** — media pembelajaran interaktif berbasis web yang memvisualisasikan Revolusi Industri 1.0 melalui diorama 3D, perakitan komponen, dan simulasi mesin uap, sesuai kebutuhan mitra yang teridentifikasi di lapangan.
