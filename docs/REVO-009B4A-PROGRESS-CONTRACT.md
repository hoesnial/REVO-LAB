# REVO-009B.4A — PROGRESS-CONTRACT

Tanggal: **30 November 2026, Asia/Jakarta**. Status: **SPESIFIKASI; BELUM DIIMPLEMENTASIKAN**. Materi/pertanyaan baru: **DRAFT — PENDING TEACHER VALIDATION**. Semua perilaku/skema/rute baru dalam kontrak ini merupakan usulan D01–D07 yang menunggu persetujuan; spesifikasi bukan persetujuan implementasi.

[SPECIFICATION](REVO-009B4A-SPECIFICATION.md) · [REFLECTION-CONTRACT](REVO-009B4A-REFLECTION-CONTRACT.md) · [ASSESSMENT-CONTRACT](REVO-009B4A-ASSESSMENT-CONTRACT.md) · [PROGRESS-CONTRACT](REVO-009B4A-PROGRESS-CONTRACT.md) · [LEVEL-COMPLETED-CONTRACT](REVO-009B4A-LEVEL-COMPLETED-CONTRACT.md) · [TEST-MATRIX](REVO-009B4A-TEST-MATRIX.md) · [IMPLEMENTATION-PLAN](REVO-009B4A-IMPLEMENTATION-PLAN.md) · [TEACHER-VALIDATION](REVO-009B4A-TEACHER-VALIDATION.md)

## Kontrak aktual V3 dan alasan proposal V4

Sumber: [progress2.0](../src/lib/revo/industry-2/progress.ts), [provider](../src/components/revo/industry-2/ElectricProgressProvider.tsx), [model observasi](../src/lib/revo/industry-2/experiment.ts). Sekarang version=3, key=revo:industry-2:progress, stage hanya briefing/explore/assembly/experiment. snapshot menghitung Explore/Assembly/Experiment; normalizer membuang field tambahan. Menaruh Reflection diam-diam di V3 akan berisiko hilang pada normalisasi/repair aplikasi lama. Data 1.0 tetap V2 pada revo:industry-1:progress.

**Usulan D04, belum diimplementasikan:** V4 dengan key baru revo:industry-2:progress:v4. V3 tetap sumber bootstrap/rollback yang tidak ditulis selama operasi V4. Skema, key, tipe stage, route gate dan menu harus berubah dalam satu candidate implementasi yang diuji; tidak sekadar mengganti angka versi. Reflection dan hasil tidak disimpan pada key 1.0, tidak mengambil pertanyaan/scoreReflection 1.0.

## Bentuk TypeScript usulan (B4A-PRG-01–07)

Ini contoh DRAFT untuk dokumentasi, bukan source yang terpasang. ElectricPartId, ConnectionId, ConceptAnswers dan ElectricObservations adalah tipe aktual dari modul 2.0. ChoiceId divalidasi terhadap opsi milik QuestionId terkait saat runtime.

```typescript
type QuestionId = 'R2-Q01' | 'R2-Q02' | 'R2-Q03' | 'R2-Q04';
type ChoiceId = string; // harus ada di bank untuk QuestionId terkait
type ElectricStageV4Proposal =
  'briefing' | 'explore' | 'assembly' | 'experiment' | 'reflection' | 'completed';
type ResponseProposal = { selectedOptionId: ChoiceId | null; checked: boolean };
type ActiveAttemptProposal = {
  attemptNumber: number; // safe integer >=1
  cursor: QuestionId;
  responses: Partial<Record<QuestionId, ResponseProposal>>;
};
type ResultProposal = {
  attemptNumber: number;
  contentRevision: string;
  evidenceRevision: number;
  answers: Record<QuestionId, ChoiceId>;
};
type ElectricProgressV4Proposal = {
  version: 4;
  stage: ElectricStageV4Proposal; // checkpoint tertinggi sah, bukan URL saat ini
  explored: ElectricPartId[];
  selected: ElectricPartId | null;
  connections: ConnectionId[];
  conceptAnswers: ConceptAnswers;
  observations: ElectricObservations;
  evidenceRevision: number; // safe integer >=0; naik saat reset hulu
  reflection: {
    contentRevision: string; // revisi berlaku bagi active attempt
    active: ActiveAttemptProposal | null;
    result: ResultProposal | null; // latest submitted, bukan best score
  };
};
```

