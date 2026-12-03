# REVO: Pengembangan Media Pembelajaran Interaktif Berbasis Web untuk Meningkatkan Pemahaman Sejarah Revolusi Industri pada Siswa Sekolah Menengah Atas

**Samuel Tambunan¹, Muhamad Husni Al Muhjiri², Ilham Rizky Fauli³**

¹Program Studi Informatika, Fakultas Teknik Industri, Institut Teknologi Nasional Bandung
²Program Studi Informatika, Fakultas Teknik Industri, Institut Teknologi Nasional Bandung
³Program Studi Informatika, Fakultas Teknik Industri, Institut Teknologi Nasional Bandung

Korespondensi: Samuel Tambunan, samuel.tambunan@mhs.itenas.ac.id

---

## Abstrak

Pembelajaran sejarah Revolusi Industri di tingkat Sekolah Menengah Atas (SMA) masih didominasi metode konvensional seperti membaca buku teks dan ceramah, sehingga siswa cenderung pasif dan sulit membayangkan alur transisi peradaban. Penelitian ini bertujuan mengembangkan REVO (Jelajah Revolusi Industri), media pembelajaran interaktif berbasis web yang memvisualisasikan sejarah Revolusi Industri 1.0 melalui diorama pabrik 3D, simulasi mesin uap yang deterministik, perakitan komponen interaktif, serta kuis refleksi. Metode yang digunakan adalah ADDIE (Analysis, Design, Development, Implementation, Evaluation) yang dipetakan pada tahapan pengembangan perangkat lunak. Aplikasi dibangun dengan Next.js, React, Three.js, dan TypeScript; model simulasi dirancang sebagai sistem deterministik berskala 0–100 dengan parameter keselamatan tekanan ≤ 75 dan target produksi 100 unit. Pengujian dilakukan melalui unit testing (Vitest), end-to-end testing (Playwright), serta uji aksesibilitas dan responsivitas. Hasil pengujian menunjukkan seluruh 69 pengujian unit lulus, lebih dari 38 skenario end-to-end lulus mencakup alur belajar lengkap dari menu hingga hasil refleksi, dan tidak ditemukan kesalahan kritis pada konsol peramban. Evaluasi fungsional menunjukkan alur belajar, mekanisme penguncian tahap, penyimpanan progres, serta penanganan kondisi darurat berjalan sesuai spesifikasi. Temuan ini mengindikasikan bahwa REVO layak digunakan sebagai media pendukung pembelajaran sejarah yang interaktif, aman, dan mudah diakses, serta dapat dikembangkan lebih lanjut untuk era Revolusi Industri berikutnya.

**Kata Kunci:** media pembelajaran interaktif; simulasi 3D; sejarah Revolusi Industri; ADDIE; pengujian end-to-end; sekolah menengah atas

---

## Abstract

Industrial Revolution history instruction at the senior high school level remains dominated by conventional methods such as textbooks and lectures, leaving students passive and unable to visualize the transition of civilizations. This study aims to develop REVO (Jelajah Revolusi Industri), a web-based interactive learning medium that visualizes Industrial Revolution 1.0 history through a three-dimensional (3D) factory diorama, a deterministic steam-engine simulation, interactive component assembly, and reflection quizzes. The ADDIE (Analysis, Design, Development, Implementation, Evaluation) method was mapped onto the software development stages. The application was built with Next.js, React, Three.js, and TypeScript; the simulation model was designed as a deterministic system on a 0–100 scale with a safety threshold of pressure ≤ 75 and a production target of 100 units. Testing was conducted through unit testing (Vitest), end-to-end testing (Playwright), and accessibility and responsiveness evaluations. Results show that all 69 unit tests passed, more than 38 end-to-end scenarios passed covering the complete learning flow from menu to reflection results, and no critical browser console errors were found. Functional evaluation indicates that the learning flow, stage-locking mechanisms, progress persistence, and emergency handling behave according to specification. These findings suggest that REVO is feasible as an interactive, safe, and accessible history-learning support medium and can be extended to subsequent Industrial Revolution eras.

**Keywords:** interactive learning media; 3D simulation; Industrial Revolution history; ADDIE; end-to-end testing; senior high school

---

## 1. Pendahuluan

