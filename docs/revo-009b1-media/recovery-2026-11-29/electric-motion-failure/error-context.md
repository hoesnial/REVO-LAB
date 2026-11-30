# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo-electric-experiment.e2e.spec.ts >> real 3D motion respects Start, interruption, reduced motion, dialog, hidden page and route changes
- Location: tests\revo-electric-experiment.e2e.spec.ts:159:1

# Error details

```
Test timeout of 180000ms exceeded.
```

# Page snapshot

```yaml
- generic [ref=f1e1]:
  - main [ref=f1e3]:
    - link "Langsung ke kendali" [ref=f1e4] [cursor=pointer]:
      - /url: "#electric-controls"
    - generic [ref=f1e5]:
      - link "REVO — Menu utama" [ref=f1e6] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=f1e23]:
          - text: REVO
          - superscript [ref=f1e24]: ®
      - generic [ref=f1e25]: 02 / EKSPERIMEN
      - navigation "Navigasi layar REVO" [ref=f1e26]:
        - link "Kembali ke Menu" [ref=f1e27] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=f1e31]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=f1e32] [cursor=pointer]
        - button "Reset progres 2.0" [ref=f1e36] [cursor=pointer]:
          - generic [ref=f1e40]: Reset
    - navigation "Tahap belajar" [ref=f1e41]:
      - link "Eksplorasi" [ref=f1e42] [cursor=pointer]:
        - /url: /revo-lab/industry-2
      - link "Lanjutkan Perakitan" [ref=f1e47] [cursor=pointer]:
        - /url: /revo-lab/industry-2/assembly
        - generic [ref=f1e51]: Perakitan
      - generic [ref=f1e52]:
        - generic [aria-hidden] [ref=f1e53]: "03"
        - generic [ref=f1e54]: Eksperimen
      - button "Refleksi belum tersedia" [disabled] [ref=f1e55]:
        - generic [aria-hidden] [ref=f1e56]: "04"
        - generic [ref=f1e57]:
          - text: Refleksi
          - generic [ref=f1e58]: Belum tersedia
    - generic [ref=f1e63]:
      - region "Diorama percobaan listrik" [ref=f1e64]:
        - generic [ref=f1e65]:
          - paragraph [ref=f1e66]: LABORATORIUM INTERAKTIF / 02
          - heading "Uji penggerak konveyor" [active] [level=1] [ref=f1e67]
          - paragraph [ref=f1e68]: Listrik → Motor → Transmisi → Konveyor → Produksi
        - generic [ref=f1e73]:
          - generic "Status mesin" [ref=f1e74]:
            - generic [ref=f1e75]:
              - term [ref=f1e76]: Listrik
              - definition [ref=f1e79]: Tersedia
            - generic [ref=f1e80]:
              - term [ref=f1e81]: Motor
              - definition [ref=f1e93]: Berhenti
            - generic [ref=f1e94]:
              - term [ref=f1e95]: Transmisi
              - definition [ref=f1e99]: Tersambung
            - generic [ref=f1e100]:
              - term [ref=f1e101]: Konveyor
              - definition [ref=f1e105]: Berhenti
            - generic [ref=f1e106]:
              - term [ref=f1e107]: Produksi
              - definition [ref=f1e112]: Siaga
          - generic [ref=f1e113]:
            - button "Pilih sudut pandang" [ref=f1e114] [cursor=pointer]
            - button "Atur ulang kamera" [ref=f1e121] [cursor=pointer]
      - region "Kendali dan catatan eksperimen" [ref=f1e125]:
        - generic [ref=f1e126]:
          - generic [ref=f1e127]:
            - status [ref=f1e128]: 0/4 observasi
            - generic [ref=f1e129]: Gulir panel ↓
          - progressbar "Progres observasi" [ref=f1e130]
        - generic "Panel eksperimen yang dapat digulir" [ref=f1e131]:
          - heading "Kendali mesin" [level=2] [ref=f1e132]
          - group "Kondisi percobaan" [ref=f1e133]:
            - switch "Listrik" [checked] [ref=f1e134] [cursor=pointer]:
              - strong [ref=f1e138]: "ON"
            - switch "Transmisi" [checked] [ref=f1e139] [cursor=pointer]:
              - strong [ref=f1e144]: Sambung
            - switch "Penghalang" [ref=f1e145] [cursor=pointer]:
              - strong [ref=f1e149]: Tidak ada
          - article [ref=f1e150]:
            - paragraph [ref=f1e151]: KONDISI A
            - heading "Operasi normal" [level=3] [ref=f1e152]
            - paragraph [ref=f1e153]:
              - strong [ref=f1e154]: "Ubah:"
              - text: Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas.
            - paragraph [ref=f1e155]:
              - text: Tekan
              - strong [ref=f1e156]: Mulai
              - text: untuk melihat akibat dari pengaturan ini.
          - generic [ref=f1e157]:
            - heading "Catatan pengamatan" [level=3] [ref=f1e158]
            - paragraph [ref=f1e159]: "Coba kondisi A: Operasi normal. Nyalakan listrik, sambungkan transmisi, dan pastikan konveyor bebas."
            - list [ref=f1e160]:
              - listitem [ref=f1e161]:
                - generic [ref=f1e164]: A. Operasi normal
                - strong [ref=f1e165]: Belum
              - listitem [ref=f1e166]:
                - generic [ref=f1e169]: B. Listrik terputus
                - strong [ref=f1e170]: Belum
              - listitem [ref=f1e171]:
                - generic [ref=f1e174]: C. Transmisi terputus
                - strong [ref=f1e175]: Belum
              - listitem [ref=f1e176]:
                - generic [ref=f1e179]: D. Konveyor terhalang
                - strong [ref=f1e180]: Belum
          - paragraph [ref=f1e181]: "Model kualitatif: aliran benda kerja menunjukkan produksi. Tidak ada angka laju historis atau target unit."
        - generic [ref=f1e182]:
          - button "Mulai" [ref=f1e183] [cursor=pointer]
          - button "Catat observasi" [disabled] [ref=f1e186]
          - button "Reset Eksperimen" [ref=f1e187] [cursor=pointer]
        - status [ref=f1e191]
  - alert [ref=f1e192]: Uji penggerak konveyor
```