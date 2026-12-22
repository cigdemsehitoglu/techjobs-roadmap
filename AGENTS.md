# AGENTS.md — techjobs-roadmap

Career roadmaps for tech jobs in Vietnam. Every topic is backed by job postings from a techjobs.vn SQLite snapshot.

## Boundaries

- This repository stands alone. It must not import code from the techjobs.vn app (`job-hub`). The only input from it is a SQLite file passed with `--db`, opened read-only.
- techjobs.vn consumes `dist/roadmaps.json` from here. Keep `schema_version` in `scripts/lib/types.ts` in step when the bundle shape changes.
- Never commit a database file.

## Workflow for a roadmap

1. `npm run propose -- --db <db> --role <slug>`: read what the role's jobs ask for.
2. Write `roadmaps/<slug>/roadmap.json`, its intros, and any new topics under `topics/`.
3. `npm run evidence -- --db <db> --role <slug>`, then `npm run bundle`, then `npm run validate`.
4. `npm run check-links`.

Resource links must be real pages you have checked; never guess a URL.

## Checks

`npm test` (node:test, no dependencies) and `npm run validate`. The site: `npm install && npm run build`.
