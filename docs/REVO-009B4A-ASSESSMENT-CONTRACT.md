# REVO-009B.4A — ASSESSMENT-CONTRACT

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Makna penilaian (B4A-ASM-01–03)

Sumber skor adalah jawaban yang secara eksplisit diperiksa dan disubmit pada bank 2.0 revisi kanonis, setelah bukti eksperimen tervalidasi. Kecepatan klik, lama bermain, FPS, animasi, jumlah kunjungan dan total produksi tidak memberi poin. Cek konsep Assembly tetap gerbang terpisah, tidak ditambahkan ke skor Reflection.

**Usulan D02:** N=4, bobot setiap soal 1, skor bilangan bulat 0–4; persen=(benar/N)×100 ditampilkan satu desimal dengan locale Indonesia. Perbandingan jawaban memakai ID opsi untuk questionId yang tepat; bukan indeks visual atau skor/boolean yang ditemukan dalam storage. Bila D01 berubah, denominator mengikuti jumlah soal di revisi bank yang sama, bukan hardcode 4 lintas revisi.

```text
canSubmit = experimentComplete && active.contentRevision == canonicalRevision
            && tepat N questionId kanonis, semua selectedOptionId sah dan checked
raw = jumlah jawaban result.answers[q.id] == q.correct
percent = (raw / N) * 100
reflectionComplete = result valid untuk canonicalRevision dan evidenceRevision saat ini
levelComplete = exploreComplete && assemblyComplete && experimentComplete && reflectionComplete
```

Skor tidak perlu dipersistenkan. result menyimpan ID jawaban, attemptNumber, revisi konten dan revisi bukti; raw/percent dihitung ulang pada restore/render. Field score/passed/levelComplete asing diabaikan. Validasi format tidak dapat membuktikan perilaku pengguna asli karena semua data lokal bisa diedit.

## Completion, skor dan penguasaan

| Konsep | Aturan usulan | Tidak boleh disimpulkan |
| --- | --- | --- |
| Completion latihan |Prasyarat sah + semua soal checked + submit lengkap |Bukan kunjungan/klik tombol kosong |
| Skor Reflection |0–N dari jawaban result terbaru |Bukan gabungan cek Assembly/best score |
| Penguasaan materi |Memerlukan bukti penilaian yang dirancang/divalidasi terpisah |Skor penuh tidak membuktikan enam tujuan atau transfer nyata |
| Kelulusan akademik |Tidak didefinisikan prototipe |Tidak boleh muncul label nilai resmi/lulus penelitian |

**Tidak ada ambang kelulusan dalam usulan D02.** Result 0/4 tetap menyelesaikan latihan dan memberi ajakan meninjau/mengulang. Menambahkan ambang 75/80/100 membutuhkan persetujuan baru dan justifikasi pedagogis. Salah bukan gerbang yang memaksa memilih benar setelah feedback untuk menyamarkan skor.

## Contoh penghitungan (ilustrasi, bukan data siswa)

| Jawaban benar dari 4 | Raw | Persen usulan | Completion bila submit/prasyarat sah |
| --- | --- | --- | --- |
|4 |4/4 |100,0% |Ya |
|3 |3/4 |75,0% |Ya |
|1 |1/4 |25,0% |Ya |
|0 |0/4 |0,0% |Ya; bukan klaim memahami |
|Baru 3 soal checked |Belum ada result |Tidak ditampilkan sebagai nilai akhir |Tidak |

## Aturan hasil dan retry (D03)

Attempt pertama bernomor 1. Retry eksplisit membuat nomor berikutnya dari result terakhir, responses kosong dan cursor awal. Result sebelumnya tidak dihapus selama retry. Batalkan retry melalui konfirmasi menghapus active saja. Submit retry yang sah mengganti result sebelumnya walaupun skor lebih rendah; jangan mengakumulasi atau mengambil maksimum. Simpan hanya result terbaru dan active saat ini, bukan seluruh riwayat. Nomor attempt bukan bukti anti-kecurangan.

Check tidak menghitung nilai final, submit tidak boleh dipanggil dua kali untuk active yang sama, dan retry bukan retry runner pengujian. Navigasi Back/Next tidak mengubah jawaban checked. [State dan navigasi](REVO-009B4A-REFLECTION-CONTRACT.md).

## Input invalid dan hasil tidak lengkap

| Input/keadaan | Penanganan usulan |
| --- | --- |
|Tidak ada opsi dipilih |Check/Next/submit tidak berjalan; pesan dan fokus fieldset |
|Opsi asing/salah questionId |Tolak response terkait; jangan memberi default jawaban benar |
|Result berisi kurang/lebih/duplikat questionId |Tolak result; tidak ada completion; Object.keys/own fields dipakai |
|Angka negatif, NaN, Infinity, pecahan sebagai opsi/skor |Opsi harus ID string kanonis; score asing tidak dipakai; tolak shape response invalid |
|checked=true tanpa pilihan sah |Normalisasi menjadi belum diperiksa; tidak mengarang jawaban |
|contentRevision/evidenceRevision berbeda |Cabut result/draft turunan, pertahankan hulu sah, jelaskan ulang refleksi |
|Bukti4 kondisi ada tetapi satu input/outcome tidak sah |Cabut catatan itu dan refleksi/completion turunannya |
|Storage gagal setelah submit |Hasil sesi dapat terlihat dengan “Belum tersimpan”; tidak mengklaim persistensi |

## Keterbatasan untuk laporan/penelitian

Feedback segera membuka alasan dan kunci. Skor ini adalah latihan formatif berbantuan feedback, tidak dapat diperlakukan sebagai pre-test/post-test independen, instrumen tervalidasi, nilai resmi atau ukuran kausal efektivitas tanpa rancangan/validasi penelitian terpisah. Empat soal berfokus pada model dan belum mengukur tujuan produksi massal/dampak sosial secara memadai. [Dokumen guru](REVO-009B4A-TEACHER-VALIDATION.md) menyediakan review; persetujuan dan data kelas masih kosong. Target publikasi pengguna dicatat sebagai tujuan, bukan hasil penerimaan jurnal atau bukti ilmiah.
