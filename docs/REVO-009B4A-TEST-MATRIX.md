# REVO-009B.4A — TEST-MATRIX

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Status dan cara menggunakan

**65 test case direncanakan; semuanya NOT RUN.** Tidak ada halaman/validator V4 yang diimplementasikan pada B.4A. Test ID adalah protokol penerimaan untuk candidate berikutnya, bukan hasil browser baru. Beberapa langkah audit dokumen mempunyai pemeriksaan pendukung terpisah dengan ID DOC-B4A pada artefak verifikasi; itu tidak mengubah status eksekusi formal TC di bawah.

Baseline historis dari audit sebelumnya:128 browser PASS dalam 16 batch, 114 unit PASS, 0 FAIL/0 SKIP/0 retry runner;typecheck/lint/build PASS, audit produksi 0. Jangan menambahkan kasus rencana ke angka historis ini. Full browser tidak diulang karena perubahan hanya dokumentasi.

P0=melindungi evidence, completion, storage/isolasi atau kejujuran hasil. P1=UX/konten/kompatibilitas yang tetap wajib sebelum rilis target. “Automation eligibility” adalah pilihan cara uji, bukan bukti implementasi. Test data berupa fixture QA, bukan siswa nyata.

## Requirement → acceptance criterion → test

Kebutuhan dan AC kanonis ada di [spesifikasi](REVO-009B4A-SPECIFICATION.md). D01–D07 harus ditinjau sebelum expected behavior proposal dijadikan keputusan produksi. Jika keputusan berubah, revisi semua kontrak dan kasus terkait bersama-sama.

