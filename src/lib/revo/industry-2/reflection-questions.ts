// Prototype content: teacher validation is still pending.
export const REFLECTION_CONTENT_REVISION = "electric-reflection-draft-2" as const;
export const REFLECTION_DRAFT_LABEL = "Draf — menunggu validasi guru";

export const REFLECTION_QUESTIONS = [
  {
    "id": "R2-Q01",
    "observations": [
      "normal"
    ],
    "objectives": [
      "OBJ-01",
      "OBJ-02",
      "OBJ-03",
      "OBJ-04"
    ],
    "prompt": "Pada kondisi normal yang kamu catat, mengapa konveyor dapat membawa benda kerja?",
    "options": [
      {
        "id": "panel-moves-goods",
        "text": "Panel distribusi langsung menggerakkan dan membawa benda kerja.",
        "feedback": "Panel menyalurkan listrik ke motor. Bandingkan fungsi panel dengan putaran poros dan gerak benda kerja pada kondisi normal."
      },
      {
        "id": "energy-to-motion",
        "text": "Listrik memasok motor; putaran diteruskan melalui transmisi ke rol konveyor.",
        "feedback": "Tepat. Pada kondisi normal motor berputar, transmisi meneruskan gerak, dan konveyor memindahkan benda kerja."
      },
      {
        "id": "goods-carry-electricity",
        "text": "Benda kerja membawa arus listrik dari panel ke stasiun berikutnya.",
        "feedback": "Benda kerja berada pada jalur material. Jalur listrik memasok motor, sedangkan gerak ke rol melalui jalur mekanis."
      }
    ],
    "correct": "energy-to-motion",
    "reason": "Skenario normal menghasilkan motor turning, conveyor moving dan production flowing. Kontrak tidak memberi angka produktivitas.",
    "status": "DRAFT — PENDING TEACHER VALIDATION"
  },
  {
    "id": "R2-Q02",
    "observations": [
      "normal",
      "no-power"
    ],
    "objectives": [
      "OBJ-01",
      "OBJ-02"
    ],
    "prompt": "Dari kondisi normal, listrik diputus sementara transmisi tetap tersambung dan konveyor bebas. Mengapa aliran produksi terputus pada model?",
    "options": [
      {
        "id": "belt-disappears",
        "text": "Mematikan listrik otomatis melepaskan sabuk transmisi.",
        "feedback": "Pada catatan listrik terputus, transmisi masih tersambung. Bandingkan sakelar listrik dan sambungan mekanis sebagai dua keadaan berbeda."
      },
      {
        "id": "stations-lose-order",
        "text": "Urutan stasiun kerja berubah ketika listrik dimatikan.",
        "feedback": "Percobaan ini tidak mengubah urutan stasiun. Satu perubahan yang diuji adalah pasokan listrik ke penggerak."
      },
      {
        "id": "motor-loses-supply",
        "text": "Motor tidak mendapat pasokan untuk menghasilkan putaran, sehingga konveyor berhenti.",
        "feedback": "Tepat. Sambungan mekanis masih ada, tetapi tanpa pasokan motor tidak menghasilkan putaran pada model."
      }
    ],
    "correct": "motor-loses-supply",
    "reason": "Saat running=true, power=false, transmission=true, obstruction=false: motor off, conveyor stopped, production interrupted.",
    "status": "DRAFT — PENDING TEACHER VALIDATION"
  },
  {
    "id": "R2-Q03",
    "observations": [
      "normal",
      "no-drive"
    ],
    "objectives": [
      "OBJ-03",
      "OBJ-04"
    ],
    "prompt": "Listrik tersedia dan motor berputar, tetapi transmisi diputus. Penjelasan mana yang sesuai dengan catatanmu?",
    "options": [
      {
        "id": "motion-path-broken",
        "text": "Putaran motor tidak sampai ke rol konveyor; aliran benda kerja berhenti.",
        "feedback": "Tepat. Catatan transmisi terputus memisahkan motor yang tetap berputar dari konveyor yang berhenti karena jalur mekanis terputus."
      },
      {
        "id": "electricity-missing",
        "text": "Motor tidak menerima listrik sehingga seluruh bagian berhenti.",
        "feedback": "Pada catatan transmisi terputus, listrik masih tersedia dan motor tetap berputar. Gangguan yang diuji adalah transmisi, bukan pasokan listrik."
      },
      {
        "id": "conveyor-independent",
        "text": "Konveyor terus bergerak karena listrik langsung membawa benda kerja.",
        "feedback": "Konveyor memerlukan putaran yang sampai ke rol. Listrik yang tersedia pada motor tidak menggantikan transmisi mekanis."
      }
    ],
    "correct": "motion-path-broken",
    "reason": "no-drive: motor turning, driveMoving=false, conveyor stopped, production interrupted. Sabuk transmisi bukan permukaan pengangkut barang.",
    "status": "DRAFT — PENDING TEACHER VALIDATION"
  },
  {
    "id": "R2-Q04",
    "observations": [
      "normal",
      "blocked"
    ],
    "objectives": [
      "OBJ-03",
      "OBJ-04"
    ],
    "prompt": "Pada model dengan sambungan tanpa selip ini, listrik tersedia dan transmisi tersambung, tetapi konveyor diberi penghalang. Kesimpulan mana yang didukung catatan?",
    "options": [
      {
        "id": "always-continues",
        "text": "Produksi pasti terus mengalir selama listrik tersedia.",
        "feedback": "Catatan konveyor terhalang menunjukkan motor tertahan dan aliran produksi terputus. Pasokan listrik saja tidak menjamin jalur material dapat bergerak."
      },
      {
        "id": "blocked-model-limit",
        "text": "Hambatan menahan konveyor dan motor pada model; catatan ini tidak mengukur panas atau proteksi motor nyata.",
        "feedback": "Tepat. Model mengasumsikan sambungan tanpa selip dan tidak menghitung panas, proteksi, inersia atau kerusakan motor nyata."
      },
      {
        "id": "measured-protection-trip",
        "text": "Catatan membuktikan suhu motor naik dan proteksi listrik nyata telah memutus arus.",
        "feedback": "Suhu dan proteksi tidak dihitung. Jangan menyimpulkan pengukuran atau prosedur mesin nyata dari status model kualitatif ini."
      }
    ],
    "correct": "blocked-model-limit",
    "reason": "blocked: motor stalled, driveMoving=false, conveyor blocked, production interrupted. Generalisasi perilaku semua motor nyata tidak didukung.",
    "status": "DRAFT — PENDING TEACHER VALIDATION"
  }
] as const;

export type ReflectionQuestion = (typeof REFLECTION_QUESTIONS)[number];
export type ReflectionQuestionId = ReflectionQuestion["id"];
export type ReflectionOptionId = ReflectionQuestion["options"][number]["id"];
