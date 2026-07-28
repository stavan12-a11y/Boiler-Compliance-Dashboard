# Boiler Inspection Management System

A tool for maintenance teams to keep track of industrial boilers and their
regular safety inspections.

## Features

- **Fleet grid** — every boiler is a card showing name, type, capacity,
  location, a colour-coded status accent, and inspection workflow progress.
- **Detail view** — technical specs, editable in place, active inspection
  workflow, and archived inspection history.
- **Inspection workflow** — record date, notes, and pass/fail with a five-step
  compliance workflow for passed inspections.
- **Right sidebar** — inspection schedule (overdue / due soon) and boilers
  needing repairs.
- **Summary cards** — fleet compliance KPIs across all boilers.
- **Change history** — audit trail of edits with before → after values.
- **CSV export** — per-boiler and fleet-wide data export.
- **Reset** — restore the demo data set at any time.

## Tech stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- Neon Postgres + Vercel serverless API (optional cloud mode)

## Getting started

```bash
npm install
npm run dev      # start the dev server
npm run build    # type-check and build for production
npm run preview  # preview the production build
```

## Login & cloud sync

The app supports two modes, selected automatically from environment variables:

### Cloud mode (shared team data)

Set `VITE_CLOUD_MODE=true` plus server env vars on Vercel (`DATABASE_URL`,
`TEAM_USERNAME`, `TEAM_PASSWORD`, `AUTH_SECRET`). Everyone who signs in sees
the same fleet data; edits sync every ~20 seconds between users. See
**[docs/NEON_SETUP.md](docs/NEON_SETUP.md)** for step-by-step setup.

### Quick start: Neon cloud setup

Follow **[docs/NEON_SETUP.md](docs/NEON_SETUP.md)** — create a Neon account, run
`neon/schema.sql`, paste env vars into Vercel, redeploy.

### Local mode (default, no backend)

Without cloud mode the app runs entirely in the browser:

- A single static login gates the app — defaults `admin` / `boiler-2026`
  (override with `VITE_APP_USERNAME` / `VITE_APP_PASSWORD`).
- Data persists per-browser to `localStorage`. Use the **Reset** button in the
  header to reload the bundled demo fleet.

## Deploy on Vercel

1. Connect this repo to Vercel.
2. Set environment variables (Production):
   - `VITE_CLOUD_MODE` = `true`
   - `DATABASE_URL`, `TEAM_USERNAME`, `TEAM_PASSWORD`, `AUTH_SECRET` (see
     [docs/NEON_SETUP.md](docs/NEON_SETUP.md))
   - Or for local-only testing: `VITE_APP_USERNAME` and `VITE_APP_PASSWORD`
3. Deploy — `vercel.json` configures API routes and SPA rewrites.
