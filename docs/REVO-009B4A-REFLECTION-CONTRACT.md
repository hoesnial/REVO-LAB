# REVO-009B.4A — REFLECTION-CONTRACT

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Scope dan tujuan (B4A-REF-01–06)

Usulan D01: empat pertanyaan, tiga opsi per pertanyaan, satu pilihan benar, urutan tetap. Ini bank baru 2.0 dengan revisi electric-reflection-draft-1, bukan materi kuis 1.0. Prasyarat: Explore 7/7 + lima sambungan sah + tiga konsep benar + empat observasi sah yang dinormalisasi. Render Reflection setelah hidrasi dan gate valid; jangan mencatat bukti/hasil hanya karena URL dibuka.

| Tujuan dari ELECTRIC_OBJECTIVES | Bukti dan soal usulan | Batas cakupan |
| --- | --- | --- |
| OBJ-01 penggunaan tenaga listrik |normal/no-power;Q01/Q02 |Konteks model pabrik, bukan seluruh sejarah elektrifikasi |
| OBJ-02 perubahan listrik menjadi putaran |normal/no-power;Q01/Q02 |Tidak mengukur besaran listrik |
| OBJ-03 listrik berbeda dari transmisi |normal/no-drive/blocked;Q01/Q03/Q04 |Tidak menguji rekayasa motor nyata |
| OBJ-04 aliran benda kerja |normal/no-drive/blocked;Q01/Q03/Q04 |Hanya aliran, bukan jumlah produksi |
| OBJ-05 lini, pembagian tugas, komponen standar |Materi stations ada di S01;empat skenario tidak memvariasikan pembagian tugas |Belum terukur oleh empat soal; keputusan D06 perlu guru |
| OBJ-06 dampak sosial/ritme kerja |Tidak diukur outcome eksperimen |Belum terukur; draf diskusi terpisah tanpa skor |

Materi ini mendukung latihan penjelasan konsep. Completion bukan bukti siswa menguasai enam tujuan. Untuk diskusi D06, usulan prompt tanpa penyimpanan jawaban: “Apa yang belum bisa kita simpulkan tentang pengalaman pekerja atau dampak sosial hanya dari empat catatan mesin ini? Bukti tambahan apa yang diperlukan?” Guru menentukan konteks/sumber sebelum penggunaan; tidak menambahkan kunci fakta sejarah tanpa sumber.

## Bank soal kanonis

Seluruh teks pertanyaan, opsi, kunci, alasan dan feedback di bawah berstatus **DRAFT — PENDING TEACHER VALIDATION**. Guru dapat meminta revisi; perubahan mengubah contentRevision sebelum data hasil baru dipakai.

### R2-Q01 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Pada kondisi normal yang kamu catat, mengapa konveyor dapat membawa benda kerja?

Bukti: `normal`; tujuan: OBJ-01, OBJ-02, OBJ-03, OBJ-04. Jenis: pilihan tunggal konseptual, bukan hafalan tanggal.

| Opsi stabil | Teks | Feedback setelah Check |
| --- | --- | --- |
| A / panel-moves-goods | Panel distribusi langsung menggerakkan dan membawa benda kerja. | Panel menyalurkan listrik ke motor. Bandingkan fungsi panel dengan putaran poros dan gerak benda kerja pada kondisi normal. |
| B / energy-to-motion | Listrik memasok motor; putaran diteruskan melalui transmisi ke rol konveyor. | Tepat. Pada kondisi normal motor berputar, transmisi meneruskan gerak, dan konveyor memindahkan benda kerja. |
| C / goods-carry-electricity | Benda kerja membawa arus listrik dari panel ke stasiun berikutnya. | Benda kerja berada pada jalur material. Jalur listrik memasok motor, sedangkan gerak ke rol melalui jalur mekanis. |

**Kunci:** energy-to-motion. **Alasan:** Skenario normal menghasilkan motor turning, conveyor moving dan production flowing. Kontrak tidak memberi angka produktivitas.

### R2-Q02 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Dari kondisi normal, listrik diputus sementara transmisi tetap tersambung dan konveyor bebas. Mengapa aliran produksi terputus pada model?

