# REVO-009B.4A — SPECIFICATION

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Tujuan, scope dan bukti awal

Kontrak ini menyiapkan Reflection, assessment formatif dan hasil level 2.0. Tidak ada halaman/rute/skema baru yang dipasang pada B.4A. Branch awal main, HEAD b73bb09ce85735275d24bd1b50ed3f3d8ab596d7; Next 16.4.6. Hasil audit SEBELUM B.4A: 128 browser PASS/0 FAIL/0 SKIP/0 retry, 114 unit PASS, typecheck/lint/build PASS, audit produksi 0. Ini baseline historis, bukan pengujian baru dokumen ini. [Bukti audit](REVO-REGRESSION-TEST-REPORT.md).

Snapshot awal B.4A mencakup 1163 file non-ignored. Perubahan next-env.d.ts ke .next/dev/types sudah ada saat mulai, tidak dibuat atau dikembalikan oleh B.4A. Patch/snapshot/checkpoint/handoff berada di outputs/revo-009b4a-2026-11-30, di luar repository. Tidak mengulang recovery atau menerapkan overlay.

## Referensi dan perbedaan dokumen lama

Baca [README](../README.md), [status](REVO-PROJECT-STATUS.md), [recovery](REVO-009B1-RECOVERY-REPORT.md), [rencana](REVO-NEXT-DEVELOPMENT-PLAN.md), [QA19](REVO-009B1-QA19-fixes.md), [roadmap 009A](REVO-009A.md), [Assembly](REVO-009B2.md), [Experiment](REVO-009B3.md), [panduan](REVO-LAB.md), [design system](REVO-DESIGN-SYSTEM.md) dan [HUD010D](REVO-010D.md). Instruksi AGENTS dan panduan use-client Next terpasang dibaca. Penomoran B0–B6 pada 009A adalah backlog lama; nama task B.4A pengguna adalah rujukan task kini, bukan klaim semua backlog selesai.

009B2 menyebut Experiment belum tersedia: itu snapshot lama, dikoreksi oleh kode/B3. 010D mengatakan Level Completed kedua era tersedia: pernyataan tersebut tidak cocok dengan routes.ts, ElectricHud, union ElectricStage dan tidak adanya halaman hasil 2.0 saat audit. Industri 1.0 memiliki RevoLevelCompleted; Industri 2.0 belum. Dokumen lama dipertahankan sebagai sejarah, tidak digunakan untuk mengarang fitur.

## Sumber teknis yang diperiksa (B4A-ANA-01)