| Requirement ID | Acceptance criterion | Test ID |
| --- | --- | --- |
| B4A-SCP-01 | Hanya delapan dokumen dan artefak dokumentasi ditambahkan; semua file awal identik, HEAD/index tetap. | TC-B4A-001 |
| B4A-ANA-01 | Tujuh komponen, lima sambungan, tiga konsep, empat observasi dan perbedaan kedua era merujuk file/simbol nyata. | TC-B4A-002 |
| B4A-REF-01 | Hanya empat observasi sah beserta prasyarat Explore/Assembly membuka Reflection; kunjungan tidak menyelesaikan tahap. | TC-B4A-003, TC-B4A-004, TC-B4A-005 |
| B4A-REF-02 | Setiap soal mempunyai ID/opsi stabil, bukti observasi, tujuan, kunci, alasan dan status draf; usulan empat soal menunggu persetujuan. | TC-B4A-006 |
| B4A-REF-03 | Pilihan belum diperiksa; Check mengunci jawaban; Next hanya setelah Check; submit hanya setelah semua soal diperiksa; aksi ganda idempoten. | TC-B4A-007, TC-B4A-008, TC-B4A-009, TC-B4A-010, TC-B4A-011, TC-B4A-064 |
| B4A-REF-04 | Benar/salah memakai teks, penjelasan spesifik opsi dan rujukan observasi; warna tidak menjadi satu-satunya penanda. | TC-B4A-009, TC-B4A-010, TC-B4A-048 |
| B4A-REF-05 | Usulan retry penuh tanpa penalti; hasil terakhir tetap tersedia selama draft ulang, lalu diganti hasil terbaru setelah submit sah. | TC-B4A-021, TC-B4A-022, TC-B4A-023 |
| B4A-REF-06 | Back meninjau jawaban checked secara read-only; reload/menu memulihkan cursor dan draft; keluar tidak menyubmit otomatis. | TC-B4A-012, TC-B4A-013, TC-B4A-014 |
| B4A-ASM-01 | Usulan satu poin per jawaban benar; skor/total/persen dihitung ulang dari ID opsi dan revisi konten kanonis. | TC-B4A-007, TC-B4A-015, TC-B4A-016, TC-B4A-017, TC-B4A-022 |
| B4A-ASM-02 | Completion bergantung bukti dan submit lengkap, terpisah dari skor; usulan tanpa ambang lulus, termasuk skor 0/4. | TC-B4A-015, TC-B4A-016, TC-B4A-065 |
| B4A-ASM-03 | Jawaban kosong, ID asing, duplikat, bentuk salah atau revisi berbeda tidak menghasilkan hasil sah; skor tersimpan tidak dipercaya. | TC-B4A-008, TC-B4A-018, TC-B4A-019, TC-B4A-020, TC-B4A-039 |
| B4A-PRG-01 | Semua mutasi/reset/migrasi 2.0 tidak mengubah satu byte nilai kunci progres 1.0. | TC-B4A-035, TC-B4A-041 |
| B4A-PRG-02 | Flag selesai diturunkan dari bukti dan tahap sah; validasi skenario menghitung ulang outcome, tanpa mempercayai boolean completion. | TC-B4A-004, TC-B4A-027, TC-B4A-052 |
| B4A-PRG-03 | Usulan V4 terpisah memulihkan hanya bukti V1/V2/V3 yang sah, tanpa menambah observasi atau hasil refleksi; legacy dipertahankan. | TC-B4A-024, TC-B4A-025, TC-B4A-026, TC-B4A-027, TC-B4A-031, TC-B4A-055 |
| B4A-PRG-04 | Matriks reset mencabut seluruh bukti turunan; reset penuh memakai tombstone agar fallback legacy tidak menghidupkan progres lama. | TC-B4A-032, TC-B4A-033, TC-B4A-034, TC-B4A-035, TC-B4A-036, TC-B4A-037, TC-B4A-063 |
| B4A-PRG-05 | Result/draft yang terikat evidenceRevision atau contentRevision berbeda dicabut; data hulu valid tetap ada. | TC-B4A-038, TC-B4A-039 |
| B4A-PRG-06 | Read/write/remove/readback gagal mempunyai status jelas; sesi boleh berlanjut tanpa mengklaim persistensi; raw invalid/versi depan tidak ditimpa otomatis. | TC-B4A-028, TC-B4A-029, TC-B4A-030, TC-B4A-031, TC-B4A-036, TC-B4A-037, TC-B4A-056, TC-B4A-062 |
| B4A-PRG-07 | Review tahap sebelumnya tidak menurunkan checkpoint; menu mengutamakan retry aktif, lalu hasil sah, lalu tahap yang dapat dicapai. | TC-B4A-013, TC-B4A-021, TC-B4A-040 |
| B4A-CMP-01 | Completed hanya merender hasil dari submit lengkap tervalidasi dan seluruh prasyarat; direct URL/reload tidak membuat hasil. | TC-B4A-003, TC-B4A-018, TC-B4A-042, TC-B4A-064 |
| B4A-CMP-02 | Tampilkan 7/7, 5/5, 3/3, 4/4 dan skor aktual, revisi serta status simpan; tanpa angka produksi atau klaim penguasaan yang tidak diukur. | TC-B4A-043 |
| B4A-CMP-03 | Menu, tinjau refleksi dan retry/reset terpisah; reset merinci konsekuensi dan konfirmasi; Industri 3.0 tidak dibuka. | TC-B4A-044 |
| B4A-UX-01 | Pada viewport sasaran termasuk 320×568 dan landscape pendek: tidak ada overflow horizontal/gulir dokumen, panel internal dapat mencapai semua tombol. | TC-B4A-045 |
| B4A-UX-02 | Radio native, Tab/Shift+Tab/panah/Space/Enter, judul halaman/pertanyaan terfokus, dialog Escape dan pemulihan fokus berfungsi. | TC-B4A-046, TC-B4A-047 |
| B4A-UX-03 | Materi minimal 15 px compact, target aksi 44×44 px, kontras target 4,5:1 teks biasa dan 3:1 teks besar/kontrol, label keadaan tekstual. | TC-B4A-048, TC-B4A-051 |
| B4A-UX-04 | Loading tanpa flash skor, empty/locked, unsupported, storage unavailable dan konflik dibedakan; reduced motion dan tanpa WebGL tidak menghilangkan materi. | TC-B4A-049, TC-B4A-050 |
| B4A-SEC-01 | Normalisasi menolak state tidak konsisten; dokumen mengakui bahwa pemalsuan lokal yang sepenuhnya konsisten tetap dapat lolos dan bukan penilaian resmi. | TC-B4A-019, TC-B4A-052 |
| B4A-SEC-02 | Tidak menambah akun/backend/identitas siswa/telemetri/free text/timestamp wajib; label ID asing tidak dirender sebagai HTML. | TC-B4A-053, TC-B4A-056 |
| B4A-SEC-03 | Usulan perubahan storage dari tab lain membekukan mutasi dan meminta reload; tanpa merge otomatis atau janji transaksi/CAS lintas tab. | TC-B4A-054, TC-B4A-055 |
| B4A-QA-01 | Pada implementasi berikutnya seluruh assertion/cakupan 1.0 dan Explore/Assembly/Experiment 2.0 dipertahankan; hasil baru dan historis dipisah. | TC-B4A-057, TC-B4A-058 |
| B4A-QA-02 | Seluruh kasus rencana diberi NOT RUN; hanya pemeriksaan dokumentasi aktual boleh dilaporkan lulus pada B.4A. | TC-B4A-001, TC-B4A-059 |
| B4A-TCH-01 | Semua soal/materi baru ditandai DRAFT — PENDING TEACHER VALIDATION, termasuk kunci dan feedback. | TC-B4A-006, TC-B4A-060 |
| B4A-TCH-02 | Guru mendapat materi, opsi, kunci, alasan, batas model dan kolom persetujuan/catatan kosong; tidak ada persetujuan buatan. | TC-B4A-060 |
| B4A-TCH-03 | Pemetaan tujuan menunjukkan celah tujuan produksi massal/dampak sosial; skor formatif dengan feedback bukan pre/post-test tervalidasi atau bukti efektivitas. | TC-B4A-061, TC-B4A-065 |

