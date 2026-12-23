// Daily job on the techjobs.vn cluster: evidence from the live jobs, bundled and installed for the site.
//   node scripts/refresh.ts --db /data/job-hub.db --out /data/roadmaps.json
// Leaves evidence/ and dist/ alone. On any error the installed bundle stays as it is.

import { dbPath, parseArgs, requireString } from "./lib/args.ts";
import { openJobsDb } from "./lib/db.ts";
import { installBundle, refreshBundle } from "./lib/refresh.ts";

const args = parseArgs(process.argv.slice(2));
const out = requireString(args, "out", "Pass where the site reads the bundle.");
const db = openJobsDb(dbPath(args));
const { bundle, kept } = refreshBundle(db);
db.close();
for (const [slug, topics] of kept) console.warn(`${slug}: kept the committed evidence, no quoted open job for ${topics.join(", ")}`);
const result = installBundle(bundle, out);
console.log(`${out}: ${result}, ${bundle.roadmaps.length} roadmaps (${kept.size} on committed evidence), snapshot ${bundle.snapshot_date}`);
