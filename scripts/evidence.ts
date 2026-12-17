// Regenerates evidence/<slug>.json for written roadmaps from a jobs snapshot.
//   node scripts/evidence.ts --db path/to/job-hub.db [--role backend]

import { mkdirSync, writeFileSync } from "node:fs";
import { dbPath, parseArgs } from "./lib/args.ts";
import { evidencePath, findRole, loadRoadmap, loadTaxonomy, paths, writtenRoadmaps } from "./lib/content.ts";
import { loadRoleJobs, openJobsDb, snapshotDate } from "./lib/db.ts";
import { roadmapEvidence } from "./lib/evidence.ts";

const args = parseArgs(process.argv.slice(2));
const only = typeof args.role === "string" ? [args.role] : writtenRoadmaps();
const taxonomy = loadTaxonomy();
const db = openJobsDb(dbPath(args));
const date = snapshotDate(db);
mkdirSync(paths.evidence, { recursive: true });

for (const slug of only) {
  const role = findRole(slug);
  const roadmap = loadRoadmap(slug);
  const jobs = loadRoleJobs(db, role.role_buckets);
  const evidence = roadmapEvidence(roadmap, jobs, taxonomy, date);
  writeFileSync(evidencePath(slug), JSON.stringify(evidence, null, 2) + "\n");
  const topics = Object.values(evidence.topics);
  const uncited = Object.entries(evidence.topics).filter(([, t]) => t.citations.length === 0).map(([id]) => id);
  const quoted = topics.filter((t) => t.citations.some((c) => c.quote)).length;
  console.log(
    `${slug}: ${evidence.open_jobs} jobs, ${evidence.companies} companies, ${topics.length} topics, ` +
      `${quoted} with a quote` + (uncited.length ? `, UNCITED: ${uncited.join(", ")}` : ""),
  );
}
db.close();
