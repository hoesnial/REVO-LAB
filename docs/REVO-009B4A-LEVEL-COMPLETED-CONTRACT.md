# REVO-009B.4A — LEVEL-COMPLETED-CONTRACT

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Prasyarat dan direct access (B4A-CMP-01–03)

Rute usulan D05: /revo-lab/industry-2/completed. Rute ini BELUM ADA. Entry menunggu provider hydrate dan normalisasi; hanya tampil bila Explore 7/7, lima sambungan sah, tiga cek konsep benar, empat observasi sah dan result lengkap untuk revisi konten/bukti saat ini. page view, timer, tombol “Selesai” atau boolean storage tidak menciptakan completion.

| Keadaan pada direct URL/reload | Perilaku usulan |
| --- | --- |
|Hidrasi belum selesai |Loading aria-busy, tanpa skor/selebrasi sementara |
|Explore/Assembly/Experiment belum sah |Gate menjelaskan prasyarat pertama yang kurang, tautan ke tahap itu; tanpa result buatan |
|Semua observasi ada, draft refleksi belum disubmit |Kembali/lanjut Reflection; tidak memakai draft sebagai hasil |
|Result invalid atau revisi berbeda |Cabut result/completion; pemberitahuan dan tautan memperbaiki tahap; raw repair sesuai kontrak progres |
|Result valid persisten |Ringkasan dihitung ulang, fokus h1; tidak menjalankan mesin atau attempt baru |
|Result sesi valid tetapi storage gagal |Ringkasan sesi boleh tampil dengan peringatan belum tersimpan; reload tidak dijamin |
|Retry sedang aktif dan result lama valid |Tampilkan “Hasil sebelumnya; percobaan ulang belum dikirim” dan aksi lanjut retry |
|Versi simpanan tidak didukung/konflik |Gate pemulihan/read-only; jangan mempromosikan legacy menjadi hasil baru |

Client gate mengatur UX/konsistensi lokal; tidak dapat mengotentikasi jawaban atau menggantikan penilaian server yang tidak tersedia.

## Informasi ringkasan yang diizinkan

- Identitas era 2.0 dan judul “Latihan Industri 2.0 selesai”; hindari klaim semua tujuan sudah dikuasai.
- Explore 7/7; koneksi5/5 dan konsep 3/3; daftar A–D dengan input/outcome tersimpan yang telah divalidasi.
- Skor Reflection aktual benar/N dan persen usulan D02, nomor attempt/revisi konten, serta status penyimpanan. Semua dihitung dari evidence/result kanonis, bukan hardcoded nilai sempurna.
- Penjelasan inti yang dirujuk dari materi draf: listrik→motor→transmisi→konveyor; daya mati/transmisi putus/hambatan memengaruhi aliran model dengan cara berbeda. blocked bukan pengukuran panas/proteksi motor nyata.
- Status DRAFT — PENDING TEACHER VALIDATION; penjelasan bahwa selesai latihan/skor formatif bukan bukti efektivitas atau nilai akademik.

Tidak menampilkan angka laju produksi historis, waktu belajar, identitas siswa, “semua kompetensi tercapai”, persetujuan guru palsu, atau tautan Industri 3.0 yang terbuka. Tujuan OBJ-05/OBJ-06 mempunyai celah assessment yang disebutkan pada kontrak Reflection.

## Navigasi, retry dan replay

“Menu Utama” menuju /revo-lab dan mempertahankan hasil. “Lihat Refleksi” membuka review read-only hasil terakhir. “Ulangi Refleksi” memulai active baru tanpa menghapus result lama (D03). “Ulangi Industri 2.0” membuka konfirmasi reset penuh dengan rincian Explore/Assembly/Experiment/Reflection yang akan dicabut; Batal/Escape tidak mengubah data. Reset hanya 2.0 dan memakai tombstone/aturan gagal storage pada [kontrak progres](REVO-009B4A-PROGRESS-CONTRACT.md). Tidak ada tombol yang membuka Industri 3.0 otomatis.

Menu final: retry aktif→“Lanjutkan Refleksi”; result sah tanpa retry→“Lihat Hasil”; lainnya→checkpoint sah. Review tahap sebelumnya tidak menggeser checkpoint. Browser Back harus tetap menjalankan gate jika hasil sudah dicabut oleh reset/konflik.

## Spesifikasi UI/UX bersama Reflection (B4A-UX-01–04)

Gunakan [design system](REVO-DESIGN-SYSTEM.md), RevoScreenHeader, RevoStageBadge, RevoDialog, RevoLearningObjectives, native fieldset/radio/progress dan pola RevoAnswerFace. Header/tombol memakai token semantik yang ada. Jangan memasukkan state/materi I1 ke provider I2. RevoLevelCompleted1.0 adalah referensi pola ringkasan, bukan alasan menyalin konten sejarah atau mengubah tampilan 1.0.

### Wireframe desktop/tablet lebar — usulan

