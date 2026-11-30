# REVO-009B.4A — TEACHER-VALIDATION

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Status dan petunjuk review (B4A-TCH-01–03)

**DRAFT — PENDING TEACHER VALIDATION. BELUM ADA PERSETUJUAN GURU.** Kolom “—” berarti belum diisi, bukan disetujui/ditolak. Form ini tidak mengumpulkan data siswa dan tidak merupakan instrumen penelitian tervalidasi. Review harus menyebut revisi electric-reflection-draft-1 dan versi/build materi yang benar-benar ditinjau. Teks/kunci/feedback seluruhnya dapat direvisi guru.

| Metadata review | Isian guru yang belum diisi |
| --- | --- |
|Nama/peran reviewer |— |
|Institusi/konteks kelas |— |
|Tanggal/revisi/build yang ditinjau |— |
|Tujuan dan kesesuaian tingkat siswa |— |
|Keputusan keseluruhan |— |
|Catatan dan tindak lanjut |— |

Usulan keputusan form saat review nyata: diterima, diterima dengan revisi, atau perlu revisi sebelum dipakai. Tidak satu pun dipilih pada B.4A. Pengguna/pengembang tidak mengisi persetujuan atas nama guru. Bila direvisi, update bank/revisi/kontrak/test secara bersamaan.

## Materi, sumber dan batas model untuk diperiksa

Materi baru di bawah juga **DRAFT — PENDING TEACHER VALIDATION**. Sumber teknis S01–S05 pada spesifikasi membuktikan apa yang dilakukan model, bukan validasi ilmiah/historis oleh guru. [Roadmap009A](REVO-009A.md) memuat sumber sejarah awal yang perlu diverifikasi relevansi/isinya sebelum dipakai sebagai referensi artikel; B.4A tidak menambah klaim tanggal atau angka sejarah baru.

| Materi ID | Materi/konsep draf | Bukti model/sumber aktual | Batas yang wajib jelas | Persetujuan guru | Catatan |
| --- | --- | --- | --- | --- | --- |
|MAT-01 |Motor mengubah listrik menjadi gerak putar |S01 motor;normal/no-power |Model kualitatif, tidak mengukur tegangan/efisiensi |— |— |
|MAT-02 |Listrik berbeda dari transmisi mekanis |S02 E1/E2 vs M1/M2/M3;no-drive |Bukan praktik menyambung mesin nyata |— |— |
|MAT-03 |Sabuk transmisi membawa gerak;konveyor membawa benda kerja |S01 belt/conveyor;normal |Jangan menyamakan kedua sabuk atau aliran listrik/material |— |— |
|MAT-04 |Pasokan mati menghentikan penggerak pada model |S04 no-power |Transmisi masih tersambung;tanpa inersia |— |— |
|MAT-05 |Transmisi putus memisahkan motor dan rol |S04 no-drive |Motor tetap turning;produksi interrupted |— |— |
|MAT-06 |Hambatan menahan motor/konveyor pada model tanpa selip |S04 blocked dan evaluateElectricRun |Tidak mengukur panas/proteksi/kerusakan;tidak menggeneralisasi semua motor |— |— |
|MAT-07 |Stasiun/pembagian tugas/komponen standar berkaitan produksi massal |S01 stations dan OBJ-05 |Empat eksperimen tidak memvariasikan faktor ini;cakupan assessment masih kurang |— |— |
|MAT-08 |Konteks sosial/ritme kerja |OBJ-06 dan roadmap 009A |Tidak dapat disimpulkan dari empat status mesin;perlu sumber/konteks dan review tersendiri |— |— |

## Pemetaan tujuan dan keputusan cakupan

| Tujuan aktual | Soal/observasi usulan | Kecukupan yang harus dinilai guru | Persetujuan | Catatan |
| --- | --- | --- | --- | --- |
|OBJ-01 tenaga listrik |Q01, Q02;normal/no-power |Konsep dasar model |— |— |
|OBJ-02 perubahan menjadi putaran |Q01, Q02;normal/no-power |Penjelasan sebab-akibat, bukan hafalan nama |— |— |
|OBJ-03 jalur listrik/mekanis |Q01, Q03, Q04;normal/no-drive/blocked |Membedakan pasokan, transmisi, material |— |— |
|OBJ-04 aliran benda kerja |Q01, Q03, Q04 |Terbatas aliran, bukan produktivitas kuantitatif |— |— |
|OBJ-05 lini, pembagian tugas, komponen standar |Belum diukur oleh empat soal |D06 perlu keputusan cakupan/aktivitas;tidak klaim terpenuhi |— |— |
|OBJ-06 dampak sosial |Belum diukur oleh empat soal |Diskusi/sumber terpisah;tidak auto-score |— |— |