## Protokol kasus

Untuk setiap eksekusi berikutnya tambahkan build/source/browser/OS atau alat bantu, waktu, status aktual dan tautan artefak. Jangan mengganti tabel rencana menjadi PASS hanya karena kode ditulis atau scenario mirip ada pada era1.0.

| Test ID | Requirement ID | Preconditions | Test steps | Expected result | Priority | Test type | Automation eligibility | Implementation status | Execution status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TC-B4A-001 | B4A-SCP-01, B4A-QA-02 | Snapshot sebelum B.4A tersedia | Bandingkan semua file awal, index dan HEAD; inventaris dokumen baru | Hanya dokumen/artefak diizinkan; hasil rencana tidak diberi PASS | P0 | Document audit | Otomatis: hash/links | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-002 | B4A-ANA-01 | Kode kedua era tersedia | Cocokkan PARTS/CONNECTIONS/CONCEPTS/SCENARIOS dan route aktual | 7/5/3/4, key V2/V3 terpisah; tidak menganggap rute baru sudah ada | P0 | Document audit | Otomatis + review | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-003 | B4A-REF-01, B4A-CMP-01 | Explore/Assembly lengkap; 3 observasi sah | Buka URL Reflection dan Completed langsung | Keduanya terkunci; arahkan ke eksperimen; tanpa jawaban/hasil baru | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-004 | B4A-REF-01, B4A-PRG-02 | Empat observasi ada tetapi satu outcome dipalsukan | Hydrate lalu buka Reflection | Catatan invalid dibuang; Reflection terkunci; tidak menerima flag completed | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-005 | B4A-REF-01 | Semua prasyarat dan 4 observasi sah | Masuk Reflection | Soal pertama/draft tersimpan dimuat; belum completion | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-006 | B4A-REF-02, B4A-TCH-01 | Bank draft yang disetujui untuk prototipe tersedia | Render keempat soal dan opsi | ID/teks/urutan/kunci/revisi sesuai bank; label draft tampil | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-007 | B4A-REF-03, B4A-ASM-01 | Soal belum dijawab | Pilih opsi tanpa Check | Status dipilih belum diperiksa; tidak ada skor/hasil/feedback benar-salah | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-008 | B4A-REF-03, B4A-ASM-03 | Tidak ada pilihan | Klik/submit Check; coba Next/submit akhir | Tidak menambah hasil; pesan pilih jawaban; fokus pada fieldset | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-009 | B4A-REF-03, B4A-REF-04 | Opsi benar dipilih | Check | Teks benar, alasan dan rujukan observasi; opsi terkunci; Next tersedia | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-010 | B4A-REF-03, B4A-REF-04 | Opsi salah dipilih | Check | Feedback spesifik miskonsepsi dan jawaban benar; salah tetap bernilai 0 pada attempt ini | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-011 | B4A-REF-03 | Soal sudah checked | Ubah radio, Check ganda, Next ganda cepat | Jawaban checked tetap; hanya satu perpindahan/commit per aksi sah | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-012 | B4A-REF-06 | Dua soal sudah checked | Back lalu Next; coba melompat melewati soal unchecked | Back read-only; tidak bisa melewati soal pertama yang belum diperiksa | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-013 | B4A-REF-06, B4A-PRG-07 | Draft soal kedua dipilih belum checked | Reload; keluar menu lalu lanjut | Cursor/pilihan pulih belum checked; tidak auto-submit | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-014 | B4A-REF-06 | Feedback salah terlihat | Reload; keluar lalu masuk | Feedback checked pulih; skor belum menjadi result final | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-015 | B4A-ASM-01, B4A-ASM-02 | Empat jawaban benar checked | Submit akhir | Skor 4/4, 100,0%; completion dari submit+bukti, bukan klik kunjungan | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-016 | B4A-ASM-01, B4A-ASM-02 | Empat jawaban salah checked | Submit akhir | Skor 0/4, 0,0%; selesai menurut usulan D02, tanpa klaim menguasai/lulus akademik | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-017 | B4A-ASM-01 | Satu jawaban benar dari empat, semuanya checked | Submit | Skor 1/4, 25,0%; tidak dibulatkan menjadi nilai benar tambahan | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-018 | B4A-ASM-03, B4A-CMP-01 | Hanya tiga jawaban checked | Kirim hasil palsu / buka Completed | Hasil ditolak; bukti eksperimen dipertahankan; belum completion | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-019 | B4A-ASM-03, B4A-SEC-01 | Raw score=999, levelComplete=true; jawaban valid campuran | Hydrate dan hitung hasil | Flag/skor asing diabaikan; skor dihitung ulang dari jawaban dan revisi | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-020 | B4A-ASM-03 | Opsi ID asing, angka negatif, NaN di memory atau duplikat soal | Normalisasi/submit tiap varian | Tolak result invalid; tidak membuat pilihan benar atau menyelesaikan soal | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-021 | B4A-REF-05, B4A-PRG-07 | Result 4/4 valid sudah ada | Mulai retry, jawab dua soal, buka menu/Completed | Draft retry dipulihkan; menu lanjut Reflection; hasil sebelumnya tetap berlabel; completion lama tidak hilang | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-022 | B4A-REF-05, B4A-ASM-01 | Result 4/4; retry baru lengkap bernilai 1/4 | Submit retry | Result terbaru 1/4 menggantikan 4/4; tidak menampilkan best score atau mengakumulasi nilai | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-023 | B4A-REF-05 | Retry aktif dan result lama valid | Pilih batalkan retry | Konfirmasi membuang draft retry saja; result lama tetap | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-024 | B4A-PRG-03 | V4 tidak ada; V1 eksplorasi sebagian/7 ID sah | Migrasi setiap varian | Hanya eksplorasi sah dipertahankan; tidak mencipta sambungan, observasi atau refleksi | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-025 | B4A-PRG-03 | V4 tidak ada; V2 Assembly lengkap sah | Migrasi | Sambungan/konsep sah tetap; tidak ada observasi/result; legacy tidak ditimpa | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-026 | B4A-PRG-03 | V4 tidak ada; V3 experiment lengkap sah | Migrasi | Empat observasi sah tetap; active/result refleksi null; belum level complete | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-027 | B4A-PRG-03, B4A-PRG-02 | V3 ID campuran, sambungan/prasyarat hilang, outcome salah | Migrasi | Pakai normalisasi hulu, cabut bukti turunan; tidak mengisi celah dari flags | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-028 | B4A-PRG-06 | V4 ada dengan versi depan / JSON rusak; V3 lengkap juga ada | Hydrate | Tidak fallback ke V3, tidak overwrite raw; gate unsupported/invalid dan aksi pemulihan eksplisit | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-029 | B4A-PRG-06 | getItem melempar / localStorage getter diblokir | Hydrate | Status unavailable jelas; tidak mengklaim save ditemukan/hilang permanen; sesi awal aman | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-030 | B4A-PRG-06 | setItem melempar saat submit | Submit lengkap | Result sesi boleh tampil dengan peringatan belum tersimpan; reload tidak dijamin mempertahankan | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-031 | B4A-PRG-03, B4A-PRG-06 | Migrasi sah; write/readback V4 gagal | Migrasi dan reload | Legacy tetap byte-identik; status unavailable/conflict; tidak menandai migrasi persisten berhasil | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-032 | B4A-PRG-04 | Explore/Assembly/observasi/refleksi/result lengkap | Konfirmasi Reset Eksperimen | Observasi, draft/result hilang; evidenceRevision naik; Explore/Assembly tetap; checkpoint experiment | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-033 | B4A-PRG-04 | Semua tahap lengkap | Konfirmasi Ulangi Perakitan | Explore tetap; sambungan/konsep/observasi/refleksi/result kosong; checkpoint assembly | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-034 | B4A-PRG-04 | Semua tahap lengkap | Konfirmasi hapus refleksi | Observasi/hulu tetap; draft/result dicabut; eligible Reflection, belum complete | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-035 | B4A-PRG-04, B4A-PRG-01 | V4 lengkap dan legacy V3 lengkap; I1 save ada | Reset penuh 2.0 lalu reload | Tombstone briefing V4 tersimpan sebelum hapus legacy; tidak resurrect; I1 byte-identik | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-036 | B4A-PRG-04, B4A-PRG-06 | Reset penuh; tulis tombstone berhasil, remove legacy gagal | Reset lalu reload V4 | Briefing tetap; peringatan penghapusan legacy parsial; tidak mengklaim semua data lama terhapus | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-037 | B4A-PRG-04, B4A-PRG-06 | Tulis tombstone gagal | Reset penuh | Reset sesi saja dengan peringatan; legacy tidak dihapus sehingga tidak merusak satu-satunya save | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-038 | B4A-PRG-05 | Result merujuk evidenceRevision lama | Hydrate setelah reset/perubahan bukti | Result/draft turunan dicabut; completion dihitung ulang turun | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-039 | B4A-PRG-05, B4A-ASM-03 | Revisi soal berganti | Hydrate result/draft revisi lama | Tidak menerjemahkan opsi diam-diam; result/draft invalid, hulu sah tetap; pemberitahuan ulang refleksi | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-040 | B4A-PRG-07 | Checkpoint completed/result sah | Tinjau Explore/Assembly/Experiment lalu menu | Checkpoint tidak turun; gate tahap lama menerima tahap lebih tinggi; mesin tetap berhenti saat keluar | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-041 | B4A-PRG-01 | Save I1 berisi eksperimen/refleksi/result | Migrasi, retry dan semua reset I2 | Nilai kunci I1 sebelum/sesudah identik | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-042 | B4A-CMP-01 | Submit lengkap sah tersimpan | Buka Completed langsung lalu reload | Ringkasan benar; tidak membuat attempt baru; mesin tidak berjalan | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-043 | B4A-CMP-02 | Result 1/4 dan 4 observasi sah | Baca seluruh ringkasan | 7/7,5/5,3/3,4/4,1/4 aktual; tanpa throughput historis, mastery atau persetujuan guru palsu | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-044 | B4A-CMP-03 | Completed terbuka | Menu, tinjau refleksi, batalkan reset, konfirmasi reset | Aksi terpisah dan konsekuensi jelas; Industri 3 tetap terkunci | P1 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-045 | B4A-UX-01 | Reflection dan Completed dengan teks terpanjang | Uji 1920×1080,1440×900,1366×768,1280×720,768×1024,390×844,320×568,844×390 | Tanpa overflow horizontal/gulir dokumen; panel internal mencapai seluruh konten dan CTA | P1 | UI/UX | E2E + inspeksi visual | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-046 | B4A-UX-02 | Reflection tanpa mouse | Tab/Shift+Tab/panah/Space/Enter, Check/Next/Back | Radio/aksi native bekerja; urutan fokus logis; tanpa trap di halaman | P1 | Accessibility | E2E + manual | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-047 | B4A-UX-02 | Rute/soal baru dan dialog reset | Masuk rute; Next; buka dialog, Escape/tutup | Fokus judul/legend tepat; dialog memulihkan trigger; header/CTA tidak menutupi fokus | P1 | Accessibility | E2E + manual | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-048 | B4A-UX-03, B4A-REF-04 | Opsi selected/correct/incorrect/disabled | Ukur kontras, font, target dan baca label | Target 44×44, materi compact≥15 px, 4,5:1 teks biasa/3:1 besar-kontrol; ikon+teks selain warna | P1 | Accessibility | E2E pengukuran + manual | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-049 | B4A-UX-04 | Provider belum hydrate, save kosong/invalid/unavailable | Render setiap state | Loading tanpa kilasan score/completed; pesan dan tindakan sesuai penyebab | P1 | UI/UX | E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-050 | B4A-UX-04 | WebGL diblokir; reduced motion aktif | Masuk Reflection dan Completed, tinjau bukti | Materi/jawaban/ringkasan berfungsi tanpa canvas/animasi wajib | P1 | UI/UX | E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-051 | B4A-UX-03 | Pembaca layar target telah dipilih | Baca fieldset, feedback, progress, dialog | Nama/peran/keadaan terbaca; feedback diumumkan satu kali; catat temuan aktual | P1 | Accessibility | Manual; alat/versi wajib dicatat | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-052 | B4A-SEC-01, B4A-PRG-02 | Flags lengkap tetapi Explore/Assembly/observasi kurang | Buka URL baru dan dispatch transisi ilegal | Tidak ada result/completion; mutasi ditolak tanpa menambah bukti | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-053 | B4A-SEC-02 | Storage dan DOM dapat diinspeksi | Periksa schema/network/label ID asing | Tidak ada PII siswa/backend/telemetri baru; ID asing tidak masuk HTML | P1 | Security | Review + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-054 | B4A-SEC-03 | Dua tab baru; save tab lain berubah | Kirim storage event/tulis dari tab lain | Tab lama memblok mutasi dan meminta reload; tidak merge diam-diam; race residual didokumentasikan | P1 | Security/progress | E2E + review | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-055 | B4A-SEC-03, B4A-PRG-03 | Build lama menulis legacy setelah V4 aktif | Muat ulang V4 | V4 tidak mengimpor ulang legacy; tampilkan warning saat event terdeteksi; tidak menjanjikan sinkronisasi old build | P1 | Compatibility | E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-056 | B4A-SEC-02, B4A-PRG-06 | Payload melebihi usulan 64 KiB | Baca tanpa render string sebagai HTML | Status invalid/oversize; raw tidak ditimpa otomatis; tanpa log payload sensitif | P1 | Security | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-057 | B4A-QA-01 | Implementasi B4B/C kandidat tersedia dan source dibekukan | Jalankan 128 inventory asli + tes baru dengan konfigurasi terdokumentasi | Semua assertion lama dipertahankan, 0 FAIL/0 SKIP/0 retry runner; failure history disimpan | P0 | Regression | Otomatis: Vitest/Playwright | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-058 | B4A-QA-01 | Candidate fitur tersedia | Jalankan Explore/Assembly/Experiment I2 termasuk fallback/storage/lifecycle | Gerbang dan bukti 7/5/3/4 tetap, tidak auto-run saat menu/reload | P0 | Regression | Otomatis: unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-059 | B4A-QA-02 | Laporan B4A dan matriks tersedia | Audit setiap klaim PASS dan semua status kasus rencana | 128/114 hanya baseline historis; semua kasus di matriks NOT RUN | P0 | Document audit | Otomatis + review | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-060 | B4A-TCH-01, B4A-TCH-02 | Form review kosong tersedia | Cocokkan setiap soal/opsi/kunci/feedback dengan kontrak | Seluruh materi baru draft; kolom nama/tanggal/keputusan kosong sampai review nyata | P0 | Content validation | Manual guru + pemeriksaan dokumen | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-061 | B4A-TCH-03 | Pemetaan enam tujuan tersedia | Tinjau cakupan empat soal dan efek feedback | OBJ5/6 belum diukur formal; skor praktik bukan pre/post-test atau bukti efektivitas/SINTA | P0 | Instructional review | Manual guru/peneliti | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-062 | B4A-PRG-06 | V4 supported but repair diperlukan; raw salinan tersedia | Buka, batal repair, lalu setujui repair terpisah | Sebelum setuju raw tidak berubah; setelah setuju hanya candidate tervalidasi ditulis | P1 | Progress | E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-063 | B4A-PRG-04 | Dialog reset terbuka | Batal/Escape tanpa konfirmasi | Tidak ada bukti/save/result terhapus; fokus kembali | P0 | Progress | E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-064 | B4A-REF-03, B4A-CMP-01 | Empat jawaban checked; final submit sudah terjadi | Klik ganda/replay event submit attempt yang sama | Satu result; attemptNumber tidak bertambah tanpa retry eksplisit | P0 | Functional | Unit + E2E | NOT IMPLEMENTED | **NOT RUN** |
| TC-B4A-065 | B4A-ASM-02, B4A-TCH-03 | Result skor nol atau penuh | Periksa teks status dan ringkasan | Selesai latihan berbeda dari penguasaan; tanpa label lulus akademik atau semua tujuan dikuasai | P1 | Content/UI | E2E + guru | NOT IMPLEMENTED | **NOT RUN** |

