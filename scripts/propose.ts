// What do jobs in a role ask for? Prints skill demand to help draft a roadmap.
//   node scripts/propose.ts --db path/to/job-hub.db --role backend [--top 80] [--json]

import { existsSync } from "node:fs";
import { dbPath, parseArgs, requireString } from "./lib/args.ts";
import { findRole, loadAbroad, loadTaxonomy, paths } from "./lib/content.ts";
import { loadRoadmapJobs, openJobsDb, snapshotDate } from "./lib/db.ts";
import { tierFor } from "./lib/evidence.ts";
import { Taxonomy } from "./lib/taxonomy.ts";

const args = parseArgs(process.argv.slice(2));
const role = findRole(requireString(args, "role", "Use a slug from roles.json."));
const top = Number(args.top ?? 80);
const taxonomy = existsSync(paths.taxonomy) ? loadTaxonomy() : new Taxonomy({ skills: {} });

const db = openJobsDb(dbPath(args));
const jobs = loadRoadmapJobs(db, role, loadAbroad(role.slug), snapshotDate(db));
db.close();

interface Row {
  skill: string;
  known: boolean;
  must: number;
  nice: number;
  senior: number;
  junior: number;
}
const rows = new Map<string, Row>();
for (const job of jobs) {
  const seen = new Map<string, "must" | "nice">();
  for (const s of job.must) seen.set(taxonomy.canonical(s), "must");
  for (const s of job.nice) {
    const key = taxonomy.canonical(s);
    if (!seen.has(key)) seen.set(key, "nice");
  }
  for (const [skill, kind] of seen) {
    let row = rows.get(skill);
    if (!row) {
      row = { skill, known: taxonomy.has(skill), must: 0, nice: 0, senior: 0, junior: 0 };
      rows.set(skill, row);
    }
    row[kind]++;
    if (job.seniority === "senior" || job.seniority === "lead_plus") row.senior++;
    if (job.seniority === "intern_fresher" || job.seniority === "junior") row.junior++;
  }
}
const ranked = [...rows.values()].sort((a, b) => b.must + b.nice - (a.must + a.nice) || b.must - a.must).slice(0, top);
const total = jobs.length || 1;

if (args.json) {
  console.log(JSON.stringify({ role: role.slug, jobs: jobs.length, open_jobs: jobs.filter((j) => j.open).length, skills: ranked }, null, 2));
} else {
  console.log(`${role.slug}: ${jobs.length} jobs in the window, ${jobs.filter((j) => j.open).length} open (${(role.title_terms ?? role.role_buckets).join(", ")})\n`);
  console.log("skill".padEnd(34) + "must  nice  must%  any%  tier         jr+  sr+  taxonomy");
  for (const r of ranked) {
    const pm = r.must / total;
    const pa = (r.must + r.nice) / total;
    console.log(
      r.skill.padEnd(34) +
        String(r.must).padStart(4) +
        String(r.nice).padStart(6) +
        `${(pm * 100).toFixed(0)}%`.padStart(7) +
        `${(pa * 100).toFixed(0)}%`.padStart(6) +
        "  " +
        tierFor(pm, pa).padEnd(12) +
        String(r.junior).padStart(4) +
        String(r.senior).padStart(5) +
        (r.known ? "  ✓" : "  —"),
    );
  }
}