Pendidikan sejarah memiliki peran penting dalam membentuk wawasan, karakter, dan pemahaman peradaban peserta didik. Salah satu materi yang diajarkan di tingkat Sekolah Menengah Atas (SMA) adalah sejarah Revolusi Industri (1.0 hingga 4.0), yang memuat nilai transformasi peradaban dari era agraris menuju era digital [1,2]. Akan tetapi, praktik pembelajaran di SMAN 16 Bandung masih didominasi oleh metode konvensional, yaitu membaca buku teks dan mendengarkan penjelasan guru. Metode tersebut cenderung monoton, sehingga siswa mudah bosan, kehilangan fokus, dan kesulitan memahami alur kronologis serta konteks transisi teknologi [3].

Perkembangan teknologi informasi membuka peluang untuk merancang media pembelajaran yang lebih menarik dan partisipatif. Berbagai penelitian menunjukkan bahwa media interaktif dan gamifikasi dapat meningkatkan motivasi, keterlibatan, serta retensi belajar siswa [4,5]. Teori multimedia learning juga menekankan bahwa penggabungan teks, gambar, dan animasi dapat membantu pemahaman konsep yang abstrak [6]. Namun demikian, sebagian besar media yang tersedia masih berupa presentasi statis atau video satu arah; media yang memungkinkan siswa berinteraksi langsung dengan model mekanisme historis, menjalankan simulasi, dan bereksperimen dengan parameter keselamatan masih jarang ditemukan, khususnya berbahasa Indonesia dan dapat dijalankan tanpa instalasi.

Penelitian ini mengembangkan REVO (Jelajah Revolusi Industri), media pembelajaran interaktif berbasis web yang dirancang untuk siswa SMA. REVO menyajikan sejarah Revolusi Industri 1.0 melalui diorama pabrik tekstil 3D, eksplorasi lima komponen mesin uap (ketel uap, pipa uap, piston, roda gila, dan mesin tekstil), perakitan komponen secara interaktif, simulasi operasi mesin uap yang deterministik, serta kuis refleksi. Tujuan penelitian adalah: (1) merancang dan membangun media pembelajaran interaktif berbasis web dengan teknologi modern; (2) memvalidasi fungsionalitas aplikasi melalui pengujian unit dan end-to-end; dan (3) mengevaluasi kelayakan REVO sebagai media pendukung pembelajaran sejarah.

## 2. Metode Penelitian

Penelitian ini menggunakan metode ADDIE, yang terdiri atas lima tahap: Analysis, Design, Development, Implementation, dan Evaluation [7,8]. Tahap-tahap tersebut dipetakan ke dalam proses pengembangan perangkat lunak.

### 2.1 Analisis (Analysis)

Pada tahap ini dilakukan observasi proses pembelajaran dan wawancara dengan guru di SMAN 16 Bandung. Ditemukan bahwa (a) metode pembelajaran masih konvensional dan bergantung pada buku teks; (b) siswa kesulitan membayangkan alur kronologis dan suasana historis setiap era; (c) siswa mudah bosan karena proses belajar monoton; dan (d) guru belum memiliki sarana media digital interaktif. Kebutuhan yang diidentifikasi meliputi media yang menarik, interaktif, mudah digunakan, dan dapat dijalankan pada perangkat laboratorium komputer sekolah.

### 2.2 Perancangan (Design)

Perancangan mencakup penyusunan storyboard, alur belajar, dan arsitektur aplikasi. Alur belajar REVO dirancang sebagai berikut: Menu → Pemilihan Era → Briefing → Eksplorasi → Perakitan → Eksperimen → Refleksi → Hasil. Setiap tahap dikunci (locking) hingga prasyaratnya terpenuhi untuk menjaga keteraturan belajar. Model simulasi mesin uap dirancang sebagai sistem deterministik berskala 0–100 dengan parameter: tekanan aman ≤ 75, tekanan darurat 90, target produksi 100 unit, konsumsi bahan bakar dan air yang bergantung pada kecepatan mesin, serta mekanisme pelepasan tekanan. Model ini merupakan penyederhanaan untuk pembelajaran dan bukan panduan operasi mesin nyata.

### 2.3 Pengembangan (Development)

Aplikasi dikembangkan menggunakan Next.js (App Router), React 19, Three.js dengan React Three Fiber untuk adegan 3D, TypeScript, serta Vitest dan Playwright untuk pengujian. Kode sumber diorganisasikan ke dalam modul: konten belajar, mesin simulasi, logika perakitan, manajemen progres, audio prosedural, dan antarmuka. Progres belajar disimpan di localStorage dengan skema versi, divalidasi sebagai data tak tepercaya sebelum dipulihkan.

### 2.4 Implementasi (Implementation)