Usulan diskusi D06 tanpa nilai atau penyimpanan jawaban: “Apa yang belum bisa kita simpulkan tentang pengalaman pekerja atau dampak sosial hanya dari empat catatan mesin ini? Bukti tambahan apa yang diperlukan?” Guru memilih konteks dan sumber. Ini tidak menambah soal dinilai ke empat soal D01; keputusan materi/diskusi tetap menunggu review.

## Soal, opsi, kunci, alasan dan feedback lengkap

### R2-Q01 — DRAFT — PENDING TEACHER VALIDATION

Pertanyaan: Pada kondisi normal yang kamu catat, mengapa konveyor dapat membawa benda kerja?

Observasi pembanding: normal. Tujuan: OBJ-01, OBJ-02, OBJ-03, OBJ-04.

| Opsi ID | Teks opsi | Feedback usulan |
| --- | --- | --- |
| panel-moves-goods | Panel distribusi langsung menggerakkan dan membawa benda kerja. | Panel menyalurkan listrik ke motor. Bandingkan fungsi panel dengan putaran poros dan gerak benda kerja pada kondisi normal. |
| energy-to-motion | Listrik memasok motor; putaran diteruskan melalui transmisi ke rol konveyor. | Tepat. Pada kondisi normal motor berputar, transmisi meneruskan gerak, dan konveyor memindahkan benda kerja. |
| goods-carry-electricity | Benda kerja membawa arus listrik dari panel ke stasiun berikutnya. | Benda kerja berada pada jalur material. Jalur listrik memasok motor, sedangkan gerak ke rol melalui jalur mekanis. |

Kunci usulan: energy-to-motion. Alasan: Skenario normal menghasilkan motor turning, conveyor moving dan production flowing. Kontrak tidak memberi angka produktivitas.

| Keputusan guru | Catatan/revisi | Reviewer/tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q02 — DRAFT — PENDING TEACHER VALIDATION

Pertanyaan: Dari kondisi normal, listrik diputus sementara transmisi tetap tersambung dan konveyor bebas. Mengapa aliran produksi terputus pada model?

Observasi pembanding: normal, no-power. Tujuan: OBJ-01, OBJ-02.

| Opsi ID | Teks opsi | Feedback usulan |
| --- | --- | --- |
| belt-disappears | Mematikan listrik otomatis melepaskan sabuk transmisi. | Catatan no-power masih memiliki transmission=true. Bandingkan sakelar listrik dan sambungan mekanis sebagai dua keadaan berbeda. |
| stations-lose-order | Urutan stasiun kerja berubah ketika listrik dimatikan. | Percobaan ini tidak mengubah urutan stasiun. Satu perubahan yang diuji adalah pasokan listrik ke penggerak. |
| motor-loses-supply | Motor tidak mendapat pasokan untuk menghasilkan putaran, sehingga konveyor berhenti. | Tepat. Sambungan mekanis masih ada, tetapi tanpa pasokan motor tidak menghasilkan putaran pada model. |

Kunci usulan: motor-loses-supply. Alasan: Saat running=true, power=false, transmission=true, obstruction=false: motor off, conveyor stopped, production interrupted.

| Keputusan guru | Catatan/revisi | Reviewer/tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q03 — DRAFT — PENDING TEACHER VALIDATION

Pertanyaan: Listrik tersedia dan motor berputar, tetapi transmisi diputus. Penjelasan mana yang sesuai dengan catatanmu?

Observasi pembanding: normal, no-drive. Tujuan: OBJ-03, OBJ-04.

