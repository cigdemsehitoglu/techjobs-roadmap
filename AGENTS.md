# AGENTS.md — techjobs-roadmap

Career roadmaps for tech jobs in Vietnam. Every topic is backed by job postings from a techjobs.vn SQLite snapshot.

## Boundaries

- This repository stands alone. It must not import code from the techjobs.vn app (`job-hub`). The only input from it is a SQLite file passed with `--db`, opened read-only.
- techjobs.vn reads the bundle built here. A daily CronJob on its cluster (`deploy/`, `scripts/refresh.ts`) rebuilds it from the live jobs and writes it to the shared volume; it never touches `evidence/` or `dist/`. Its last tiers come from the bundle already on the volume, so levels stay steady from day to day. It fails, and the site keeps the last bundle, when over half the roles suddenly lost most of their jobs, open jobs, skill mentions or quotes. If you checked the drop is real (say, a rule that counts fewer jobs), run it once with `kubectl -n job-hub create job --from=cronjob/techjobs-roadmap-refresh roadmap-refresh-accept --dry-run=client -o yaml | kubectl set env --local -f - REFRESH_ACCEPT_DROP=1 -o yaml | kubectl create -f -`. After changing roadmaps, topics, taxonomy or scripts, run `deploy/deploy.sh`. job-hub also ships a copy of `dist/roadmaps.json` for its first start.
- Keep `schema_version` in `scripts/lib/types.ts` in step when the bundle shape changes. After a change, deploy job-hub first, then this job: it refuses to install a version the site does not read.
- Never commit a database file.

## Workflow for a roadmap

1. `npm run propose -- --db <db> --role <slug>`: read what the role's jobs ask for.
2. Write `roadmaps/<slug>/roadmap.json`, its intros, and any new topics under `topics/`.
3. `npm run evidence -- --db <db> --role <slug>`, then `npm run bundle`, then `npm run validate`.
4. `npm run check-links`.

Pull requests leave `dist/` out: CI builds it fresh and `.github/workflows/bundle.yml` commits it on `main`. The README figures and `docs/images/` are snapshots; redraw a diagram with `npm run diagram -- --role <slug>`.

A role techjobs.vn has no `role_bucket` for takes its jobs by title: `title_terms` in `roles.json`. When Vietnam has too few of them, `abroad/<slug>.json` adds jobs from employers' public job boards (Greenhouse, Lever, Ashby), one per company and title. Skills are taxonomy slugs and every quote is copied from the ad. Nothing refreshes the file: 90 days after `collected_at` its jobs stop counting and the roadmap may drop off the site, so collect it again before then.

Resource links must be real pages you have checked; never guess a URL.

## Checks

`npm test` (node:test, no dependencies) and `npm run validate`. The site (Next.js, static export to `site-dist/`): `npm install && npm run lint && npm run build`.

## Site

- `src/app/(vi)` and `src/app/(en)/en` are two root layouts, so each page's `<html lang>` is right in the static HTML. Both use the helpers in `src/lib/pages.tsx`.
- `src/lib/data.ts` imports the whole bundle: import it from server components only. Client components (`"use client"`) take what they need as props and may import only types from it.
- Styling is Tailwind v4 with the techjobs.vn tokens (`--background`, `--foreground`, `--cta`, …) copied from job-hub's `app/globals.css` into `src/app/globals.css`; dark mode is the `.dark` class: the visitor's choice, else the system setting (`src/lib/theme-script.ts` sets it before paint). Use the tokens, not raw colours, and `cn()` from `src/lib/utils.ts` to merge classes.
- Layout, wording and icons (`lucide-react`) follow job-hub's `/roadmaps` pages (`components/roadmaps/`), copied, not imported. There are no accounts here: saved roadmaps, topic marks and the theme live in localStorage through `src/lib/store.ts`.