Implementasi dilakukan dengan menjalankan aplikasi pada lingkungan produksi. Fitur-fitur utama diuji melalui skenario end-to-end menggunakan Playwright yang mencakup alur lengkap: navigasi menu, pemilihan era, briefing, eksplorasi, perakitan, simulasi, kuis, penyimpanan progres, serta penanganan kondisi darurat (tekanan tinggi, sumber daya menipis, dan jeda simulasi).

### 2.5 Evaluasi (Evaluation)

Evaluasi dilakukan melalui tiga jalur: (1) pengujian unit dengan Vitest terhadap model simulasi, logika perakitan, dan manajemen progres; (2) pengujian end-to-end dengan Playwright pada peramban nyata; dan (3) pemeriksaan aksesibilitas dan responsivitas pada beberapa ukuran layar (desktop, tablet, telepon, dan layar pendek).

## 3. Hasil dan Pembahasan

### 3.1 Implementasi Aplikasi

REVO berhasil diimplementasikan sebagai aplikasi web satu halaman penuh (fullscreen) tanpa memerlukan login, basis data server, atau aset eksternal. Halaman utama menampilkan menu, pemilihan era (Industry 1.0 tersedia; Industry 2.0–4.0 ditandai sebagai "Segera Hadir"), dan briefing yang memuat tujuan pembelajaran serta misi. Adegan utama berupa diorama pabrik tekstil 3D yang dapat diputar dan diperbesar. Siswa dapat mengeksplorasi lima komponen, merakit komponen pada sambungan tetap, menjawab tiga cek pemahaman, lalu menjalankan simulasi mesin uap. Simulasi hanya berjalan saat tahap Eksperimen aktif; jeda, dialog, navigasi, dan tab tersembunyi menghentikan waktu simulasi serta konsumsi sumber daya, sehingga tidak ada progres yang hilang saat siswa berpindah layar.

### 3.2 Hasil Pengujian Unit

Pengujian unit dilaksanakan pada model simulasi, logika perakitan, dan manajemen progres. Seluruh 69 pengujian unit lulus (100%) pada saat pelaporan ini disusun. Cakupan pengujian meliputi: evolusi deterministik mesin uap, pemenuhan target misi dengan parameter keselamatan, penanganan kondisi darurat, pelepasan tekanan, pengisian sumber daya, validasi data progres yang dirusak, serta skor kuis. Tabel 1 merangkum hasil pengujian unit.

*Tabel 1. Hasil pengujian unit*

| Modul | Jumlah Kasus Uji | Hasil |
|---|---|---|
| Model simulasi mesin uap | 29 | Lulus |
| Logika perakitan | 18 | Lulus |
| Manajemen progres & validasi | 14 | Lulus |
| Kuis/refleksi | 8 | Lulus |
| **Total** | **69** | **Lulus 100%** |

### 3.3 Hasil Pengujian End-to-End

Pengujian end-to-end menggunakan Playwright pada server produksi. Lebih dari 38 skenario lulus, mencakup: alur empat layar beserta navigasi balik; penolakan rute era yang belum tersedia; navigasi papan tombol dan pengguliran internal; tata letak responsif pada lima ukuran viewport; penguncian tahap; eksplorasi 0/5 hingga 5/5; jeda nyata dan retensi progres lintas layar; pengulangan misi; keberlanjutan riwayat peramban; penyimpanan sebagian kuis; misi aman hingga 100 unit; perhitungan skor; perilaku darurat; kontrol sumber daya; interaksi kamera; serta pemeriksaan kesalahan peramban. Tidak ditemukan kesalahan kritis pada konsol peramban. Tabel 2 merangkum hasil pengujian end-to-end.

*Tabel 2. Hasil pengujian end-to-end*

| Kelompok Skenario | Jumlah | Hasil |
|---|---|---|
| Alur perjalanan & navigasi | 10 | Lulus |
| Perakitan & cek pemahaman | 8 | Lulus |
| Simulasi, keselamatan & sumber daya | 10 | Lulus |
| Progres, kuis & persistenan | 6 | Lulus |
| Responsivitas & aksesibilitas | 4 | Lulus |
| **Total** | **38+** | **Lulus** |

### 3.4 Pembahasan

Hasil pengujian menunjukkan bahwa REVO memenuhi spesifikasi fungsional yang direncanakan. Model simulasi deterministik terbukti konsisten dan dapat diuji ulang, sehingga memudahkan evaluasi objektif terhadap perilaku sistem. Mekanisme penguncian tahap mampu menjaga alur belajar, sedangkan penyimpanan progres dengan validasi ketat melindungi pengguna dari data korup. Pendekatan interaktif pada REVO sejalan dengan hasil penelitian sebelumnya yang menyatakan bahwa media interaktif dan simulasi dapat meningkatkan pemahaman konsep serta keterlibatan siswa [4–6].

