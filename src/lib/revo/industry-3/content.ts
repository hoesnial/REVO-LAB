export const DRAFT_LABEL = "DRAFT — PENDING TEACHER VALIDATION";
export const PARTS = [
  { id: "supply", name: "Catu daya", role: "Daya kendali", description: "Catu 24 V memasok PLC, sensor, dan rangkaian kontrol. Driver memperoleh daya motor dari pasokan utama yang terpisah.", relationship: "Daya tersedia untuk perangkat. Sinyal PLC menentukan kapan gerak diperintahkan." },
  { id: "plc", name: "PLC", role: "Pengendali", description: "Pengendali logika terprogram membaca masukan, menjalankan aturan, dan memperbarui keluaran secara berulang.", relationship: "PLC memberi perintah konveyor melalui Q0. Jika aturan sortir terpenuhi, PLC menyimpan keputusan dan mengaktifkan Q1 setelah jeda yang mewakili perjalanan ke gerbang." },
  { id: "sensor", name: "Sensor objek", role: "Masukan", description: "Di stasiun deteksi, sensor berkas mendeteksi keberadaan benda untuk I0. Pembaca kontras mengirimkan hasil deteksi tanda untuk I2.", relationship: "Benda tanpa tanda tetap terdeteksi melalui I0. Program membaca I0 dan I2 untuk menerapkan aturan sortir." },
  { id: "motor", name: "Motor listrik", role: "Gerak", description: "Motor mengubah energi listrik dari driver menjadi putaran pada penggerak konveyor.", relationship: "Q0 memberi perintah ke driver. Putaran motor diteruskan ke rol dan sabuk membawa benda kerja." },
  { id: "driver", name: "Driver motor", role: "Daya penggerak", description: "Driver menerima perintah jalan dari Q0 dan mengatur daya utama yang disalurkan ke motor.", relationship: "Urutan kendali dari PLC ke driver, lalu driver menyalurkan daya ke motor. Katup penyortir dikendalikan secara terpisah melalui Q1." },
  { id: "conveyor", name: "Konveyor", role: "Aliran material", description: "Sabuk membawa benda masuk melewati stasiun deteksi dan gerbang sortir menuju wadah lurus atau wadah sortir.", relationship: "Pada laju model yang tetap, jeda program menghubungkan waktu deteksi dengan waktu benda tiba di pendorong." },
  { id: "actuator", name: "Aktuator penyortir", role: "Aksi dan umpan balik", description: "Q1 memerintah katup. Udara bertekanan menggerakkan pendorong untuk membelokkan benda. Sensor posisi memberi I1 ketika pendorong mencapai posisi maju.", relationship: "Saat pendorong macet, Q1 dapat aktif sementara I1 tetap mati. Robot pada diorama menangani benda secara terpisah dari penyortir." },
  { id: "panel", name: "Panel kontrol", role: "Instruksi operator", description: "Panel menampilkan status proses dan menyediakan kendali operator. Pada eksperimen, kendali di layar mewakili panel ini.", relationship: "Operator memilih aturan dan kondisi uji. PLC menjalankan aturan tersebut terhadap masukan yang tersedia." },
  { id: "product", name: "Objek produksi", role: "Benda kerja", description: "Kedua jenis benda melewati sensor keberadaan. Tanda kontras membedakan masukan I2.", relationship: "Dengan aturan bertanda, benda tanpa tanda tetap menuju wadah lurus. Aturan sortir semua meneruskan benda terdeteksi ke wadah sortir." },
] as const;
export type PartId = typeof PARTS[number]["id"];
export const CONNECTIONS = [
  { id: "power", name: "Daya pengendali", kind: "power", part: "supply", port: "plc-power", target: "Terminal daya PLC", reason: "Catu 24 V memasok daya kendali ke PLC." },
  { id: "controller", name: "Pasang pengendali", kind: "mechanical", part: "plc", port: "control-rack", target: "Rak pengendali", reason: "Rak dalam kabinet menopang modul PLC dan menjaga terminalnya dapat diperiksa." },
  { id: "sensor", name: "Pasang stasiun sensor", kind: "mechanical", part: "sensor", port: "sensor-mount", target: "Gerbang deteksi", reason: "Benda melewati sensor berkas dan pembaca tanda sebelum mencapai penyortir." },
  { id: "input", name: "Hubungkan masukan", kind: "signal", part: "sensor", port: "input-i0", target: "Masukan PLC I0 dan I2", reason: "I0 menandakan benda hadir. I2 menandakan tanda kontras terbaca." },
  { id: "transport", name: "Pasang penggerak", kind: "mechanical", part: "motor", port: "conveyor-drive", target: "Poros konveyor", reason: "Kopling penggerak meneruskan putaran motor ke rol konveyor." },
  { id: "sorter", name: "Pasang penyortir Q1", kind: "mechanical", part: "actuator", port: "sort-gate", target: "Gerbang sortir", reason: "Pendorong berada setelah sensor. Q1 memerintah katup agar pendorong mengarahkan benda ke jalur sortir." },
  { id: "output", name: "Hubungkan perintah motor", kind: "signal", part: "driver", port: "outputs-q0-q1", target: "Keluaran PLC Q0", reason: "Q0 memberi perintah jalan ke driver motor. Driver mengambil daya penggerak dari pasokan utama." },
  { id: "feedback", name: "Hubungkan umpan balik", kind: "signal", part: "actuator", port: "feedback-i1", target: "Masukan posisi PLC I1", reason: "I1 menunjukkan apakah pendorong benar-benar mencapai posisi maju setelah Q1 aktif." },
] as const;
export type ConnectionId = typeof CONNECTIONS[number]["id"];
export type ConnectionKind = typeof CONNECTIONS[number]["kind"];
export const CONCEPTS = [
  { id: "input", prompt: "Apa yang dibawa sensor ke input PLC?", options: ["Daya untuk memutar motor", "Informasi kondisi objek", "Gerak mekanis konveyor"], correct: 1, explanation: "I0 melaporkan keberadaan benda dan I2 melaporkan tanda kontras. Daya motor datang dari driver." },
  { id: "logic", prompt: "Apa yang menentukan aksi penyortir?", options: ["Warna kabinet", "Konveyor saja", "Masukan sensor dan aturan program"], correct: 2, explanation: "PLC memproses masukan sesuai program sebelum memberi perintah keluaran." },
  { id: "feedback", prompt: "Perintah Q1 aktif tetapi pendorong tidak terlihat maju. Apa yang perlu dibandingkan?", options: ["Perintah Q1 dan umpan balik posisi I1", "Jumlah soal dan skor", "Tampilan kamera"], correct: 0, explanation: "Q1 memerintah katup. I1 mengonfirmasi bahwa pendorong mencapai posisi maju." },
] as const;
