# REVO-009B.4B/C — Lembar Review Guru

Tanggal penyusunan: **30 November 2026, Asia/Jakarta**. Revisi bank implementasi: **electric-reflection-draft-2**.

**DRAFT — PENDING TEACHER VALIDATION. Belum ada persetujuan guru.** Tanda “—” berarti belum diisi, bukan diterima atau ditolak. Dokumen ini memuat teks yang benar-benar dipakai kandidat prototipe; bukan hasil review yang direkayasa. [Sumber bank](../src/lib/revo/industry-2/reflection-questions.ts).

## Hubungan dengan spesifikasi dan implementasi

Delapan kontrak [B.4A](REVO-009B4A-SPECIFICATION.md) tetap menjadi snapshot spesifikasi sebelumnya. Pengguna kemudian meminta “yu lanjut sampe selesai”; D01–D07 dipakai sebagai default prototipe internal sesuai pemberitahuan pada awal implementasi. Ini tidak memberikan persetujuan materi atas nama guru atau mengubah skor menjadi penilaian resmi.

Revisi 2 memperjelas bahasa feedback siswa dan menghilangkan istilah kode model dari layar belajar. ID pertanyaan, opsi, kunci, empat observasi, serta bobot penilaian tetap sama. Catatan teknis di lembar ini membantu memeriksa hubungan model dan pertanyaan; catatan itu tidak ditampilkan sebagai paragraf tambahan kepada siswa.

## Metadata review

| Hal yang dicatat | Isian guru yang belum diisi |
| --- | --- |
| Nama/peran reviewer | — |
| Institusi dan tingkat siswa | — |
| Tanggal review | — |
| Revisi/build yang benar-benar ditinjau | — |
| Keputusan keseluruhan | — |
| Catatan dan tindak lanjut | — |

Saat review nyata, gunakan keputusan diterima, diterima dengan revisi, atau perlu revisi sebelum digunakan. Tidak satu pun dipilih sekarang. Rekam revisi materi setelah perubahan; jangan mengisi tanggal/persetujuan sebelum review berlangsung.

## Materi dan batas model yang perlu ditinjau

| Konsep | Bukti yang tersedia | Batas interpretasi | Persetujuan | Catatan |
| --- | --- | --- | --- | --- |
| Pasokan dan motor | normal dibanding no-power | Model kualitatif; tidak mengukur tegangan atau efisiensi | — | — |
| Jalur listrik dan mekanis | E1/E2 dibanding M1/M2/M3; no-drive | Sambungan bukan petunjuk mengubah transmisi mesin nyata | — | — |
| Aliran benda kerja | normal/no-drive/blocked | Bukan jumlah atau laju produksi historis | — | — |
| Konveyor terhalang | blocked: motor tertahan dan produksi terputus | Asumsi tanpa selip; tidak menghitung panas, proteksi, inersia atau kerusakan nyata | — | — |
| Pembagian tugas dan komponen standar | Materi stations dan OBJ-05 | Empat kondisi tidak memvariasikan faktor ini; belum dinilai memadai oleh soal | — | — |
| Dampak sosial/ritme kerja | Tujuan OBJ-06 dan konteks historis pada roadmap | Tidak dapat disimpulkan dari empat status mesin; perlu sumber dan aktivitas terpisah | — | — |

Istilah teknis catatan reviewer: off=berhenti, turning=berputar, stalled=tertahan, moving=bergerak, stopped=berhenti, blocked=terhalang, flowing=mengalir, interrupted=terputus. Bukti raw memakai ID tersebut agar dapat diperiksa terhadap [model aktual](../src/lib/revo/industry-2/experiment.ts). Itu bukan pengukuran mesin nyata.

## Soal, pilihan, kunci dan feedback yang perlu direview

### R2-Q01 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Pada kondisi normal yang kamu catat, mengapa konveyor dapat membawa benda kerja?

