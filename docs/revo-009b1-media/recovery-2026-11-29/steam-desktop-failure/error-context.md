# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: revo.e2e.spec.ts >> desktop: explore five components, control the camera, observe a real safe experiment, and score the quiz
- Location: tests\revo.e2e.spec.ts:232:1

# Error details

```
Test timeout of 180000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - main [ref=e4]:
    - link "Langsung ke daftar komponen" [ref=e5] [cursor=pointer]:
      - /url: "#revo-explore-parts"
    - generic [ref=e6]:
      - link "REVO — Menu utama" [ref=e7] [cursor=pointer]:
        - /url: /revo-lab
        - strong [ref=e24]:
          - text: REVO
          - superscript [ref=e25]: ®
      - generic [ref=e26]: INDUSTRI 1.0 / EKSPLORASI
      - navigation "Navigasi layar REVO" [ref=e27]:
        - link "Kembali ke Menu" [ref=e28] [cursor=pointer]:
          - /url: /revo-lab
          - generic [ref=e32]: Menu Utama
        - button "Tujuan Pembelajaran" [ref=e33] [cursor=pointer]
        - button "Panduan belajar" [ref=e37] [cursor=pointer]
        - button "Ulangi seluruh level" [ref=e42] [cursor=pointer]:
          - generic [ref=e46]: Reset
    - region "Laboratorium interaktif" [ref=e47]:
      - tablist "Tahap belajar" [ref=e49]:
        - tab "Eksplorasi" [selected] [ref=e50] [cursor=pointer]:
          - generic [aria-hidden] [ref=e51]: "01"
        - tab "Perakitan" [disabled] [ref=e53]:
          - generic [aria-hidden] [ref=e54]: "02"
        - tab "Eksperimen" [disabled] [ref=e60]:
          - generic [aria-hidden] [ref=e61]: "03"
        - tab "Refleksi" [disabled] [ref=e67]:
          - generic [aria-hidden] [ref=e68]: "04"
      - tabpanel "Eksplorasi" [ref=e74]:
        - generic [ref=e75]:
          - generic:
            - generic:
              - heading "Kenali Mesin Uap" [level=1]
              - paragraph: Pilih titik pada model untuk mempelajari komponen dan fungsinya.
            - generic: 0/5 komponen dijelajahi
          - generic "Diorama pabrik mesin uap 3D. Gunakan tombol komponen untuk menjelajah dengan keyboard." [ref=e76]:
            - generic [ref=e77]:
              - group "Penanda eksplorasi mesin":
                - button "Jelajahi Ketel uap" [ref=e81] [cursor=pointer]: "01"
                - button "Jelajahi Roda gila" [ref=e82] [cursor=pointer]: "02"
                - button "Jelajahi Piston" [ref=e83] [cursor=pointer]: "03"
                - button "Jelajahi Pipa uap" [ref=e84] [cursor=pointer]: "04"
                - button "Jelajahi Mesin tekstil" [ref=e85] [cursor=pointer]: "05"
                - button "Informasi Transmisi Tenaga" [ref=e86] [cursor=pointer]: T
          - generic:
            - generic: Geser untuk memutarGulir untuk mendekat
            - generic [ref=e87]:
              - button "Perkecil tampilan" [ref=e88] [cursor=pointer]
              - button "Perbesar tampilan" [ref=e90] [cursor=pointer]
              - button "Reset kamera" [ref=e93] [cursor=pointer]
              - button "Perluas diorama" [ref=e97] [cursor=pointer]
          - generic "Pilih komponen mesin" [ref=e103]:
            - button "01 Ketel uap" [ref=e104] [cursor=pointer]:
              - generic [ref=e105]: "01"
              - text: Ketel uap
            - button "02 Roda gila" [ref=e109] [cursor=pointer]:
              - generic [ref=e110]: "02"
              - text: Roda gila
            - button "03 Piston" [ref=e114] [cursor=pointer]:
              - generic [ref=e115]: "03"
              - text: Piston
            - button "04 Pipa uap" [ref=e119] [cursor=pointer]:
              - generic [ref=e120]: "04"
              - text: Pipa uap
            - button "05 Mesin tekstil" [ref=e124] [cursor=pointer]:
              - generic [ref=e125]: "05"
              - text: Mesin tekstil
      - paragraph [ref=e131]: Jelajahi lima komponen mesin untuk membuka Perakitan.
  - alert [ref=e132]: THE AGE OF STEAM.
```