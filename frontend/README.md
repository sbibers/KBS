# KBS Frontend

React 19 + TypeScript + Vite SPA for the KBS public website and admin dashboard.

See the [root README](../README.md) for setup, environment variables, Docker usage, and deployment.

## Commands

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # typecheck + production build
npm run lint     # oxlint
npm run preview  # preview production build locally
```

## Dev utilities

- `scripts/check-unused.mjs` — scans `src/` for files with no importers (run with `node scripts/check-unused.mjs`).