Bukti pembanding: normal. Tujuan: OBJ-01, OBJ-02, OBJ-03, OBJ-04.

| Opsi ID | Teks pilihan aktual | Feedback siswa aktual setelah diperiksa |
| --- | --- | --- |
| panel-moves-goods | Panel distribusi langsung menggerakkan dan membawa benda kerja. | Panel menyalurkan listrik ke motor. Bandingkan fungsi panel dengan putaran poros dan gerak benda kerja pada kondisi normal. |
| energy-to-motion | Listrik memasok motor; putaran diteruskan melalui transmisi ke rol konveyor. | Tepat. Pada kondisi normal motor berputar, transmisi meneruskan gerak, dan konveyor memindahkan benda kerja. |
| goods-carry-electricity | Benda kerja membawa arus listrik dari panel ke stasiun berikutnya. | Benda kerja berada pada jalur material. Jalur listrik memasok motor, sedangkan gerak ke rol melalui jalur mekanis. |

**Kunci draf:** energy-to-motion.

Catatan teknis untuk reviewer: Skenario normal menghasilkan motor turning, conveyor moving dan production flowing. Kontrak tidak memberi angka produktivitas.

| Keputusan guru | Catatan/revisi | Reviewer dan tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q02 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Dari kondisi normal, listrik diputus sementara transmisi tetap tersambung dan konveyor bebas. Mengapa aliran produksi terputus pada model?

Bukti pembanding: normal, no-power. Tujuan: OBJ-01, OBJ-02.

| Opsi ID | Teks pilihan aktual | Feedback siswa aktual setelah diperiksa |
| --- | --- | --- |
| belt-disappears | Mematikan listrik otomatis melepaskan sabuk transmisi. | Pada catatan listrik terputus, transmisi masih tersambung. Bandingkan sakelar listrik dan sambungan mekanis sebagai dua keadaan berbeda. |
| stations-lose-order | Urutan stasiun kerja berubah ketika listrik dimatikan. | Percobaan ini tidak mengubah urutan stasiun. Satu perubahan yang diuji adalah pasokan listrik ke penggerak. |
| motor-loses-supply | Motor tidak mendapat pasokan untuk menghasilkan putaran, sehingga konveyor berhenti. | Tepat. Sambungan mekanis masih ada, tetapi tanpa pasokan motor tidak menghasilkan putaran pada model. |

**Kunci draf:** motor-loses-supply.

Catatan teknis untuk reviewer: Saat running=true, power=false, transmission=true, obstruction=false: motor off, conveyor stopped, production interrupted.

| Keputusan guru | Catatan/revisi | Reviewer dan tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q03 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Listrik tersedia dan motor berputar, tetapi transmisi diputus. Penjelasan mana yang sesuai dengan catatanmu?

Bukti pembanding: normal, no-drive. Tujuan: OBJ-03, OBJ-04.

| Opsi ID | Teks pilihan aktual | Feedback siswa aktual setelah diperiksa |
| --- | --- | --- |
| motion-path-broken | Putaran motor tidak sampai ke rol konveyor; aliran benda kerja berhenti. | Tepat. Catatan transmisi terputus memisahkan motor yang tetap berputar dari konveyor yang berhenti karena jalur mekanis terputus. |
| electricity-missing | Motor tidak menerima listrik sehingga seluruh bagian berhenti. | Pada catatan transmisi terputus, listrik masih tersedia dan motor tetap berputar. Gangguan yang diuji adalah transmisi, bukan pasokan listrik. |
| conveyor-independent | Konveyor terus bergerak karena listrik langsung membawa benda kerja. | Konveyor memerlukan putaran yang sampai ke rol. Listrik yang tersedia pada motor tidak menggantikan transmisi mekanis. |

**Kunci draf:** motion-path-broken.

Catatan teknis untuk reviewer: no-drive: motor turning, driveMoving=false, conveyor stopped, production interrupted. Sabuk transmisi bukan permukaan pengangkut barang.

