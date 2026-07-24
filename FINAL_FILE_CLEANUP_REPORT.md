# KBS Final File Cleanup Report

_Generated: 2026-07-24 — pre-client-demonstration repository cleanup_

---

## Summary

| Category | KEEP | REMOVE |
|---|---|---|
| Markdown files | 6 | 1 |
| Images / media (public assets) | 16 | 0 |
| Logo assets (`src/assets/images/`) | 4 | 0 |
| Backend uploads (`backend/uploads/images/`) | 0 | 19 (all test data) |
| Root `node_modules/` (orphan playwright) | — | remove directory |
| Build artifacts (`dist/`) | locally only | already gitignored |
| Empty directories | — | 1 (`.codex/`) |

---

## 1. Markdown Files

### KEEP

| File | Reason | Confidence |
|---|---|---|
| `README.md` | Primary project documentation: stack, setup, env vars, deployment commands, API overview, database. Cross-linked from `docker-compose.prod.yml`. | 100% |
| `DEPLOYMENT.md` | Step-by-step production deployment runbook: DNS, Cloudflare SSL, certificate generation, Docker Compose commands, health verification, firewall, backup, maintenance. Cross-linked from `README.md`. | 100% |
| `SECURITY_AUDIT.md` | Security pre-launch checklist: secret rotation, port exposure audit, live security findings (rate-limiter fix, CORS policy). Cross-linked from `README.md` ("Review SECURITY_AUDIT.md before launch"). | 100% |
| `PRODUCTION_SECRETS_CHECKLIST.md` | Deployment secret-generation and policy guide: Docker env values, JWT/password generation, upload storage alignment, admin provisioning steps. | 100% |
| `frontend/README.md` | Compact frontend-specific commands reference (dev, build, lint, preview) and note about `check-unused.mjs`. | 100% |
| `nginx/certs/README.md` | Explains the purpose of `nginx/certs/`, what files belong there, and how to generate them via Cloudflare. Critical since directory ships empty and operators must populate it. | 100% |

### REMOVE

| File | Reason | Action | Confidence |
|---|---|---|---|
| `PHASE4_AUDIT.md` | Historical development audit notes from a single code-cleanup pass. Findings are either already acted upon (CSS vars removed) or documented elsewhere (README.md, SECURITY_AUDIT.md). Not referenced by any other file. Zero operational value post-phase. | DELETE | 100% |

---

## 2. Images and Media Assets

### `frontend/public/assets/images/` — ALL 14 KEEP

All 14 placeholder JPEGs are **actively used**. Every one is registered in `frontend/src/utils/placeholders.ts` and rendered by pages/components (Hero, ApproachSection, CaseStudiesSection, GoalSection, FinalCtaSection, ServicesPage, NewsPage, ProjectsPage, ContactPage, CareersPage). They are intentional swappable brand placeholders.

| File | Placeholder Key | Action |
|---|---|---|
| `approach-placeholder.jpg` | `placeholders.approach` | KEEP |
| `careers-culture-placeholder.jpg` | `placeholders.careersCulture` | KEEP |
| `careers-placeholder.jpg` | `placeholders.careersHero` | KEEP |
| `case-study-accounting-placeholder.jpg` | `placeholders.caseStudyAccounting` | KEEP |
| `case-study-programming-placeholder.jpg` | `placeholders.caseStudyProgramming` | KEEP |
| `case-study-tax-placeholder.jpg` | `placeholders.caseStudyTax` | KEEP |
| `contact-placeholder.jpg` | `placeholders.contactHero` | KEEP |
| `cta-placeholder.jpg` | `placeholders.cta` | KEEP |
| `goal-placeholder.jpg` | `placeholders.goal` | KEEP |
| `news-featured-placeholder.jpg` | `placeholders.newsFeatured` | KEEP |
| `news-placeholder.jpg` | `placeholders.newsHero` | KEEP |
| `projects-placeholder.jpg` | `placeholders.projectsHero` | KEEP |
| `services-cta-placeholder.jpg` | `placeholders.servicesCta` | KEEP |
| `services-placeholder.jpg` | `placeholders.servicesHero` | KEEP |

### `frontend/public/assets/videos/` — KEEP

| File | Reason | Action |
|---|---|---|
| `hero-placeholder.mp4` (59 MB) | Referenced via `placeholders.hero` and rendered by `Hero.tsx`. Intentional demo content per `placeholders.ts` comment. | KEEP |

### `frontend/public/` root — KEEP

| File | Reason | Action |
|---|---|---|
| `favicon.png` | Referenced in `frontend/index.html` (`/favicon.png`). | KEEP |
| `apple-touch-icon.png` | Referenced in `frontend/index.html` (`/apple-touch-icon.png`). | KEEP |

### `frontend/src/assets/images/` — ALL 4 KEEP

| File | Reason | Action |
|---|---|---|
| `logo.png` | Imported in `Logo.tsx` as PNG fallback for the full logo. | KEEP |
| `logo.webp` | Imported in `Logo.tsx` as WebP version of the full logo. | KEEP |
| `logo_mark.png` | Imported in `Logo.tsx` as PNG fallback for the logo mark. | KEEP |
| `logo_mark.webp` | Imported in `Logo.tsx` as WebP version of the logo mark. | KEEP |

---

## 3. Backend Uploads (`backend/uploads/images/`)

`backend/uploads/` is gitignored (`.gitignore` line 27). These files are **not committed** to git. All 19 files present are development test artifacts:

| Files | Content | Action | Confidence |
|---|---|---|---|
| 16 x `*.png` (14 bytes each) | Literal text `fake-png-bytes` — dummy stubs from test runs in `backend/tests/` | DELETE all 16 | 100% |
| `4f5034d3-....jpg` (7,234 bytes) | Cartoon penguin test image — clearly a dev test upload | DELETE | 100% |
| `a020ea06-....jpg` (7,234 bytes) | Duplicate cartoon penguin (identical byte size) — dev test upload | DELETE | 100% |
| `c9945d6d-....jpg` (52,079 bytes) | Abstract/metallic figure photo — dev demo session test upload | DELETE | 100% |

> Since `backend/uploads/` is gitignored, deleting these files has no effect on the git index. On a production server, the uploads directory is populated from the Docker named volume, not from source.

---

## 4. Root `node_modules/` (Orphaned Playwright Install)

| Path | Reason | Action | Confidence |
|---|---|---|---|
| `node_modules/` (root) | Contains only `playwright@1.61.1` + `playwright-core@1.61.1`. There is **no root `package.json`** in the KBS repository. Playwright is not referenced in the codebase, CI, or any script. Already gitignored. Orphaned from a one-off dev `npm install`. | DELETE entire directory | 100% |

---

## 5. Empty Directory

| Path | Reason | Action | Confidence |
|---|---|---|---|
| `.codex/` | Empty — zero files. Not referenced anywhere. Leftover from an AI-assisted dev session. | DELETE | 100% |

---

## 6. Build Artifacts (`dist/`) — KEEP LOCALLY

Both `backend/dist/` and `frontend/dist/` are gitignored and present locally from a prior build.

- Not deleted: they are useful for local testing (`npm run preview`, seeding via `node dist/scripts/seedAdmin.js`)
- Docker regenerates them from scratch on every deployment
- Removing has no impact on the committed repository

**Action: KEEP locally, already excluded from git.**

---

## Deletion List — 100% Confidence

| # | File / Path | Type | Reason |
|---|---|---|---|
| 1 | `PHASE4_AUDIT.md` | Markdown | Historical dev-phase audit, unreferenced, no operational value |
| 2 | `backend/uploads/images/0f27e78f-d9ef-40d3-a844-ad6ea33f3ed4.png` | Fake stub | `fake-png-bytes` test file |
| 3 | `backend/uploads/images/24a40855-a05d-408d-a701-2727f85c0194.png` | Fake stub | `fake-png-bytes` test file |
| 4 | `backend/uploads/images/2b6bca01-1d9f-4b5b-b706-fb5e089f05c7.png` | Fake stub | `fake-png-bytes` test file |
| 5 | `backend/uploads/images/4accbe1d-df80-4fce-b946-c4427cd6b534.png` | Fake stub | `fake-png-bytes` test file |
| 6 | `backend/uploads/images/5ab70fce-e2d3-40d0-9df6-720befe17e15.png` | Fake stub | `fake-png-bytes` test file |
| 7 | `backend/uploads/images/6c85b29e-b820-4720-b537-d8bfafd9829f.png` | Fake stub | `fake-png-bytes` test file |
| 8 | `backend/uploads/images/8ab198ef-e720-456c-83da-582b7da9b205.png` | Fake stub | `fake-png-bytes` test file |
| 9 | `backend/uploads/images/a833d527-8526-4590-8dde-314754915098.png` | Fake stub | `fake-png-bytes` test file |
| 10 | `backend/uploads/images/b3306dec-bfdb-45bd-89ae-c7bc963e69a7.png` | Fake stub | `fake-png-bytes` test file |
| 11 | `backend/uploads/images/b8c82ff2-5425-4fd5-95a8-8ee51eb614c2.png` | Fake stub | `fake-png-bytes` test file |
| 12 | `backend/uploads/images/c51b4732-95e9-445a-b74a-f52b8dcd26a8.png` | Fake stub | `fake-png-bytes` test file |
| 13 | `backend/uploads/images/c8cd9c1f-328a-4b53-a6b6-10df1f4d8cab.png` | Fake stub | `fake-png-bytes` test file |
| 14 | `backend/uploads/images/cec05482-68e6-42e3-88a2-7b8e7d96916c.png` | Fake stub | `fake-png-bytes` test file |
| 15 | `backend/uploads/images/e5c5b673-6aeb-4cee-90b6-0f99532cf019.png` | Fake stub | `fake-png-bytes` test file |
| 16 | `backend/uploads/images/e654950f-c2f8-46bd-82a8-665bf568dfdc.png` | Fake stub | `fake-png-bytes` test file |
| 17 | `backend/uploads/images/ee9b2c65-fac7-486d-bde5-17f4abfde4e8.png` | Fake stub | `fake-png-bytes` test file |
| 18 | `backend/uploads/images/4f5034d3-a6f6-4290-b03a-5ed65054a7e1.jpg` | Test image | Cartoon penguin dev upload |
| 19 | `backend/uploads/images/a020ea06-e88a-44ea-a1c3-15e64b2185fc.jpg` | Test image | Duplicate cartoon penguin dev upload |
| 20 | `backend/uploads/images/c9945d6d-1e72-4a46-951d-31d1e2abd61d.jpg` | Test image | Dev demo session test upload |
| 21 | `node_modules/` (root, entire) | Orphaned install | No root `package.json`; playwright unused; gitignored |
| 22 | `.codex/` (empty dir) | Empty artifact | Empty, unreferenced, AI dev session leftover |