Bukti: `normal`, `no-power`; tujuan: OBJ-01, OBJ-02. Jenis: pilihan tunggal konseptual, bukan hafalan tanggal.

| Opsi stabil | Teks | Feedback setelah Check |
| --- | --- | --- |
| A / belt-disappears | Mematikan listrik otomatis melepaskan sabuk transmisi. | Catatan no-power masih memiliki transmission=true. Bandingkan sakelar listrik dan sambungan mekanis sebagai dua keadaan berbeda. |
| B / stations-lose-order | Urutan stasiun kerja berubah ketika listrik dimatikan. | Percobaan ini tidak mengubah urutan stasiun. Satu perubahan yang diuji adalah pasokan listrik ke penggerak. |
| C / motor-loses-supply | Motor tidak mendapat pasokan untuk menghasilkan putaran, sehingga konveyor berhenti. | Tepat. Sambungan mekanis masih ada, tetapi tanpa pasokan motor tidak menghasilkan putaran pada model. |

**Kunci:** motor-loses-supply. **Alasan:** Saat running=true, power=false, transmission=true, obstruction=false: motor off, conveyor stopped, production interrupted.

### R2-Q03 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Listrik tersedia dan motor berputar, tetapi transmisi diputus. Penjelasan mana yang sesuai dengan catatanmu?

Bukti: `normal`, `no-drive`; tujuan: OBJ-03, OBJ-04. Jenis: pilihan tunggal konseptual, bukan hafalan tanggal.

| Opsi stabil | Teks | Feedback setelah Check |
| --- | --- | --- |
| A / motion-path-broken | Putaran motor tidak sampai ke rol konveyor; aliran benda kerja berhenti. | Tepat. Catatan no-drive memisahkan motor yang tetap berputar dari konveyor yang berhenti karena jalur mekanis terputus. |
| B / electricity-missing | Motor tidak menerima listrik sehingga seluruh bagian berhenti. | Pada no-drive, power=true dan motor turning. Gangguan yang diuji adalah transmisi, bukan pasokan listrik. |
| C / conveyor-independent | Konveyor terus bergerak karena listrik langsung membawa benda kerja. | Konveyor memerlukan putaran yang sampai ke rol. Listrik yang tersedia pada motor tidak menggantikan transmisi mekanis. |

**Kunci:** motion-path-broken. **Alasan:** no-drive: motor turning, driveMoving=false, conveyor stopped, production interrupted. Sabuk transmisi bukan permukaan pengangkut barang.

### R2-Q04 — DRAFT — PENDING TEACHER VALIDATION

**Pertanyaan:** Pada model dengan sambungan tanpa selip ini, listrik tersedia dan transmisi tersambung, tetapi konveyor diberi penghalang. Kesimpulan mana yang didukung catatan?

Bukti: `normal`, `blocked`; tujuan: OBJ-03, OBJ-04. Jenis: pilihan tunggal konseptual, bukan hafalan tanggal.

| Opsi stabil | Teks | Feedback setelah Check |
| --- | --- | --- |
| A / always-continues | Produksi pasti terus mengalir selama listrik tersedia. | Catatan blocked menunjukkan motor tertahan dan aliran produksi terputus. Pasokan listrik saja tidak menjamin jalur material dapat bergerak. |
| B / blocked-model-limit | Hambatan menahan konveyor dan motor pada model; catatan ini tidak mengukur panas atau proteksi motor nyata. | Tepat. Model mengasumsikan sambungan tanpa selip dan tidak menghitung panas, proteksi, inersia atau kerusakan motor nyata. |
| C / measured-protection-trip | Catatan membuktikan suhu motor naik dan proteksi listrik nyata telah memutus arus. | Suhu dan proteksi tidak dihitung. Jangan menyimpulkan pengukuran atau prosedur mesin nyata dari status model kualitatif ini. |

**Kunci:** blocked-model-limit. **Alasan:** blocked: motor stalled, driveMoving=false, conveyor blocked, production interrupted. Generalisasi perilaku semua motor nyata tidak didukung.


## Kontrak interaksi