| Keputusan guru | Catatan/revisi | Reviewer dan tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q04 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Pada model dengan sambungan tanpa selip ini, listrik tersedia dan transmisi tersambung, tetapi konveyor diberi penghalang. Kesimpulan mana yang didukung catatan?

Bukti pembanding: normal, blocked. Tujuan: OBJ-03, OBJ-04.

| Opsi ID | Teks pilihan aktual | Feedback siswa aktual setelah diperiksa |
| --- | --- | --- |
| always-continues | Produksi pasti terus mengalir selama listrik tersedia. | Catatan konveyor terhalang menunjukkan motor tertahan dan aliran produksi terputus. Pasokan listrik saja tidak menjamin jalur material dapat bergerak. |
| blocked-model-limit | Hambatan menahan konveyor dan motor pada model; catatan ini tidak mengukur panas atau proteksi motor nyata. | Tepat. Model mengasumsikan sambungan tanpa selip dan tidak menghitung panas, proteksi, inersia atau kerusakan motor nyata. |
| measured-protection-trip | Catatan membuktikan suhu motor naik dan proteksi listrik nyata telah memutus arus. | Suhu dan proteksi tidak dihitung. Jangan menyimpulkan pengukuran atau prosedur mesin nyata dari status model kualitatif ini. |

**Kunci draf:** blocked-model-limit.

Catatan teknis untuk reviewer: blocked: motor stalled, driveMoving=false, conveyor blocked, production interrupted. Generalisasi perilaku semua motor nyata tidak didukung.

| Keputusan guru | Catatan/revisi | Reviewer dan tanggal |
| --- | --- | --- |
| — | — | — |


## Kebijakan assessment prototipe

| Kebijakan aktual | Hal yang perlu ditinjau guru | Persetujuan | Catatan |
| --- | --- | --- | --- |
| Empat soal pilihan tunggal | Kecukupan jumlah, tingkat kesulitan, keterkaitan tujuan | — | — |
| Satu poin per jawaban benar, 0–4 | Kelayakan sebagai latihan formatif | — | — |
| Tanpa ambang kelulusan; 0/4 boleh selesai latihan | Pembedaan completion, skor dan penguasaan | — | — |
| Feedback setelah Check, lalu jawaban dikunci | Kejelasan miskonsepsi dan dukungan belajar | — | — |
| Retry penuh tanpa penalti; hasil terbaru mengganti sebelumnya | Kesesuaian penggunaan kelas, bukan klaim best score | — | — |
| Jawaban/data lokal | Bukan penilaian akademik tepercaya atau autentikasi peserta | — | — |

OBJ-01 sampai OBJ-04 dipetakan ke soal konsep model. OBJ-05/OBJ-06 belum diukur memadai oleh empat soal; completion tidak boleh diberi arti seluruh kompetensi telah dikuasai. Usulan diskusi tanpa skor tetap memerlukan guru/sumber: “Apa yang belum bisa disimpulkan tentang pengalaman pekerja atau dampak sosial hanya dari catatan mesin ini? Bukti tambahan apa yang diperlukan?”

## Batas untuk laporan dan publikasi

Skor latihan dengan kunci/feedback dan retry bukan pre-test/post-test independen. Belum ada data siswa, validitas/reliabilitas instrumen, analisis efektivitas, hasil uji sekolah, atau penerimaan jurnal. Persetujuan materi guru tidak otomatis memvalidasi instrumen penelitian. Target publikasi SINTA adalah tujuan pengguna, bukan hasil yang dapat diklaim dari build dan tes otomatis.

Lembar ini siap dipakai untuk review nyata. Perangkat sekolah, Firefox/Safari, pembaca layar serta profiling resource panjang tetap belum tervalidasi. Jangan mengganti tanda “—” dengan persetujuan tanpa bukti review.