Derived selector menghitung exploreComplete, assemblyComplete, experimentComplete, reflectionComplete, levelComplete, rawScore/total/percent dan resumeRoute; boolean/score ini tidak menjadi sumber kebenaran tersimpan. result.evidenceRevision harus sama dengan evidenceRevision saat ini, dan seluruh contentRevision harus cocok bank kanonis yang sedang dipakai. Tidak menyimpan live running, animasi, kamera, angka produksi buatan atau identitas siswa.

active memakai revisi pada reflection.contentRevision dan bukti pada evidenceRevision container. Hasil lama mempunyai revisi sendiri; invalidasi hulu/revisi wajib membersihkan active dan result sekaligus. Nomor attempt dan evidenceRevision membantu konsistensi, tidak membuktikan keaslian data lokal.

## Algoritme validasi usulan

1. Batasi ukuran raw sebelum parse sesuai D07 (usulan 64 KiB serialisasi UTF-8, bukan jaminan kuota storage browser). Terima object non-array dengan own fields yang di-whitelist; hindari menyalin arbitrary keys/prototype. Tidak merender raw/ID asing sebagai HTML.
2. Periksa version dan bentuk dasar. Versi tidak didukung/JSON tidak dapat dipulihkan: raw tetap, state sesi aman dan gate invalid/unsupported. Jangan fallback legacy ketika key V4 ADA tetapi rusak/tidak didukung.
3. Validasi ID komponen, selected yang pernah diinspeksi, sambungan dan jawaban konsep menggunakan aturan domain aktual. Hilangnya prasyarat Explore mencabut Assembly dan seluruh turunannya. Hilangnya Assembly mencabut observasi/refleksi/hasil. Stage V4 yang lebih tinggi tetap dapat meninjau rute lama; jangan memakai kondisi stage==='experiment' yang menolak semua tahap baru.
4. Rehitung setiap outcome observasi lewat normalizeElectricObservations/evaluateElectricRun. Semua empat ID wajib sah sebelum Reflection. input.running=true adalah bukti pencatatan lampau; runtime selalu mulai berhenti.
5. Periksa safe integer, ID cursor/opsi, urutan respons checked sebagai prefix kanonis dan revisi. checked tanpa selected sah menjadi unchecked; jangan mengisi jawaban default. Result harus tepat semua questionId/opsi sah untuk revisi saat ini; field score/passed/complete asing tidak dipercaya.
6. Untuk result yang rusak: cabut result/completion, pertahankan active yang masih valid pada revisi/bukti yang sama. Untuk perubahan prasyarat/evidenceRevision/contentRevision: cabut keduanya, pertahankan hulu yang sah. Beri alasan terlihat; jangan diam-diam mengubah jawaban atau memetakan indeks lintas revisi.
7. Turunkan checkpoint yang tidak punya prasyarat ke tahap tertinggi yang masih sah. Reflection perlu 4 observasi; Completed perlu result lengkap sah. Tinjau rute lama tidak menurunkan checkpoint. Retry aktif diprioritaskan pada menu walau checkpoint/result lama masih completed.
8. Repair V4 yang supported berlaku dahulu di memori; tampilkan ringkasan perubahan. Sesuai usulan D07, persist hanya setelah pengguna mengonfirmasi “Gunakan progres yang dipulihkan”; batal mempertahankan raw. Versi depan tidak ditulis ulang kecuali reset eksplisit yang dikonfirmasi.

Aturan checkpoint konservatif: stage briefing mengosongkan semua bukti; stage explore tidak menerima bukti Assembly atau sesudahnya; stage assembly tidak menerima observasi/refleksi. Stage experiment tidak menerima result/draft refleksi prematur. Hanya stage reflection/completed yang dapat membawa state refleksi, dan seluruh prasyaratnya harus sah. Stage completed tanpa result sah diturunkan ke reflection bila eligible. Stage yang tidak dikenal ditolak, bukan dipromosikan. Gate tahap lama wajib menerima checkpoint lebih tinggi yang tervalidasi agar review tidak terkunci. Converter legacy V1/V2/V3 harus tetap eksplisit; jangan mengganti konstanta versi lalu tanpa sengaja berhenti menerima V3.