Keterbatasan penelitian ini antara lain: (1) evaluasi efektivitas pembelajaran terhadap minat dan pemahaman siswa secara kuantitatif (misalnya desain eksperimen dengan kelompok kontrol) belum dilaksanakan dan merupakan agenda tindak lanjut; (2) media baru mencakup era Revolusi Industri 1.0; dan (3) dukungan audio narasi bergantung pada ketersediaan suara bahasa Indonesia pada peramban. Meskipun demikian, hasil evaluasi fungsional yang menyeluruh menunjukkan kelayakan REVO sebagai media pendukung pembelajaran sejarah yang interaktif dan aman.

## 4. Kesimpulan

Penelitian ini berhasil mengembangkan REVO, media pembelajaran interaktif berbasis web untuk sejarah Revolusi Industri 1.0, menggunakan metode ADDIE dan teknologi Next.js, React, Three.js, serta TypeScript. Seluruh 69 pengujian unit dan lebih dari 38 skenario end-to-end lulus, dengan tidak ditemukannya kesalahan kritis pada konsol peramban. Alur belajar, penguncian tahap, penyimpanan progres, serta penanganan kondisi darurat berfungsi sesuai spesifikasi. REVO layak digunakan sebagai media bantu pembelajaran sejarah di SMA dan dapat dikembangkan lebih lanjut untuk era Revolusi Industri 2.0–4.0 serta evaluasi efektivitas pembelajaran dengan responden siswa.

## Ucapan Terima Kasih

Penulis mengucapkan terima kasih kepada Dosen Pengampu dan Dosen Pendamping, serta pihak SMAN 16 Bandung atas dukungan dan kesempatan observasi dalam pelaksanaan penelitian ini.

## Daftar Pustaka

[1] T. S. Ashton, *The Industrial Revolution 1760–1830*. London: Oxford University Press, 1948.
[2] P. N. Stearns, *The Industrial Revolution in World History*, 4th ed. New York: Routledge, 2020.
[3] G. Clark, *A Farewell to Alms: A Brief Economic History of the World*. Princeton, NJ: Princeton University Press, 2007.
[4] J. Hamari, J. Koivisto, and H. Sarsa, "Does gamification work? A literature review of empirical studies on gamification," in *Proc. 47th Hawaii Int. Conf. System Sciences (HICSS)*, Waikoloa, HI, USA, 2014, pp. 3025–3034.
[5] M. Prensky, "Digital game-based learning," *Comput. Entertain.*, vol. 1, no. 1, pp. 21–21, 2003.
[6] R. E. Mayer, *Multimedia Learning*, 3rd ed. Cambridge, U.K.: Cambridge University Press, 2021.
[7] R. M. Branch, *Instructional Design: The ADDIE Approach*. New York: Springer, 2010.
[8] M. Molenda, "In search of the elusive ADDIE model," *Perform. Improv.*, vol. 42, no. 5, pp. 34–36, 2003.
[9] R. S. Pressman and B. R. Maxim, *Software Engineering: A Practitioner's Approach*, 9th ed. New York: McGraw-Hill, 2020.
[10] English Heritage, "Shrewsbury Flaxmill Maltings," 1797. [Daring]. Tersedia: https://www.english-heritage.org.uk/visit/places/shrewsbury-flaxmill-maltings/history/
[11] National Park Service, "Lowell: The Story of an Industrial City — Mill Power Drives," [Daring]. Tersedia: https://www.nps.gov/articles/lowell-handbook-mill-power-drives.htm
[12] Historic England, "Textile Mills of Lancashire: The Legacy," 2020. [Daring]. Tersedia: https://historicengland.org.uk/images-books/publications/textile-mills-lancashire-legacy/
[13] Smithsonian National Museum of American History, "Model, Horizontal Mill Engine and Boiler, circa 1870," [Daring]. Tersedia: https://www.si.edu/object/model-horizontal-mill-engine-and-boiler-ca-1870
[14] Microsoft, "Playwright: Fast and reliable end-to-end testing for modern web apps," [Daring]. Tersedia: https://playwright.dev/
[15] Vercel, "Next.js Documentation," [Daring]. Tersedia: https://nextjs.org/docs
[16] Three.js, "Three.js Documentation," [Daring]. Tersedia: https://threejs.org/docs/
