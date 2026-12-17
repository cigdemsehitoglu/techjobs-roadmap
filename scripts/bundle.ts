// Writes dist/roadmaps.json, the file the website and techjobs.vn read.
//   node scripts/bundle.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { buildBundle, serializeBundle } from "./lib/bundle.ts";
import { paths } from "./lib/content.ts";

const bundle = buildBundle();
mkdirSync(dirname(paths.bundle), { recursive: true });
const text = serializeBundle(bundle);
writeFileSync(paths.bundle, text);
const topics = bundle.roadmaps.reduce((n, r) => n + r.sections.reduce((m, s) => m + s.topics.length, 0), 0);
console.log(
  `dist/roadmaps.json: ${bundle.roadmaps.length} roadmaps, ${topics} topic nodes, ` +
    `${Object.keys(bundle.topics).length} topics, ${(text.length / 1024).toFixed(0)} KB`,
);