Selama repair menunggu persetujuan, tidak ada auto-save atau mutasi persisten. Batal kembali ke menu/read-only dengan raw tetap; konfirmasi repair baru membuka mutasi atas candidate tervalidasi. Setelah konflik/readback berbeda, bekukan mutasi sampai pengguna reload; jangan memaksa overwrite tab lain.

Validasi result berbasis struktur tidak bisa membuktikan bahwa pengguna benar-benar menekan Check/Submit. Penyerang dapat menyusun seluruh record lokal yang konsisten; batas ini harus jelas pada UI/dokumen, bukan dijanjikan sebagai anti-kecurangan.

## Matriks migrasi dan kompatibilitas

| Sumber | Tindakan usulan | Bukti yang dipertahankan | Bukti yang tidak dibuat |
| --- | --- | --- | --- |
|Key V4 ada, valid |Pakai V4; legacy diabaikan |Semua yang lolos normalisasi |Tidak impor ulang legacy |
|Key V4 ada, invalid/future |Gate pemulihan, raw tetap; tanpa fallback V3 |Sesi aman atau bukti supported yang dapat dipulihkan |Tidak resurrect save lama |
|Key V4 tidak ada, legacy V1 sah |Panggil normalizer V3 aktual, bungkus V4 |Explore yang sah; tidak mempromosikan stage palsu |Tidak membuat sambungan/konsep/observasi/refleksi |
|Key V4 tidak ada, legacy V2 sah |Normalisasi yang sama lalu candidate V4 |Explore/Assembly sah; stage sampai assembly |Tidak membuat observasi/result |
|Key V4 tidak ada, legacy V3 parsial |Normalisasi aktual lalu candidate V4 |Bukti Explore/Assembly/observasi yang sah |Tidak melengkapi catatan hilang |
|Key V4 tidak ada, legacy V3 empat observasi sah |Candidate V4 stage experiment, active/result null |Empat observasi dan hulu |Tidak otomatis memulai/menyelesaikan Reflection |
|Legacy JSON/version/stage invalid |Status invalid; raw tetap |Hanya bila normalizer aktual mengembalikan data yang dapat dipulihkan |Tidak menebak struktur |
|Tidak ada kedua key |V4 sesi awal saat mulai |Tidak ada |Tidak menandai tahap selesai |
|Read gagal |Unavailable; jangan menganggap key tidak ada lalu fallback |Sesi aman; I1 independen |Tidak mengklaim migrasi/load berhasil |

Bootstrap menulis candidate V4 tervalidasi ke key baru, lalu membaca kembali untuk memastikan byte/record sama. Legacy tidak dihapus/ditimpa. Write gagal → candidate sesi dan warning, belum migrasi persisten. Readback berbeda → konflik, hentikan mutasi; jangan overwrite ulang untuk memaksa menang. localStorage satu setItem bukan transaksi antar-key atau CAS.

Rollback build lama tidak dapat membaca hasil V4; legacy sengaja tetap sebagai snapshot lama sampai reset penuh dikonfirmasi. Rollback boleh membuka V3 lama secara sadar, tidak mengklaim sinkron dengan V4. Jangan melakukan dual-write karena dua format dapat menyimpang. Build lama tidak dijamin mengetahui tombstone/key V4; penggunaan serentak build lama/baru adalah batas kompatibilitas yang harus diberi warning saat terdeteksi.

## Matriks reset dan invalidasi (B4A-PRG-04)

