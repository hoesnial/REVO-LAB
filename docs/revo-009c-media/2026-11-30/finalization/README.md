# REVO-009C Finalisasi — Bukti Visual Aktual

Semua berkas di folder ini dihasilkan oleh eksekusi Playwright nyata terhadap aplikasi production (`next build` + `next start` port 3001) pada 30 November 2026. Bukan mockup, screenshot AI, atau gambar sintetis. Detail eksekusi dan hasil tes: [REVO-009C-FINALIZATION-REPORT.md](../../../REVO-009C-FINALIZATION-REPORT.md).

## Screenshot (PNG)

| Berkas | Sumber tes / tahap |
| --- | --- |
| main-menu-desktop.png / main-menu-mobile.png | tes menu (`revo-menu.e2e.spec.ts`) di 1440/390 px — memuat kartu 3.0 dengan pratinjau diorama asli bentuk|
| desktop-briefing.png | walkthrough Industri 3.0, Briefing |
| desktop-explore-after.png | walkthrough, Explore 9/9 komponen |
| desktop-assembly-after.png | walkthrough, Assembly 8 sambungan + 3 konsep |
| desktop-experiment-normal.png | Eksperimen — operasi normal |
| desktop-experiment-sensor-fault.png | Eksperimen — sensor gagal |
| desktop-experiment-controller-stop.png | Eksperimen — PLC berhenti |
| desktop-experiment-actuator-fault.png | Eksperimen — aktuator macet |
| desktop-experiment-unmarked.png | Eksperimen — objek tanpa tanda |
| desktop-reflection-feedback-1.png / -5.png | Refleksi — feedback pertanyaan 1 dan 5 |
| desktop-completed.png | Level Completed 3.0 |
| 320-explore-fixture.png / 390-experiment-fixture.png / 320-reflection-fixture.png | viewport 320/390 px memakai fixture progres (hanya untuk tampilan; diberi label) |

## Video walkthrough (webm, local)

`industry-3-walkthrough.webm` — alur penuh tanpa fixture: Briefing → Explore 9 → Assembly 8+3 → Experiment 5 kondisi → Reflection 5 soal → Completed. Ukuran 4.627.463 byte; SHA-256 `7de0b625c79266647d8ed84c394b57bc255fd71048ead98de62a444eb6c932d5`. Video diabaikan oleh `.gitignore` (konvensi artefak raw lokal).
