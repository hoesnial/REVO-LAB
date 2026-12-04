# REVO — Jelajah Revolusi Industri

REVO is a fullscreen educational game about four Industrial Revolutions. Explore and assemble steam, electricity, local automation, and connected Smart Factory systems, then compare experimental observations and reflect on each era.

This repository contains the REVO application only.

## Requirements

- Node.js 22.12 or newer
- npm

For the optional UTS 2 security portal, use **Node.js 24** (built-in SQLite), OpenSSL, and the isolated HTTPS lab described below. The public learning game does not require an identity provider or database.

## Run locally

```bash
npm ci
npm run dev
```

Open [the main menu](http://127.0.0.1:3000/revo-lab) and choose any of the four eras. Each era has its own stage prerequisites and browser save. The [release review](docs/REVO-010-RELEASE-REVIEW.md) lists the integration, evidence, and production-build commands.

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

## UTS 2 academic security lab

```bash
npm run security:setup
npm run security:lab
```

Open [Portal Kelas](https://localhost:3001/revo-lab/classroom). Generated dummy credentials and CA stay in ignored `.local/uts2`; configure browser trust for this local CA according to your device policy. No real student data is required. Stop the lab before running the normal HTTP server on the same port. Browser saves are separate per HTTP/HTTPS origin; existing game saves are not migrated or removed.

The portal adds server-enforced student ownership, teacher cohort/industry access, admin assignment, auditor monitoring, OIDC Code+PKCE, encrypted notes and an integrity-checked audit chain. It does not turn client-side game scores into certified grades. See [UTS 2 final report](docs/uts2/UTS2_FINAL_REPORT.md), [setup and identity flow](docs/uts2/OAUTH2_OIDC_IMPLEMENTATION.md), and [test evidence](docs/uts2/SECURITY_TEST_REPORT.md). External peer exercises, video and remote CI are pending until actually performed.

In Windows PowerShell, use `npm.cmd` when forwarding command-line options:

```powershell
npm.cmd run start -- --port 3001
# In another terminal:
npm.cmd run test:e2e
```

## Learning flow

Menu → Era selection → learning objectives / Industry 1.0 briefing → five-part exploration → 3D assembly and knowledge checks → safe steam-engine observations (motion, output, and transmission) → historical reflection → learning summary.

Industry 2.0 supports briefing, seven-part exploration, five assembly connections and three concept checks, followed by a conveyor experiment with four recorded observations. Reflection offers four observation-based draft questions, feedback, retries and a guarded learning summary. Industry 2.0 uses an independent V4 save with legacy migration. Industry 3.0 adds an automation cell — a PLC/sensor/actuator sorting model with a robot, CNC and local PLC control. Industry 4.0 builds on that line with simulated telemetry, a monitoring dashboard, condition alerts, operator decisions, and six experiments comparing live equipment with the last valid dashboard snapshot. All four eras are available from the menu; open Industri 4.0 at `/revo-lab/industry-4`. The learning material is pending teacher validation. See the [Industri 4.0 guide](docs/industry-4/USER-GUIDE.md).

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

The integration worktree includes the Industry 3.0 checkpoint `5fcc7ef` and Industry 4.0 polish `f737c92` through merge `e64cf6d`. See the [REVO-010 release review](docs/REVO-010-RELEASE-REVIEW.md). The [Industry 3.0 finalization report](docs/REVO-009C-FINALIZATION-REPORT.md) and [Industry 4.0 polish report](docs/industry-4/REVO-009D.1-FINAL.md) document the earlier branch checks.

The implementation code is recorded in c572273ba7e1559805b0bff863b1623ba9c5aef8 on `feat/revo-industry-2-complete`. The branch has been pushed manually and [pull request #1](https://github.com/hoesnial/REVO-LAB/pull/1) is open for review. Use the latest head of that branch for the documentation refresh. The PR has not been merged or deployed. Read the [checkpoint](docs/REVO-GIT-CHECKPOINT.md), [next task](docs/REVO-NEXT-TASK.md), [handoff prompt](docs/REVO-CODEX-HANDOFF-FINAL.txt), and [local artifact index](docs/REVO-ARCHIVED-ARTIFACTS.md). Historical reports retain their original execution dates and limitations.