| Opsi ID | Teks opsi | Feedback usulan |
| --- | --- | --- |
| motion-path-broken | Putaran motor tidak sampai ke rol konveyor; aliran benda kerja berhenti. | Tepat. Catatan no-drive memisahkan motor yang tetap berputar dari konveyor yang berhenti karena jalur mekanis terputus. |
| electricity-missing | Motor tidak menerima listrik sehingga seluruh bagian berhenti. | Pada no-drive, power=true dan motor turning. Gangguan yang diuji adalah transmisi, bukan pasokan listrik. |
| conveyor-independent | Konveyor terus bergerak karena listrik langsung membawa benda kerja. | Konveyor memerlukan putaran yang sampai ke rol. Listrik yang tersedia pada motor tidak menggantikan transmisi mekanis. |

Kunci usulan: motion-path-broken. Alasan: no-drive: motor turning, driveMoving=false, conveyor stopped, production interrupted. Sabuk transmisi bukan permukaan pengangkut barang.

| Keputusan guru | Catatan/revisi | Reviewer/tanggal |
| --- | --- | --- |
| — | — | — |

### R2-Q04 — DRAFT — PENDING TEACHER VALIDATION

Pertanyaan: Pada model dengan sambungan tanpa selip ini, listrik tersedia dan transmisi tersambung, tetapi konveyor diberi penghalang. Kesimpulan mana yang didukung catatan?

Observasi pembanding: normal, blocked. Tujuan: OBJ-03, OBJ-04.

| Opsi ID | Teks opsi | Feedback usulan |
| --- | --- | --- |
| always-continues | Produksi pasti terus mengalir selama listrik tersedia. | Catatan blocked menunjukkan motor tertahan dan aliran produksi terputus. Pasokan listrik saja tidak menjamin jalur material dapat bergerak. |
| blocked-model-limit | Hambatan menahan konveyor dan motor pada model; catatan ini tidak mengukur panas atau proteksi motor nyata. | Tepat. Model mengasumsikan sambungan tanpa selip dan tidak menghitung panas, proteksi, inersia atau kerusakan motor nyata. |
| measured-protection-trip | Catatan membuktikan suhu motor naik dan proteksi listrik nyata telah memutus arus. | Suhu dan proteksi tidak dihitung. Jangan menyimpulkan pengukuran atau prosedur mesin nyata dari status model kualitatif ini. |

Kunci usulan: blocked-model-limit. Alasan: blocked: motor stalled, driveMoving=false, conveyor blocked, production interrupted. Generalisasi perilaku semua motor nyata tidak didukung.

| Keputusan guru | Catatan/revisi | Reviewer/tanggal |
| --- | --- | --- |
| — | — | — |


## Review mekanisme assessment

| Hal yang ditinjau | Usulan untuk dikonfirmasi | Keputusan guru | Catatan |
| --- | --- | --- | --- |
|Jumlah/jenis soal |4 pilihan tunggal dengan3 opsi, D01 |— |— |
|Skor/completion |1 poin/soal, tanpa ambang lulus;0/4 tetap selesai latihan, D02 |— |— |
|Feedback dan retry |Alasan setelah Check;retry penuh tanpa penalti, D03 |— |— |
|Cakupan/tingkat kesulitan |Soal menjelaskan model;OBJ-05/06 belum terukur memadai, D06 |— |— |
|Istilah/batas model |blocked tanpa selip, tidak mengajarkan praktik mesin nyata |— |— |
|Keterbacaan dan akses |Materi 15 px compact, target 44 px,320 px, keyboard, labels |— |— |

## Kesiapan laporan penelitian/publikasi

Belum ada hasil review guru, sampel siswa, data pre/post, analisis efektivitas, validitas/reliabilitas instrumen atau bukti penerimaan jurnal. Jangan mengisi nilai contoh sebagai data hasil penelitian. Keputusan guru tentang kecocokan materi tidak otomatis memvalidasi instrumen psikometrik atau membuktikan efektivitas media. Feedback dan retry membuat skor ini latihan berbantuan; instrumen studi independen memerlukan rancangan terpisah. Status artikel/target jurnal termasuk SINTA tidak dapat ditetapkan dari kesiapan kode.

Form ini siap untuk review nyata. Setelah guru memberi catatan, pengembang menautkan revisi materi dan tindak lanjut ke requirement/test terkait; jangan mengubah sel persetujuan sebelum review berlangsung. Gate penggunaan kelas/perangkat dan pengumpulan data tetap terpisah dari spesifikasi ini.