| ID sumber | File nyata | Simbol yang ditinjau |
| --- | --- | --- |
| S01 | [src/lib/revo/industry-2/content.ts](../src/lib/revo/industry-2/content.ts) | export const PARTS — baris 1 |
| S02 | [src/lib/revo/industry-2/assembly.ts](../src/lib/revo/industry-2/assembly.ts) | export const CONNECTIONS — baris 3 |
| S03 | [src/lib/revo/industry-2/assembly.ts](../src/lib/revo/industry-2/assembly.ts) | export const CONCEPTS — baris 41 |
| S04 | [src/lib/revo/industry-2/experiment.ts](../src/lib/revo/industry-2/experiment.ts) | export const ELECTRIC_SCENARIOS — baris 32 |
| S05 | [src/lib/revo/industry-2/experiment.ts](../src/lib/revo/industry-2/experiment.ts) | export function evaluateElectricRun — baris 19 |
| S06 | [src/lib/revo/industry-2/progress.ts](../src/lib/revo/industry-2/progress.ts) | export const ELECTRIC_PROGRESS_VERSION — baris 6 |
| S07 | [src/lib/revo/industry-2/progress.ts](../src/lib/revo/industry-2/progress.ts) | function snapshot( — baris 34 |
| S08 | [src/lib/revo/industry-2/progress.ts](../src/lib/revo/industry-2/progress.ts) | export function normalizeElectricProgress — baris 99 |
| S09 | [src/components/revo/industry-2/ElectricProgressProvider.tsx](../src/components/revo/industry-2/ElectricProgressProvider.tsx) | export function ElectricProgressProvider — baris 8 |
| S10 | [src/components/revo/QuizPanel.tsx](../src/components/revo/QuizPanel.tsx) | export function QuizPanel — baris 15 |
| S11 | [src/components/revo/RevoLab.tsx](../src/components/revo/RevoLab.tsx) | const levelComplete = — baris 76 |
| S12 | [src/components/revo/RevoLevelCompleted.tsx](../src/components/revo/RevoLevelCompleted.tsx) | export default function RevoLevelCompleted — baris 30 |
| S13 | [src/lib/revo/progress.ts](../src/lib/revo/progress.ts) | export const REVO_PROGRESS_VERSION — baris 6 |
| S14 | [src/lib/revo/routes.ts](../src/lib/revo/routes.ts) | export const REVO_ROUTES — baris 4 |
| S15 | [src/components/revo/RevoMainMenu.tsx](../src/components/revo/RevoMainMenu.tsx) | export default function RevoMainMenu — baris 33 |
| S16 | [src/components/revo/industry-2/ElectricHud.tsx](../src/components/revo/industry-2/ElectricHud.tsx) | const unavailable = — baris 39 |
| S17 | [src/components/revo/RevoAnswerFace.tsx](../src/components/revo/RevoAnswerFace.tsx) | export default function RevoAnswerFace — baris 5 |
| S18 | [src/components/revo/RevoDialog.tsx](../src/components/revo/RevoDialog.tsx) | export default function — baris 5 |
| S19 | [src/components/revo/industry-2/ElectricExperiment.tsx](../src/components/revo/industry-2/ElectricExperiment.tsx) | function record() — baris 86 |
| S20 | [src/components/revo/industry-2/ElectricAssembly.tsx](../src/components/revo/industry-2/ElectricAssembly.tsx) | const ready = — baris 25 |
| S21 | [src/components/revo/industry-2/ElectricExplore.tsx](../src/components/revo/industry-2/ElectricExplore.tsx) | const inspect = — baris 50 |

SHA256 setiap sumber disimpan pada source-audit.json di output B.4A. Contoh V3 didapat dari fungsi TypeScript aktual yang ditranspilasi di memori tanpa menulis source; validasi contoh ini adalah pemeriksaan dokumentasi, bukan implementasi validator V4.

## Perbandingan alur aktual

| Aspek | Industri 1.0 sekarang | Industri 2.0 sekarang | Usulan2.0 |
| --- | --- | --- | --- |
| Explore |5 komponen |7 komponen S01 |Tetap 7 |
| Assembly |5 bagian+3 cek |E1, E2, M1, M2, M3 dan C1=rotate, C2=no-drive, C3=chain |Tetap5+3 |
| Experiment |Bukti operasi/gerak/produksi/transmisi/keselamatan |4 catatan input/outcome eksplisit, S04/S05/S19 |Tetap4; syarat Reflection |
| Reflection |QuizPanel modal;3 soal sejarah, selected→checked→advance→result; retake mempertahankan hasil lama |Tidak tersedia; HUD disabled |Layar baru, bank 2.0 sendiri (D01, D05) |
| Assessment |scoreReflection menghitung jawaban indeks; nilai tidak sempurna boleh selesai |Cek konsep Assembly hanya jawaban benar disimpan; bukan skor Reflection |ID opsi stabil dan skor formatif terpisah |
| Hasil level |stage4 pada RevoLab;ringkasan evidence nyata |Tidak tersedia |Rute usulan, guard hasil tervalidasi |
| Storage |V2, revo:industry-1:progress |V3, revo:industry-2:progress;V1/V2 dimigrasi |D04, V4 key baru;I1 tetap terpisah |
| Menu |checkpoint dan hasil tersimpan |resume sampai Experiment |Retry aktif→Reflection;hasil sah→Completed;lainnya checkpoint sah |

RevoScreenHeader, RevoStageBadge, RevoDialog, RevoLearningObjectives, RevoAnswerFace dan token CSS dapat digunakan kembali. QuizPanel mengimpor materi/progress I1 secara langsung, sehingga jangan menggunakannya mentah untuk 2.0 atau menggabungkan state. RevoAnswerFace saat state=correct menampilkan “Jawabanmu · benar”; untuk opsi benar yang TIDAK dipilih harus diberi label “Jawaban benar” lewat host/presentasi yang tepat, jangan mengklaim pengguna memilihnya. Tidak perlu refactor massal I1.

## Empat observasi aktual

Semua baris memerlukan running=true ketika Catat observasi ditekan; belum menjalankan mesin atau kombinasi gangguan lain tidak menjadi catatan. Saat reload, record inputs.running=true adalah bukti LAMPAU; mesin live tetap running=false.

| Kondisi | power / transmission / obstruction | motor | driveMoving | conveyor | production |
| --- | --- | --- | --- | --- | --- | --- |
| A / normal | true / true / false | turning | true | moving | flowing |
| B / no-power | false / true / false | off | false | stopped | interrupted |
| C / no-drive | true / false / false | turning | false | stopped | interrupted |
| D / blocked | true / true / true | stalled | false | blocked | interrupted |

Model kualitatif tidak mengukur throughput, panas, inersia, proteksi motor atau efek sosial nyata. blocked mengasumsikan sambungan tanpa selip. Siswa tidak diminta meniru perubahan transmisi pada mesin nyata.

## Diagram alur dan dependensi

```mermaid
flowchart LR
  M[Menu] --> B[Briefing]
  B --> E[Explore:7 ID sah]
  E --> A[Assembly:5 link dan3 konsep]
  A --> X[Experiment:4 observasi sah]
  X --> R[USULAN Reflection]
  R --> S[USULAN Submit lengkap]
  S --> C[USULAN Completed]
  R --> M
  C --> M
  C --> R
```

```mermaid
flowchart TD
  V[Normalisasi data2.0] --> EX[ExploreComplete]
  EX --> AS[AssemblyComplete]
  AS --> OB[Observasi valid]
  OB --> RF[Reflection eligible]
  RF --> Q[Jawaban dan revisi valid]
  Q --> RES[Result dihitung ulang]
  RES --> LC[LevelComplete]
  LC --> MENU[Proyeksi menu dan hasil]
  UI[Komponen UI bersama] --> MENU
  I1[Provider/key/progress1.0] -. tetap terpisah .-> UI
```

Urutan dependensi selalu diterapkan pada reducer, normalizer, route gate dan menu. Rendering/canvas/timer/kunjungan halaman bukan bukti completion. Membaca ulang tahap lama tidak menghapus bukti; reset hulu mencabut turunannya.

## Register keputusan (semuanya belum disetujui)

| ID | Usulan | Alasan/batasan | Status |
| --- | --- | --- | --- |
| D01 | Empat soal pilihan tunggal, tiga opsi per soal, urutan tetap; electric-reflection-draft-1. | Jumlah soal dan bank final memerlukan tinjauan guru/pengguna. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D02 | Bobot sama 1 poin, skor 0–4, persen satu desimal; completion tanpa ambang nilai. | Tidak ada label lulus akademik; perubahan ambang memerlukan keputusan eksplisit. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D03 | Retry seluruh empat soal tanpa penalti/batas; hasil terbaru, bukan nilai terbaik; hasil lama ditahan selama retry. | Tidak menyimpan seluruh riwayat percobaan atau analytics siswa. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D04 | V4 memakai kunci baru revo:industry-2:progress:v4; V3 lama menjadi sumber migrasi sekali dan fallback hanya bila V4 benar-benar tidak ada. | Tombstone/reset, repair dan rollback harus diuji sebelum produksi; bukan perubahan skema sekarang. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D05 | Rute usulan /revo-lab/industry-2/reflection dan /revo-lab/industry-2/completed; Reflection berupa layar sendiri, bukan menyalin modal steam. | Menu mengutamakan draft retry aktif; tautan hasil lama tetap tersedia dengan label yang jelas. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D06 | Empat soal menilai konsep model; tujuan produksi massal dan dampak sosial dilengkapi diskusi guru tanpa skor/simpanan pada prototipe ini. | Keputusan cakupan akhir dibutuhkan; tidak menyatakan enam tujuan semuanya sudah diukur. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |
| D07 | Batas payload usulan 64 KiB; satu tab aktif, konflik minta reload; repair V4 disimpan setelah konfirmasi eksplisit. | Batas ini usulan teknis; tidak menjanjikan pencegahan race atau manipulasi localStorage. | USULAN — MENUNGGU PERSETUJUAN; persetujuan: — |

Status SPECIFICATION READY WITH LIMITATIONS berarti dokumen dapat ditinjau, bukan seluruh D01–D07 sudah disetujui, materi sah atau implementasi selesai.

## Requirement dan acceptance criteria

Kriteria berikut adalah target kontrak usulan bagi implementasi setelah persetujuan. Requirement tidak mengubah produksi saat ini. Pemetaan ke kasus penerimaan ada pada [matriks](REVO-009B4A-TEST-MATRIX.md).

| Requirement ID | Kebutuhan | Acceptance criterion terukur |
| --- | --- | --- |
| B4A-SCP-01 | Batas scope | Hanya delapan dokumen dan artefak dokumentasi ditambahkan; semua file awal identik, HEAD/index tetap. |
| B4A-ANA-01 | Analisis aktual | Tujuh komponen, lima sambungan, tiga konsep, empat observasi dan perbedaan kedua era merujuk file/simbol nyata. |
| B4A-REF-01 | Gerbang Reflection | Hanya empat observasi sah beserta prasyarat Explore/Assembly membuka Reflection; kunjungan tidak menyelesaikan tahap. |
| B4A-REF-02 | Bank pertanyaan | Setiap soal mempunyai ID/opsi stabil, bukti observasi, tujuan, kunci, alasan dan status draf; usulan empat soal menunggu persetujuan. |
| B4A-REF-03 | Transisi jawaban | Pilihan belum diperiksa; Check mengunci jawaban; Next hanya setelah Check; submit hanya setelah semua soal diperiksa; aksi ganda idempoten. |
| B4A-REF-04 | Feedback | Benar/salah memakai teks, penjelasan spesifik opsi dan rujukan observasi; warna tidak menjadi satu-satunya penanda. |
| B4A-REF-05 | Percobaan ulang | Usulan retry penuh tanpa penalti; hasil terakhir tetap tersedia selama draft ulang, lalu diganti hasil terbaru setelah submit sah. |
| B4A-REF-06 | Navigasi dan pemulihan | Back meninjau jawaban checked secara read-only; reload/menu memulihkan cursor dan draft; keluar tidak menyubmit otomatis. |
| B4A-ASM-01 | Rumus skor | Usulan satu poin per jawaban benar; skor/total/persen dihitung ulang dari ID opsi dan revisi konten kanonis. |
| B4A-ASM-02 | Completion dan pemahaman | Completion bergantung bukti dan submit lengkap, terpisah dari skor; usulan tanpa ambang lulus, termasuk skor 0/4. |
| B4A-ASM-03 | Input assessment invalid | Jawaban kosong, ID asing, duplikat, bentuk salah atau revisi berbeda tidak menghasilkan hasil sah; skor tersimpan tidak dipercaya. |
| B4A-PRG-01 | Isolasi era | Semua mutasi/reset/migrasi 2.0 tidak mengubah satu byte nilai kunci progres 1.0. |
| B4A-PRG-02 | Normalisasi | Flag selesai diturunkan dari bukti dan tahap sah; validasi skenario menghitung ulang outcome, tanpa mempercayai boolean completion. |
| B4A-PRG-03 | Migrasi | Usulan V4 terpisah memulihkan hanya bukti V1/V2/V3 yang sah, tanpa menambah observasi atau hasil refleksi; legacy dipertahankan. |
| B4A-PRG-04 | Reset | Matriks reset mencabut seluruh bukti turunan; reset penuh memakai tombstone agar fallback legacy tidak menghidupkan progres lama. |
| B4A-PRG-05 | Revisi bukti/konten | Result/draft yang terikat evidenceRevision atau contentRevision berbeda dicabut; data hulu valid tetap ada. |
| B4A-PRG-06 | Kegagalan storage | Read/write/remove/readback gagal mempunyai status jelas; sesi boleh berlanjut tanpa mengklaim persistensi; raw invalid/versi depan tidak ditimpa otomatis. |
| B4A-PRG-07 | Resume dan checkpoint | Review tahap sebelumnya tidak menurunkan checkpoint; menu mengutamakan retry aktif, lalu hasil sah, lalu tahap yang dapat dicapai. |
| B4A-CMP-01 | Gerbang hasil | Completed hanya merender hasil dari submit lengkap tervalidasi dan seluruh prasyarat; direct URL/reload tidak membuat hasil. |
| B4A-CMP-02 | Ringkasan jujur | Tampilkan 7/7, 5/5, 3/3, 4/4 dan skor aktual, revisi serta status simpan; tanpa angka produksi atau klaim penguasaan yang tidak diukur. |
| B4A-CMP-03 | Aksi setelah selesai | Menu, tinjau refleksi dan retry/reset terpisah; reset merinci konsekuensi dan konfirmasi; Industri 3.0 tidak dibuka. |
| B4A-UX-01 | Responsif | Pada viewport sasaran termasuk 320×568 dan landscape pendek: tidak ada overflow horizontal/gulir dokumen, panel internal dapat mencapai semua tombol. |
| B4A-UX-02 | Keyboard/fokus | Radio native, Tab/Shift+Tab/panah/Space/Enter, judul halaman/pertanyaan terfokus, dialog Escape dan pemulihan fokus berfungsi. |
| B4A-UX-03 | Label dan keterbacaan | Materi minimal 15 px compact, target aksi 44×44 px, kontras target 4,5:1 teks biasa dan 3:1 teks besar/kontrol, label keadaan tekstual. |
| B4A-UX-04 | Keadaan UI | Loading tanpa flash skor, empty/locked, unsupported, storage unavailable dan konflik dibedakan; reduced motion dan tanpa WebGL tidak menghilangkan materi. |
| B4A-SEC-01 | Batas kepercayaan | Normalisasi menolak state tidak konsisten; dokumen mengakui bahwa pemalsuan lokal yang sepenuhnya konsisten tetap dapat lolos dan bukan penilaian resmi. |
| B4A-SEC-02 | Minimisasi data | Tidak menambah akun/backend/identitas siswa/telemetri/free text/timestamp wajib; label ID asing tidak dirender sebagai HTML. |
| B4A-SEC-03 | Konflik tab/versi | Usulan perubahan storage dari tab lain membekukan mutasi dan meminta reload; tanpa merge otomatis atau janji transaksi/CAS lintas tab. |
| B4A-QA-01 | Regresi | Pada implementasi berikutnya seluruh assertion/cakupan 1.0 dan Explore/Assembly/Experiment 2.0 dipertahankan; hasil baru dan historis dipisah. |
| B4A-QA-02 | Kejujuran hasil | Seluruh kasus rencana diberi NOT RUN; hanya pemeriksaan dokumentasi aktual boleh dilaporkan lulus pada B.4A. |
| B4A-TCH-01 | Status materi | Semua soal/materi baru ditandai DRAFT — PENDING TEACHER VALIDATION, termasuk kunci dan feedback. |
| B4A-TCH-02 | Form review | Guru mendapat materi, opsi, kunci, alasan, batas model dan kolom persetujuan/catatan kosong; tidak ada persetujuan buatan. |
| B4A-TCH-03 | Cakupan dan publikasi | Pemetaan tujuan menunjukkan celah tujuan produksi massal/dampak sosial; skor formatif dengan feedback bukan pre/post-test tervalidasi atau bukti efektivitas. |

## Definition of Done B.4A

Delapan dokumen konsisten; empat observasi dapat ditelusuri; kontrak/migrasi/reset/state/wireframe tersedia; setiap requirement mempunyai AC dan test ID; semua tes fitur baru NOT RUN; contoh data ditandai aktual atau usulan; kolom persetujuan guru kosong; baseline tidak berubah; prompt serah terima tersedia. Persetujuan materi/keputusan dan implementasi adalah tahap terpisah.