| Aksi eksplisit | Explore | Sambungan/konsep | Observasi | Active/result Reflection | evidenceRevision/checkpoint |
| --- | --- | --- | --- | --- | --- |
|Tinjau tahap sebelumnya |Tetap |Tetap |Tetap |Tetap |Tidak berubah |
|Mulai retry refleksi |Tetap |Tetap |Tetap |Active baru; result lama tetap |Revision sama; menu pilih active |
|Batalkan retry |Tetap |Tetap |Tetap |Active dihapus setelah konfirmasi; result tetap |Kembali hasil lama |
|Hapus/reset refleksi |Tetap |Tetap |Tetap |Keduanya kosong setelah konfirmasi |Revision sama; eligible Reflection, belum complete |
|Reset Eksperimen |Tetap |Tetap |Kosong |Keduanya kosong |Revision+1; checkpoint experiment; mesin berhenti |
|Ulangi Perakitan |Tetap |Kosong |Kosong |Keduanya kosong |Revision+1; checkpoint assembly |
|Reset seluruh 2.0 |Kosong |Kosong |Kosong |Kosong |Revision baru aman; tombstone briefing |
|Prasyarat tidak sah pada restore |Bukti sah yang tersisa |Cabut bila Explore kurang |Cabut bila Assembly kurang |Cabut jika hulu/revisi tidak sah |Downgrade aman |
|Bank soal berganti revisi |Tetap |Tetap |Tetap |Keduanya dicabut; alasan tampil |Turun ke reflection bila eligible; tidak ada skor hasil lama untuk bank baru |
|Reset 1.0 |Tidak berubah |Tidak berubah |Tidak berubah |Tidak berubah |Key 2.0 identik |

Reset penuh 2.0: pertama simpan V4 tombstone valid dengan stage=briefing dan seluruh bukti kosong; jangan menghapus key V4 itu sehingga fallback tidak menyalakan legacy. Setelah write/readback tombstone berhasil, removeItem key legacy 2.0. Tombstone gagal disimpan → jangan hapus legacy, nyatakan reset hanya sesi dan reload bisa memulihkan save lama. Legacy gagal dihapus setelah tombstone sukses → V4 tetap briefing pada reload, tetapi peringatkan penghapusan sebagian belum berhasil; jangan mengklaim seluruh data lama telah terhapus. Key 1.0 tidak disentuh. Batal/Escape pada semua dialog tidak melakukan reset.

## Contoh aktual V3 lengkap

Fixture berikut dibuat dari normalizer/model source saat B.4A; ini fixture QA, bukan data siswa.

```json
{
  "stage": "experiment",
  "explored": [
    "supply",
    "panel",
    "motor",
    "shaft",
    "belt",
    "conveyor",
    "stations"
  ],
  "selected": null,
  "connections": [
    "E1",
    "E2",
    "M1",
    "M2",
    "M3"
  ],
  "conceptAnswers": {
    "C1": "rotate",
    "C2": "no-drive",
    "C3": "chain"
  },
  "observations": {
    "normal": {
      "inputs": {
        "power": true,
        "transmission": true,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "turning",
        "driveMoving": true,
        "conveyor": "moving",
        "production": "flowing"
      }
    },
    "no-power": {
      "inputs": {
        "power": false,
        "transmission": true,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "off",
        "driveMoving": false,
        "conveyor": "stopped",
        "production": "interrupted"
      }
    },
    "no-drive": {
      "inputs": {
        "power": true,
        "transmission": false,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "turning",
        "driveMoving": false,
        "conveyor": "stopped",
        "production": "interrupted"
      }
    },
    "blocked": {
      "inputs": {
        "power": true,
        "transmission": true,
        "obstruction": true,
        "running": true
      },
      "outcome": {
        "motor": "stalled",
        "driveMoving": false,
        "conveyor": "blocked",
        "production": "interrupted"
      }
    }
  },
  "version": 3,
  "exploreComplete": true,
  "assemblyComplete": true,
  "experimentComplete": true
}
```

## Contoh V4 usulan lengkap

Ini contoh result 4/4 untuk bank draf, bukan data hasil belajar dan belum dibaca aplikasi produksi. Tidak mempersistenkan skor atau levelComplete.