1. Entry menampilkan soal saat ini, jumlah “Pertanyaan i dari 4”, jumlah yang diperiksa dan ringkasan bukti yang dapat dibaca. Tombol “Periksa jawaban” disabled saat pilihan kosong; submit kosong melalui keyboard tetap ditolak dan fokus menuju fieldset/pesan.
2. Memilih opsi hanya menyimpan selectedOptionId. Tidak menampilkan benar/salah, menambah skor, atau membuat result.
3. Check memvalidasi questionId/optionId/revisi dan prasyarat, lalu menandai checked. Pilihan dikunci untuk attempt ini, termasuk pilihan salah. Feedback menyebut pilihan pengguna, jawaban benar, alasan opsi dan catatan pembanding. Warna dilengkapi teks/ikon.
4. Next hanya dari soal checked. Back meninjau soal sebelumnya read-only; tidak menambah nilai atau memberi kesempatan mengganti jawaban yang sudah diberi kunci. Tidak melompati soal pertama yang belum diperiksa. Review dilakukan pada urutan tetap; cursor bukan sumber skor.
5. Soal terakhir checked membuka “Kirim refleksi dan lihat hasil”. Hanya aksi ini mengubah active attempt lengkap menjadi result. Hindari double-click melalui guard attempt aktif dan event idempoten. Keluar/back browser/menu sebelum submit tidak membuat result.
6. Tombol lihat bukti menuju catatan/Experiment tanpa menyalakan mesin. Draft disimpan sebelum navigasi; kembali memulihkan posisi. Tujuan/reset memakai RevoDialog dan memulihkan fokus. Kunjungan tahap lama tidak menurunkan checkpoint.

## State transition usulan

```mermaid
stateDiagram-v2
  [*] --> Loading
  Loading --> Locked: prasyarat tidak sah
  Loading --> Draft: attempt kosong dan prasyarat sah
  Loading --> Selected: pilihan belum checked dipulihkan
  Loading --> Checked: feedback checked dipulihkan
  Loading --> ReadySubmit: semua checked belum submit
  Loading --> Result: result sah tanpa retry
  Draft --> Selected: pilih opsi
  Selected --> Selected: ubah sebelum Check
  Selected --> Checked: Check sah
  Checked --> Draft: Next soal berikut
  Checked --> Review: Back soal sebelumnya
  Review --> Checked: kembali ke soal aktif
  Checked --> ReadySubmit: semua soal checked
  ReadySubmit --> Result: submit lengkap sekali
  Result --> Draft: retry eksplisit
  Draft --> Result: batalkan retry dengan konfirmasi
  Draft --> Locked: prasyarat dicabut
  Result --> Locked: prasyarat dicabut
  Result --> Draft: revisi baru dan prasyarat tetap sah
```

Guard prasyarat dan revisi berlaku pada setiap state, termasuk Selected/Checked/ReadySubmit. Prasyarat hilang menuju Locked; revisi bank baru dengan prasyarat tetap sah mengosongkan draft/result lama lalu kembali ke Draft. Loading memulihkan state yang sesuai, tidak selalu memulai ulang soal.

Draft retry dapat memiliki result lama secara paralel, bukan berarti diagram menimpa hasil lama ketika retry dimulai. Jika ini attempt pertama, “batalkan retry” tidak tersedia. Result hanya menggantikan yang lama setelah submit baru sah.

| Keadaan | Yang dipersistenkan (usulan) | Reload/keluar |
| --- | --- | --- |
| selected belum checked |active.responses dan cursor |Pulih pilihan; belum feedback |
| checked |pilihan dan checked=true |Pulih feedback read-only; belum result |
| semua checked belum submit |active lengkap |Pulih siap submit; belum completion baru |
| result |answers/revisi/attemptNumber/evidenceRevision |Hitung ulang skor; result tidak dibuat ulang |
| retry parsial |active baru + result lama |Lanjut retry; hasil sebelumnya dapat ditinjau berlabel |
| storage unavailable |state sesi dan peringatan |Jangan menjanjikan pemulihan setelah reload |

Prasyarat hilang/revisi bank berubah mencabut hasil turunan sesuai [kontrak progres](REVO-009B4A-PROGRESS-CONTRACT.md). Retry penuh tanpa penalti/batas dan kebijakan latest-result adalah **usulan D03**, bukan keputusan final. Review tahap tidak sama dengan reset.
