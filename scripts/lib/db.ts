// Reads open jobs from a techjobs.vn SQLite snapshot. Read-only; never writes.

import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { cityKey, parseJsonArray, seniorityBand } from "./normalize.ts";
import type { SeniorityBand } from "./types.ts";

export const SITE_URL = "https://techjobs.vn";

export interface JobRow {
  id: number;
  company_slug: string;
  company_name: string;
  external_id: string;
  title: string;
  apply_url: string | null;
  description: string;
  seen_at: string | null;
  role_bucket: string;
  seniority: SeniorityBand;
  city: string | null;
  must: string[];
  nice: string[];
}

export function jobUrl(companySlug: string, externalId: string): string {
  return `${SITE_URL}/companies/${companySlug}/jobs/${encodeURIComponent(externalId)}`;
}

export function openJobsDb(path: string): DatabaseSync {
  if (!existsSync(path)) throw new Error(`Jobs database not found: ${path}`);
  return new DatabaseSync(path, { readOnly: true });
}

// Open, still listed, and with a JD long enough to have been profiled.
const OPEN_JOB_FILTER = `j.closed_at IS NULL AND j.missing_since IS NULL AND COALESCE(p.insufficient_jd, '0') = '0'`;

interface RawRow {
  id: number;
  company_slug: string;
  company_name: string | null;
  external_id: string;
  title: string;
  apply_url: string | null;
  description: string | null;
  posted_at: string | null;
  first_seen_at: string | null;
  role_bucket: string | null;
  seniority: string | null;
  geo_city: string | null;
  skills_must_have: string | null;
  skills_nice_to_have: string | null;
}

/** Open jobs whose role_bucket is one of `roleBuckets`. */
export function loadRoleJobs(db: DatabaseSync, roleBuckets: string[]): JobRow[] {
  if (roleBuckets.length === 0) return [];
  const placeholders = roleBuckets.map(() => "?").join(", ");
  const rows = db
    .prepare(
      `SELECT j.id, j.company_slug, c.name AS company_name, j.external_id, j.title, j.apply_url,
              j.description, j.posted_at, j.first_seen_at,
              p.role_bucket, p.seniority, p.geo_city, p.skills_must_have, p.skills_nice_to_have
         FROM jobs j
         JOIN job_profiles p ON p.job_id = j.id
         LEFT JOIN companies c ON c.slug = j.company_slug
        WHERE ${OPEN_JOB_FILTER} AND p.role_bucket IN (${placeholders})
        ORDER BY j.id`,
    )
    .all(...roleBuckets) as unknown as RawRow[];
  return rows.map((row) => ({
    id: Number(row.id),
    company_slug: row.company_slug,
    company_name: row.company_name?.trim() || row.company_slug,
    external_id: row.external_id,
    title: row.title,
    apply_url: row.apply_url || null,
    description: row.description ?? "",
    seen_at: (row.posted_at || row.first_seen_at || "").slice(0, 10) || null,
    role_bucket: row.role_bucket ?? "",
    seniority: seniorityBand(row.seniority),
    city: cityKey(row.geo_city),
    must: parseJsonArray(row.skills_must_have),
    nice: parseJsonArray(row.skills_nice_to_have),
  }));
}

/** Date of the snapshot: the latest time any open job was seen. */
export function snapshotDate(db: DatabaseSync): string {
  const row = db.prepare(`SELECT MAX(last_seen_at) AS at FROM jobs WHERE closed_at IS NULL`).get() as
    | { at: string | null }
    | undefined;
  return (row?.at ?? new Date().toISOString()).slice(0, 10);
}
