export const REFLECTION_CONTENT_REVISION = "automation-reflection-draft-1" as const;
export const REFLECTION_DRAFT_LABEL = "Draf — menunggu validasi guru";
export const REFLECTION_QUESTIONS = [
  {
    id: "R3-Q01", observations: ["normal"], prompt: "Pada operasi normal, bagaimana benda kerja bertanda sampai ke wadah sortir?",
    options: [
      { id: "sensor-logic-action", text: "Sensor mengirim masukan. PLC menyimpan keputusan dan mengaktifkan pendorong ketika benda kerja tiba di area sortir.", feedback: "I0 menandai kedatangan benda kerja dan I2 menyatakan tandanya terbaca. PLC menyimpan keputusan dan menunggu sesuai waktu tempuh. Q1 kemudian memerintahkan pendorong bergerak." },
      { id: "sensor-pushes", text: "Sensor langsung mendorong benda kerja ke wadah sortir.", feedback: "Sensor memberi masukan ke PLC. Pendorong bergerak ketika PLC mengirim perintah lewat Q1." },
      { id: "plc-power", text: "PLC menyediakan tenaga putar untuk konveyor.", feedback: "Q0 mengirim perintah ke driver. Driver mengatur daya untuk motor, yang memutar penggerak konveyor." },
    ],
    correct: "sensor-logic-action",
  },
  {
    id: "R3-Q02", observations: ["sensor-fault"], prompt: "Mengapa benda kerja bertanda tetap bergerak lurus saat sensor deteksi gagal?",
    options: [
      { id: "motor-destroyed", text: "Kegagalan sensor selalu mematikan motor.", feedback: "Q0 sempat aktif dan benda kerja tetap berjalan. Dalam kondisi ini, kegagalan sensor menghilangkan masukan I0 dan I2 yang dipakai aturan sortir." },
      { id: "missing-input", text: "PLC tetap menggerakkan konveyor, tetapi masukan yang diperlukan untuk sortir hilang.", feedback: "Bandingkan Q0 yang sempat aktif dengan Q1 yang tetap nonaktif. Penggerak tetap bekerja, sedangkan aturan sortir menunggu masukan sensor." },
      { id: "object-unmarked", text: "Tanda pada benda kerja hilang ketika benda melewati sensor.", feedback: "Benda kerja pada kondisi ini tetap bertanda. Percobaan mengubah sensor sehingga masukan I0 dan I2 tidak muncul." },
    ],
    correct: "missing-input",
  },
  {
    id: "R3-Q03", observations: ["controller-stop"], prompt: "Apa yang terjadi saat PLC berada dalam mode STOP pada percobaan ini?",
    options: [
      { id: "all-plcs", text: "Semua PLC nyata pasti menonaktifkan semua keluarannya dalam mode STOP.", feedback: "Pada perangkat nyata, respons keluaran dalam mode STOP bergantung pada perangkat dan konfigurasinya. Untuk percobaan ini, Q0 dan Q1 ditetapkan nonaktif." },
      { id: "sensor-is-motor", text: "Sensor mengambil alih fungsi penggerak konveyor.", feedback: "Sensor mengirim informasi. Konveyor bergantung pada daya ke motor yang diatur driver. Pada percobaan ini Q0 tetap nonaktif sehingga konveyor diam." },
      { id: "model-output-off", text: "Model menonaktifkan Q0 dan Q1 sehingga konveyor dan pendorong diam.", feedback: "Catatan menunjukkan kedua perintah tetap nonaktif. Benda kerja tetap di titik awal sehingga tidak melintasi sensor." },
    ],
    correct: "model-output-off",
  },
  {
    id: "R3-Q04", observations: ["normal", "actuator-fault"], prompt: "Q1 sempat aktif, I1 tetap nonaktif, dan benda kerja keluar lurus. Apa penjelasannya pada model ini?",
    options: [
      { id: "command-not-motion", text: "PLC mengirim perintah sortir, tetapi pendorong macet dan tidak mencapai posisi maju.", feedback: "Q1 menunjukkan perintah. I1 berasal dari sensor posisi maju. Bandingkan keduanya dengan jalur benda kerja untuk mengetahui apakah gerakan sortir terjadi." },
      { id: "command-is-proof", text: "Q1 aktif sudah membuktikan benda kerja masuk wadah sortir.", feedback: "Saat macet, Q1 sempat aktif, tetapi I1 tetap nonaktif. Catatan jalur lurus menguatkan bahwa benda kerja tidak terdorong." },
      { id: "no-sensor", text: "Sensor deteksi gagal dan PLC tidak pernah mengirim Q1.", feedback: "Catatan menunjukkan masukan deteksi dan perintah Q1 sempat aktif. Gangguan pada kondisi ini terjadi di pendorong." },
    ],
    correct: "command-not-motion",
  },
  {
    id: "R3-Q05", observations: ["normal", "unmarked"], prompt: "Dengan aturan sortir bertanda, mengapa benda kerja polos tetap mengikuti jalur lurus?",
    options: [
      { id: "always-broken", text: "Setiap benda kerja yang keluar lurus menunjukkan mesin rusak.", feedback: "Jalur lurus merupakan hasil yang diharapkan bila benda kerja polos terdeteksi dan aturan aktif mensyaratkan tanda." },
      { id: "rule-and-input", text: "I0 mendeteksi benda kerja. I2 tetap nonaktif karena benda kerja polos, sehingga aturan tidak memicu Q1.", feedback: "Bandingkan I0 yang sempat aktif pada kedua kondisi dan I2 yang hanya aktif untuk benda bertanda. Aturan menggunakan informasi tanda untuk memutuskan sortir." },
      { id: "random", text: "PLC memilih jalur secara acak.", feedback: "Program menerapkan aturan yang sama setiap siklus. Aturan atau masukan yang berbeda dapat mengubah hasil secara terduga." },
    ],
    correct: "rule-and-input",
  },
] as const;
export type ReflectionQuestionId = typeof REFLECTION_QUESTIONS[number]["id"];
export type ReflectionOptionId = typeof REFLECTION_QUESTIONS[number]["options"][number]["id"];
