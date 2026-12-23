// Rebuilds the bundle from the live jobs database and installs it where techjobs.vn reads it.

import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { hostname } from "node:os";
import type { DatabaseSync } from "node:sqlite";
import { buildBundle, serializeBundle } from "./bundle.ts";
import { findRole, loadEvidence, loadRoadmap, loadTaxonomy, writtenRoadmaps } from "./content.ts";
import { loadRoleJobs, snapshotDate } from "./db.ts";
import { roadmapEvidence } from "./evidence.ts";
import type { Bundle, RoadmapEvidence } from "./types.ts";

/** Topics the site cannot back with a quoted job, the same rule as `npm run validate`. */
export function unquotedTopics(evidence: RoadmapEvidence): string[] {
  return Object.entries(evidence.topics)
    .filter(([, topic]) => !topic.citations.some((c) => c.quote))
    .map(([id]) => id);
}

/**
 * Per roadmap, the fresh evidence, or the committed one when today's jobs leave a topic without a
 * quote. Throws when over half fall back: that is a broken database, not a quiet market.
 */
export function pickEvidence(
  fresh: Map<string, RoadmapEvidence>,
  committed: (slug: string) => RoadmapEvidence | null,
): { evidence: Map<string, RoadmapEvidence>; kept: Map<string, string[]> } {
  const evidence = new Map<string, RoadmapEvidence>();
  const kept = new Map<string, string[]>();
  for (const [slug, candidate] of fresh) {
    const missing = unquotedTopics(candidate);
    const fallback = missing.length ? committed(slug) : null;
    if (missing.length && !fallback) throw new Error(`${slug}: no quoted job for ${missing.join(", ")}, and no committed evidence`);
    if (fallback) kept.set(slug, missing);
    evidence.set(slug, fallback ?? candidate);
  }
  if (kept.size * 2 > fresh.size) {
    throw new Error(`${kept.size} of ${fresh.size} roadmaps have topics no open job backs; is the jobs database complete?`);
  }
  return { evidence, kept };
}

export function refreshBundle(db: DatabaseSync): { bundle: Bundle; kept: Map<string, string[]> } {
  const taxonomy = loadTaxonomy();
  const date = snapshotDate(db);
  const fresh = new Map(
    writtenRoadmaps().map((slug) => [
      slug,
      roadmapEvidence(loadRoadmap(slug), loadRoleJobs(db, findRole(slug).role_buckets), taxonomy, date),
    ]),
  );
  const { evidence, kept } = pickEvidence(fresh, loadEvidence);
  return { bundle: buildBundle((slug) => evidence.get(slug) ?? null), kept };
}

function installedSchema(path: string): number | null {
  try {
    const version = (JSON.parse(readFileSync(path, "utf8")) as Partial<Bundle> | null)?.schema_version;
    return typeof version === "number" ? version : null;
  } catch {
    return null; // Unreadable: replacing it is the repair.
  }
}

/**
 * Writes the bundle beside `target` and renames it, so the site never reads half a file. The file
 * already there tells which schema the deployed site reads (its pods install their own copy when
 * they start), so a bundle of another version is refused until the site is deployed.
 */
export function installBundle(bundle: Bundle, target: string): "updated" | "unchanged" {
  const text = serializeBundle(bundle);
  if (existsSync(target)) {
    const live = installedSchema(target);
    if (live !== null && live !== bundle.schema_version) {
      throw new Error(`the site reads schema_version ${live}, this bundle is ${bundle.schema_version}: deploy job-hub first`);
    }
    if (readFileSync(target, "utf8") === text) return "unchanged";
  }
  const tmp = `${target}.${hostname()}.${process.pid}.new`;
  try {
    writeFileSync(tmp, text);
    renameSync(tmp, target);
  } finally {
    rmSync(tmp, { force: true });
  }
  return "updated";
}