## Strategi pelaksanaan setelah implementasi disetujui

1. Unit domain: ID/opsi/revisi, state transition, derived score, normalisasi, legacy, invalidasi/reset. Kasus tabel memakai fixture tepat; jangan menggandakan tes yang sekadar meniru implementation tanpa risiko nyata.
2. E2E terfokus: rute baru, Check/Next/Back/submit/retry, reload/menu/storage, guard dan penyelesaian0/4 maupun4/4. Observasi/prasyarat fixture terfokus dibedakan dari satu perjalanan penuh tanpa seed.
3. UI/a11y: delapan viewport, keyboard/sentuh, fokus, kontras/overflow dan feedback, reduced motion/tanpa WebGL. Pembaca layar/perangkat fisik melalui review manual nyata.
4. Candidate final membekukan source/config/build dan mempertahankan128 inventaris awal, termasuk seluruh assertion1.0; tambahkan tes baru terpisah tanpa skip/retry runner. Ikuti16 batch bila masih sesuai; simpan failure/attempt history dan semua hasil mentah.
5. Jalankan typecheck/lint/unit/production build/audit produksi pada candidate fitur; B.4A tidak mengklaim menjalankan ulang gate tersebut. Hash baseline/links/JSON/traceability adalah pemeriksaan dokumentasi saat ini, bukan validasi fiturV4.
