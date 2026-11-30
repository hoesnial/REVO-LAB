export const DRAFT_LABEL = "DRAFT — PENDING TEACHER VALIDATION";
export const PARTS = [
  { id: "supply", name: "Catu daya", role: "Daya", description: "Menyediakan energi listrik untuk pengendali dan rangkaian penggerak dalam model.", relationship: "Jalur energi terpisah dari sinyal logika PLC." },
  { id: "plc", name: "PLC", role: "Pengendali", description: "Komputer industri membaca masukan, menjalankan aturan, lalu mengirimkan perintah keluaran.", relationship: "Aturan: jika objek bertanda terdeteksi, simpan keputusan dan aktifkan penyortir ketika objek mencapai gerbang." },
  { id: "sensor", name: "Sensor objek", role: "Input", description: "Sensor ideal model memberi sinyal keberadaan dan tanda objek ketika melewati gerbang deteksi.", relationship: "Masukan I0 menuju PLC. Sensor tidak memindahkan objek dan bukan sumber energi motor." },
  { id: "motor", name: "Motor listrik", role: "Gerak", description: "Mengubah energi listrik menjadi putaran penggerak konveyor.", relationship: "Driver menerima perintah motor Q0 dari PLC dan menyalurkan daya ke motor." },
  { id: "driver", name: "Driver motor", role: "Output daya", description: "Antarmuka perintah pengendali dengan beban motor. Sinyal logika tidak disamakan dengan daya penggerak.", relationship: "PLC → driver → motor; sambungan model tidak mewakili pengkabelan perangkat nyata." },
  { id: "conveyor", name: "Konveyor", role: "Aliran material", description: "Memindahkan objek dari area masuk, melewati sensor, menuju jalur sortir atau jalur lurus.", relationship: "Putaran motor menghasilkan perpindahan objek; konveyor tidak menentukan aturan penyortiran." },
  { id: "actuator", name: "Aktuator penyortir", role: "Aksi dan feedback", description: "Pendorong ideal membelokkan objek sesuai perintah Q1. Sakelar posisi ideal melaporkan apakah pendorong benar-benar bergerak.", relationship: "Command dapat ON sementara feedback OFF jika aktuator macet. Perintah dan aksi fisik berbeda." },
  { id: "panel", name: "Panel kontrol", role: "Instruksi operator", description: "Tempat operator menjalankan, menjeda dan mengganti kondisi eksperimen secara eksplisit.", relationship: "Otomasi tetap memerlukan tujuan, program dan kondisi operasi yang disiapkan manusia." },
  { id: "product", name: "Objek produksi", role: "Benda kerja", description: "Objek bertanda dan tanpa tanda menjadi pembanding masukan sensor pada aturan yang sama.", relationship: "Aturan sortir bertanda menghasilkan keputusan berbeda; aturan sortir semua mengubah keputusan tanpa mengganti mesin." },
] as const;
export type PartId = typeof PARTS[number]["id"];
export const CONNECTIONS = [
  { id: "power", name: "Daya pengendali", part: "supply", port: "plc-power", target: "Terminal daya PLC", reason: "Catu daya memberi energi; input sensor memberi informasi." },
  { id: "controller", name: "Pasang pengendali", part: "plc", port: "control-rack", target: "Rak pengendali", reason: "PLC berada pada rak kendali, bukan pada permukaan pengangkut." },
  { id: "sensor", name: "Pasang sensor", part: "sensor", port: "sensor-mount", target: "Gerbang deteksi", reason: "Sensor harus mengamati jalur benda kerja." },
  { id: "input", name: "Hubungkan masukan", part: "sensor", port: "input-i0", target: "PLC input I0", reason: "Sinyal sensor masuk ke input, bukan ke output penggerak." },
  { id: "transport", name: "Pasang penggerak", part: "motor", port: "conveyor-drive", target: "Poros konveyor", reason: "Motor meneruskan gerak ke konveyor." },
  { id: "sorter", name: "Pasang aktuator", part: "actuator", port: "sort-gate", target: "Gerbang sortir", reason: "Pendorong berada setelah sensor agar keputusan dapat disimpan." },
  { id: "output", name: "Hubungkan keluaran", part: "driver", port: "outputs-q0-q1", target: "PLC output Q0/Q1", reason: "Q0 memerintah driver motor; Q1 memerintah aktuator melalui antarmuka daya ideal." },
  { id: "feedback", name: "Periksa umpan balik", part: "actuator", port: "feedback-i1", target: "PLC input posisi I1", reason: "Input posisi membandingkan perintah dengan gerakan pendorong yang terjadi." },
] as const;
export type ConnectionId = typeof CONNECTIONS[number]["id"];
export const CONCEPTS = [
  { id: "input", prompt: "Apa yang dibawa sensor ke input PLC?", options: ["Daya untuk memutar motor", "Informasi kondisi objek", "Gerak mekanis konveyor"], correct: 1, explanation: "Sensor memberi informasi; daya berasal dari catu dan rangkaian penggerak." },
  { id: "logic", prompt: "Apa yang menentukan aksi penyortir?", options: ["Warna kabinet", "Konveyor saja", "Masukan sensor dan aturan program"], correct: 2, explanation: "PLC memproses masukan sesuai program sebelum memberi perintah keluaran." },
  { id: "feedback", prompt: "Perintah ON tetapi posisi penyortir tidak berubah. Apa yang perlu dibandingkan?", options: ["Perintah output dan feedback gerakan", "Jumlah soal dan skor", "Tampilan kamera"], correct: 0, explanation: "Output elektronik belum membuktikan aksi fisik. Feedback posisi membantu melihat perbedaannya." },
] as const;
