// Fails when a roadmap topic lacks content, citations, or the bundle is stale.
//   node scripts/validate.ts

import { validateRepository } from "./lib/validate.ts";

const { errors, warnings } = validateRepository();
for (const w of warnings) console.warn(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
if (errors.length) {
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log("All roadmaps valid.");
