export const REFLECTION_CONTENT_REVISION = "smart-reflection-draft-1" as const;
export const REFLECTION_DRAFT_LABEL = "Draf — menunggu validasi guru";
export const REFLECTION_QUESTIONS = [
  { id: "R4-Q01", observations: ["normal"], prompt: "Saat operasi normal, apa peran gateway dalam hubungan sistem fisik dan dashboard?", options: [
    { id: "gateway-data", text: "Meneruskan paket kondisi dari controller ke monitoring melalui jaringan.", feedback: "Tepat. Kendali lokal tetap ada; konektivitas menambahkan aliran informasi dari perangkat menuju dashboard." },
    { id: "gateway-motor", text: "Menghasilkan tenaga mekanis pengganti motor.", feedback: "Gerak berasal dari motor. Gateway berperan pada komunikasi data, bukan sebagai penggerak." },
    { id: "gateway-random", text: "Membuat angka baru ketika kondisi mesin tidak diketahui.", feedback: "Dashboard harus memakai data sah dari model. Angka acak bukan pengganti pengukuran." },
  ], correct: "gateway-data" },
  { id: "R4-Q02", observations: ["normal", "network-off"], prompt: "Mengapa jumlah produksi fisik dapat bertambah sementara dashboard menampilkan nilai lama saat jaringan putus?", options: [
    { id: "network-power", text: "Putus jaringan otomatis memutus semua sumber listrik.", feedback: "Pada model, mesin lokal masih bergerak. Jalur daya dan komunikasi adalah dua hal berbeda." },
    { id: "local-and-stale", text: "Kendali lokal tetap bekerja, tetapi paket baru tidak sampai sehingga snapshot menjadi stale.", feedback: "Tepat. Baca nilai bersama usia data. Snapshot lama tidak menyatakan kondisi terkini mesin." },
    { id: "dashboard-always-live", text: "Dashboard tetap mutakhir meskipun tidak menerima paket.", feedback: "Tidak ada data baru yang sah diterima. Menampilkan nilai lama sebagai data segar menyesatkan." },
  ], correct: "local-and-stale" },
  { id: "R4-Q03", observations: ["invalid-data"], prompt: "Paket sensor memiliki suhu tidak valid. Apa tindakan monitoring yang sesuai dengan percobaan?", options: [
    { id: "replace-random", text: "Ganti suhu dengan angka acak agar grafik terus bergerak.", feedback: "Angka acak akan mengarang kondisi. Paket invalid tidak boleh dianggap hasil pengukuran sah." },
    { id: "accept-invalid", text: "Terima paket dan perbarui waktu data karena paket berhasil datang.", feedback: "Kedatangan saja tidak cukup. Nilai invalid tidak boleh menyegarkan snapshot." },
    { id: "reject-invalid", text: "Tolak paket, pertahankan snapshot sah terakhir, dan tampilkan kualitas serta usia data.", feedback: "Tepat. Validasi melindungi integritas informasi; waktu data hanya berubah ketika sampel baru yang sah diterima." },
  ], correct: "reject-invalid" },
  { id: "R4-Q04", observations: ["machine-fault"], prompt: "Pada gangguan mesin dengan jaringan sehat, mengapa dashboard dapat menampilkan mesin berhenti?", options: [
    { id: "physical-valid-data", text: "Gangguan fisik terjadi dan paket sah membawa kondisi berhenti ke dashboard.", feedback: "Tepat. Bandingkan mesin dan snapshot tervalidasi. Ini berbeda dari dashboard stale akibat jaringan terputus." },
    { id: "all-stops-network", text: "Setiap mesin berhenti pasti berarti jaringan putus.", feedback: "Kondisi fisik dan komunikasi berbeda. Dalam percobaan ini jaringan tetap terhubung." },
    { id: "screen-causes-fault", text: "Dashboard menggambar status sehingga motor fisik menjadi rusak.", feedback: "Dashboard memantau state model; status pada layar bukan penyebab gangguan mesin yang dipilih." },
  ], correct: "physical-valid-data" },
  { id: "R4-Q05", observations: ["maintenance"], prompt: "Saat dashboard menampilkan peringatan suhu atau getaran, apa dasar operator untuk memutuskan tindakan?", options: [
    { id: "ai-prediction", text: "AI telah memprediksi tanggal kerusakan mesin dengan tepat.", feedback: "Model ini tidak menggunakan AI atau memprediksi waktu kerusakan." },
    { id: "transparent-rule", text: "Periksa usia data dan bandingkan suhu atau getaran valid dengan ambang sebelum memilih tindakan.", feedback: "Tepat. Peringatan menunjukkan ambang simulasi terlampaui. Operator memutuskan apakah akan menjadwalkan pemeriksaan atau menghentikan lini untuk diperiksa." },
    { id: "machine-must-break", text: "Anggap setiap peringatan berarti mesin sudah rusak total.", feedback: "Peringatan muncul saat lini masih bergerak. Bandingkan status aktual dengan peringatan dan catatan keputusan operator." },
  ], correct: "transparent-rule" },
  { id: "R4-Q06", observations: ["network-off", "recovery"], prompt: "Setelah tombol pemulihan jaringan ditekan, bukti apa yang diperlukan sebelum menyebut dashboard mutakhir?", options: [
    { id: "button-is-proof", text: "Tombol sudah ditekan, sehingga semua angka lama pasti menjadi data baru.", feedback: "Tombol hanya mengubah koneksi. Snapshot lama tetap lama sampai paket sah baru diterima." },
    { id: "hide-warning", text: "Sembunyikan label stale tanpa memeriksa waktu sampel.", feedback: "Menghapus peringatan tidak memperbarui informasi. Periksa urutan dan waktu data yang diterima." },
    { id: "new-valid-packet", text: "Paket baru yang valid diterima setelah pemulihan, dengan urutan dan waktu sampel yang lebih baru.", feedback: "Tepat. Koneksi dan kesegaran data harus diperiksa terpisah; pemulihan tidak otomatis membenarkan data lama." },
  ], correct: "new-valid-packet" },
] as const;
export type ReflectionQuestionId = typeof REFLECTION_QUESTIONS[number]["id"];
export type ReflectionOptionId = typeof REFLECTION_QUESTIONS[number]["options"][number]["id"];