```text
Reflection
+------------------------------------------------------------+
| Header: REVO / Era2 / Menu / Tujuan / Reset                 |
| Eksplorasi✓   Perakitan✓   Eksperimen✓   Refleksi aktif      |
+----------------------+-------------------------------------+
| Bukti A–D            | Pertanyaan i dari4 / jumlah checked   |
| input + outcome      | legend pertanyaan                     |
| batas model          | ( ) opsi A   ( ) opsi B   ( ) opsi C   |
| tinjau eksperimen    | status pilihan + feedback setelahCheck|
| [gulir internal]     | [gulir internal bila panjang]         |
+----------------------+-------------------------------------+
| Back/tinjau | Periksa / Berikutnya / Kirim (sesuai state)    |
| status simpan terpisah, tidak menutupi tombol               |
+------------------------------------------------------------+
Completed
+------------------------------------------------------------+
| Header REVO / Era2 / Menu                                 |
| h1 Latihan selesai + status draf/simpanan                  |
| Explore7/7 | Koneksi5/5+Konsep3/3 | Observasi4/4 | Skor x/N |
| Catatan A–D, alasan model, cakupan yang belum diukur        |
| [badan bergulir internal]                                 |
| Menu | Lihat Refleksi | Ulangi Refleksi | Ulangi Era2       |
+------------------------------------------------------------+
```

### Wireframe320 px — usulan

```text
┌─────────────────────────┐
│ REVO  Menu Tujuan Reset │ ← ikon bernama,44px
│ rel tahap ringkas       │
├─────────────────────────┤
│ Pertanyaan i dari4      │
│ [Lihat catatan A–D]     │ ← disclosure inline
│ legend + pilihan       │
│ radio satu kolom       │
│ feedback teks/ikon      │
│ badan gulir internal   │
├─────────────────────────┤
│ Back  Periksa/Next/Kirim│ ← baris sendiri;wrap jika perlu
│ status penyimpanan     │
└─────────────────────────┘
Completed memakai struktur sama:
judul → kartu hasil bertumpuk → catatan/batas model → aksi.
```

Pada tablet 768×1024, pakai satu kolom bila dua kolom membuat teks/kontrol sempit; breakpoint mengikuti ruang aktual, bukan mengecilkan font. Target viewport: 1920×1080,1440×900,1366×768,1280×720,768×1024,390×844,320×568 dan 844×390. Teks inti minimal 15 px compact,15–16 px sesuai token; target utama44×44 px; teks boleh membungkus, tidak ellipsis untuk materi/jawaban. Baris aksi mempunyai ruang dalam grid, tidak overlay badan. Pakai min-height:0 dan scroller internal; header/status tidak menghabiskan semua ruang pada landscape pendek. Zoom/reflow dicatat sebagai review aksesibilitas tambahan, bukan klaim kepatuhan otomatis.

Kontras target kontrak: 4,5:1 teks biasa,3:1 teks besar/kontrol dan indikator fokus terlihat; hasil ukur halaman baru masih NOT RUN. Jangan mewarisi teks panel gelap di permukaan krim atau memakai warna sebagai satu-satunya makna. Ikon dekoratif aria-hidden; tombol ikon punya aria-label. Native radio memiliki legend/nama opsi dan deskripsi keadaan. feedback aria-live=polite/atomic satu pengumuman setelah Check, bukan per-frame.

### Fokus dan keadaan layar

| Trigger/state | Perilaku usulan |
| --- | --- |
|Masuk rute Reflection/Completed |Fokus h1 tabindex=-1 setelah hidrasi/gate selesai; jangan merampas fokus ketika hanya save berubah |
|Next/Back pertanyaan |Fokus heading/legend soal baru; scroll panel soal ke awal |
|Pilihan/Check |Fokus tetap pada interaksi, feedback diumumkan; target tidak tertutup baris aksi |
|Submit kosong/invalid |Pesan spesifik dan fokus fieldset/soal yang kurang |
|Dialog tujuan/reset |Fokus masuk/terkurung oleh RevoDialog; Escape/tutup ke trigger; konfirmasi reset ke heading tahap aman |
|Loading |aria-busy + teks memuat; tanpa skor/completion sementara |
|Empty/locked |Pesan tahap kurang dan tautan jelas; bukan hasil0/4 yang dibuat otomatis |
|Storage unavailable |Peringatan “hasil sesi belum tersimpan”; tindakan coba simpan hanya saat pengguna memilih; jangan meminta kredensial |
|Unsupported/corrupt/conflict |Alasan terpisah, tidak overwrite otomatis; tindakan pemulihan sesuai kontrak |
|Reduced motion/tanpa WebGL |Seluruh pertanyaan, bukti tekstual dan hasil tetap berfungsi; tidak menambahkan canvas wajib |

Akses keyboard Tab/Shift+Tab, panah pada radio, Space/Enter pada aksi serta Escape dialog diperiksa sebelum rilis. Screen reader target harus dipilih dan diuji nyata; tidak dinyatakan PASS pada B.4A.
