# REVO — Jelajah Revolusi Industri

REVO is a fullscreen educational game about the Industrial Revolution. Explore a stylized steam-powered textile factory, assemble its main components, run a safe steam-engine experiment, and reflect on the historical impact.

This repository contains the REVO application only.

## Requirements

- Node.js 22.12 or newer
- npm

## Run locally

```bash
npm install
npm run dev
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). The root route opens the REVO menu; the application routes live under `/revo-lab`.

## Build and test

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

For browser tests, start the production build on port 3001 in one terminal and run the suite in another:

```bash
npm run build
npm run start -- --port 3001
npm run test:e2e
```

Set `REVO_BASE_URL` to use a different running server. Playwright uses an available local Chromium browser (Chrome on macOS, Chrome or Edge on Windows, Chrome or Chromium on Linux), then falls back to Playwright's browser installation. Set `REVO_BROWSER_EXECUTABLE` to select a specific browser executable.

In Windows PowerShell, use `npm.cmd` when forwarding command-line options:

```powershell
npm.cmd run start -- --port 3001
# In another terminal:
npm.cmd run test:e2e
```

## Learning flow

Menu → Era selection → learning objectives / Industry 1.0 briefing → five-part exploration → 3D assembly and knowledge checks → safe steam-engine observations (motion, output, and transmission) → historical reflection → learning summary.

Industry 2.0 supports briefing, seven-part exploration, five assembly connections and three concept checks, followed by a conveyor experiment with four recorded observations. Reflection offers four observation-based draft questions, feedback, retries and a guarded learning summary. Industry 2.0 uses an independent V4 save with legacy migration. Industry 3.0 adds a PLC/sensor/actuator sorting model. Industry 4.0 builds on that line with simulated telemetry, a monitoring dashboard, condition alerts, and operator decisions. Open Industri 4.0 from the menu or visit `/revo-lab/industry-4`. The learning material is pending teacher validation. See the [Industri 4.0 guide](docs/industry-4/USER-GUIDE.md).

Progress is stored locally in the browser. The simulator uses an educational model, not engineering-grade thermodynamics. See [docs/REVO-LAB.md](docs/REVO-LAB.md) for the full walkthrough, mechanics, accessibility notes, and known limitations.

## Academic review and presentation

The Indonesian [REVO-008 delivery package](docs/revo-delivery/01-project-overview.md) includes learning-outcome mapping, a content audit, draft validation instruments and pre/post tests, a demo script with labelled demonstration media, a lecturer presentation outline, and a release-readiness checklist. It does not contain teacher approval, student results, or evidence of learning effectiveness.

The [REVO-008R.1 revision audit](docs/REVO-008R1.md) documents the lecturer feedback, observation-based progression, V1→V2 save migration, verification results, and [before/after screenshots](docs/revo-008r1-media/README.md).

The [REVO-008R.1.1 UI/UX audit](docs/REVO-008R1-1.md) records semantic resource controls, accessible answer states, contrast measurements, test-count reconciliation, and [visual evidence](docs/revo-008r1-1-media/README.md).

The [REVO-009A Industry 2.0 readiness audit](docs/REVO-009A.md) records the I.1 architecture boundary, visual review, R.2 dependency decision, proposed 2.0 learning interactions, implementation backlog, and school-readiness gates.

The [REVO-009B.1 implementation report](docs/REVO-009B1.md) covers the Industry 2.0 briefing, interactive factory, independent save data, test results, and screenshots.

The [REVO-009B.2 report](docs/REVO-009B2.md) covers the Industry 2.0 assembly activity, concept checks, and save migration.

The [REVO-009B.2.1 cross-era audit](docs/REVO-009B2-1.md) describes shared navigation, independent resumes and resets, and the browser comparisons.

The [REVO-009B.3 experiment report](docs/REVO-009B3.md) explains the conveyor model, observation rules, save migration, and browser evidence.

Verifikasi lanjutan 29 November 2026: [128 kasus browser PASS dan perbaikan 19 kegagalan QA65](docs/REVO-009B1-QA19-fixes.md).

Implementasi lanjutan 30 November 2026: [Reflection, assessment, V4 dan Completed](docs/REVO-009B4BC-IMPLEMENTATION.md), [155 unit/158 browser beserta riwayat failure dan rerun](docs/REVO-009B4BC-REGRESSION-REPORT.md), [review guru](docs/REVO-009B4BC-TEACHER-REVIEW.md), [peta bukti laporan/publikasi](docs/REVO-PUBLICATION-EVIDENCE-MAP.md).

## Git checkpoint and next account

Industry 3.0 has been finalized on `fix/revo-industry-3-finalization` (from `feat/revo-industry-3` checkpoint `9736561`): the menu pager fix, briefing retry label, and a full regression gate — 194 unit PASS, 181 browser PASS (158 baseline + 23 industry 3.0), typecheck/lint/build PASS, production audit 0. Read the [finalization report](docs/REVO-009C-FINALIZATION-REPORT.md), [actual test results](docs/REVO-TEST-RESULTS.md), [checkpoint](docs/REVO-CHECKPOINT.md), [demo guide](docs/REVO-009C-USER-GUIDE.md), and [current handoff](docs/REVO-CODEX-HANDOFF-FINAL.txt). Pull request #2 and the finalization pull request are open for review; nothing has been merged or deployed. The paragraph below describes the earlier published 2.0 checkpoint.

The implementation code is recorded in c572273ba7e1559805b0bff863b1623ba9c5aef8 on `feat/revo-industry-2-complete`. The branch has been pushed manually and [pull request #1](https://github.com/hoesnial/REVO-LAB/pull/1) is open for review. Use the latest head of that branch for the documentation refresh. The PR has not been merged or deployed. Read the [checkpoint](docs/REVO-GIT-CHECKPOINT.md), [next task](docs/REVO-NEXT-TASK.md), [handoff prompt](docs/REVO-CODEX-HANDOFF-FINAL.txt), and [local artifact index](docs/REVO-ARCHIVED-ARTIFACTS.md). Historical reports retain their original execution dates and limitations.
