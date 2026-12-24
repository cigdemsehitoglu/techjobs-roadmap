// Daily job on the techjobs.vn cluster: evidence from the live jobs, bundled and installed for the site.
//   node scripts/refresh.ts --db /data/job-hub.db --out /data/roadmaps.json
// REFRESH_ACCEPT_DROP=1 takes the new numbers even when most roles lost most of their jobs.
// Leaves evidence/ and dist/ alone. On any error the installed bundle stays as it is.

import { dbPath, parseArgs, requireString } from "./lib/args.ts";
import { loadAbroad, writtenRoadmaps } from "./lib/content.ts";
import { abroadExpiry, openJobsDb } from "./lib/db.ts";
import { installBundle, installedBundle, refreshBundle } from "./lib/refresh.ts";

const args = parseArgs(process.argv.slice(2));
const out = requireString(args, "out", "Pass where the site reads the bundle.");
const db = openJobsDb(dbPath(args));
const { bundle, kept } = refreshBundle(db, installedBundle(out), {
  acceptDrop: process.env.REFRESH_ACCEPT_DROP === "1",
});
db.close();
for (const [slug, drop] of kept) console.warn(`${slug}: kept the last numbers, sudden drop of ${drop}`);
for (const slug of writtenRoadmaps()) {
  const expiry = abroadExpiry(slug, loadAbroad(slug), bundle.snapshot_date);
  if (expiry) console.warn(expiry);
}
const result = installBundle(bundle, out);
console.log(`${out}: ${result}, ${bundle.roadmaps.length} roadmaps (${kept.size} on their last numbers), snapshot ${bundle.snapshot_date}`);