```json
{
  "version": 4,
  "stage": "completed",
  "explored": [
    "supply",
    "panel",
    "motor",
    "shaft",
    "belt",
    "conveyor",
    "stations"
  ],
  "selected": null,
  "connections": [
    "E1",
    "E2",
    "M1",
    "M2",
    "M3"
  ],
  "conceptAnswers": {
    "C1": "rotate",
    "C2": "no-drive",
    "C3": "chain"
  },
  "observations": {
    "normal": {
      "inputs": {
        "power": true,
        "transmission": true,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "turning",
        "driveMoving": true,
        "conveyor": "moving",
        "production": "flowing"
      }
    },
    "no-power": {
      "inputs": {
        "power": false,
        "transmission": true,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "off",
        "driveMoving": false,
        "conveyor": "stopped",
        "production": "interrupted"
      }
    },
    "no-drive": {
      "inputs": {
        "power": true,
        "transmission": false,
        "obstruction": false,
        "running": true
      },
      "outcome": {
        "motor": "turning",
        "driveMoving": false,
        "conveyor": "stopped",
        "production": "interrupted"
      }
    },
    "blocked": {
      "inputs": {
        "power": true,
        "transmission": true,
        "obstruction": true,
        "running": true
      },
      "outcome": {
        "motor": "stalled",
        "driveMoving": false,
        "conveyor": "blocked",
        "production": "interrupted"
      }
    }
  },
  "evidenceRevision": 0,
  "reflection": {
    "contentRevision": "electric-reflection-draft-1",
    "active": null,
    "result": {
      "attemptNumber": 1,
      "contentRevision": "electric-reflection-draft-1",
      "evidenceRevision": 0,
      "answers": {
        "R2-Q01": "energy-to-motion",
        "R2-Q02": "motor-loses-supply",
        "R2-Q03": "motion-path-broken",
        "R2-Q04": "blocked-model-limit"
      }
    }
  }
}
```

Contoh response draft (fragmen di active.responses, belum checked):

```json
{"R2-Q01":{"selectedOptionId":"energy-to-motion","checked":false}}
```

Contoh invalid (sengaja tidak memenuhi bentuk/prasyarat; wajib tidak memberi completion):

```json
{"version":4,"stage":"completed","explored":[],"levelComplete":true,"score":100,"reflection":{"result":{"answers":{"R2-Q01":"opsi-asing"}}}}
```

Contoh di atas hanya diparse sebagai dokumen dan dicocokkan dengan fakta domain; validator produksi V4, migrasiV4 dan perilaku restore/reset V4 belum dibuat atau diuji. Test penerimaan fitur ini tetap NOT RUN.

## Storage, keamanan dan privasi

| Risiko | Kontrol kontrak | Risiko residual / requirement |
| --- | --- | --- |
|Manipulasi localStorage/score palsu |Whitelist, recompute, gate di reducer+route+menu |Record palsu yang konsisten masih dapat lolos;B4A-SEC-01 |
|Transisi ilegal/completion URL |Prasyarat tervalidasi pada setiap mutation dan render |Client gate bukan otorisasi server;B4A-REF-01/CMP-01 |
|Corruption/future version |Raw tidak ditimpa otomatis, konfirmasi repair |Kehilangan data karena browser/user di luar jaminan;B4A-PRG-06 |
|Migrasi/reset gagal separuh |Key baru, readback, legacy tetap, tombstone terlebih dahulu |Tidak ada transaksi lintas key;B4A-PRG-03/04 |
|Storage quota/private mode |Coba operasi, status available/invalid/unsupported/unavailable/conflict |Hasil sesi tidak dijamin reload;B4A-PRG-06 |
|Race dua tab/build lama |storage event → mutasi dibekukan, reload eksplisit, tanpa auto-merge |Event tidak mencegah semua write bersamaan;B4A-SEC-03 |
|HTML/label asing |Teks kanonis, React escaping, tanpa dangerouslySetInnerHTML untuk data |Bukan audit keamanan lengkap;B4A-SEC-02 |
|Privasi |Tidak menambah nama siswa, email, token, backend, telemetri, free text wajib atau timestamp |Penelitian/pengumpulan data baru butuh scope/persetujuan terpisah;B4A-SEC-02 |
|Klaim akademik/efektivitas |Label latihan draf, status guru nyata, sumber/batas model |Validasi instrumen dan studi belum dilakukan;B4A-TCH-03 |

Tidak ada backend, akun, autentikasi, database atau pengumpulan data siswa yang diusulkan untuk diimplementasikan dalam B.4A. Detail test negatif ada pada [matriks](REVO-009B4A-TEST-MATRIX.md).
