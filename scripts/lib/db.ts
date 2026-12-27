// Reads jobs from a techjobs.vn SQLite snapshot. Read-only; never writes.

import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { ABROAD_WARN_DAYS, ABROAD_WINDOW_DAYS, DEMAND_WINDOW_DAYS, JOB_BOARD_HOSTS, STALE_AFTER_DAYS } from "./config.ts";
import { cityKey, parseJsonArray, seniorityBand } from "./normalize.ts";
import { termPattern } from "./quote.ts";
import type { AbroadFile, RoleDef, SeniorityBand } from "./types.ts";

export const SITE_URL = "https://techjobs.vn";

export interface JobRow {
  id: number;
  company_slug: string;
  company_name: string;
  external_id: string;
  title: string;
  apply_url: string | null;
  /** Read from the database on each use: the text of a year of jobs does not fit the daily job's memory. */
  description: string;
  seen_at: string | null;
  /** Still open and still listed. A closed job counts as demand and is cited after the open ones. */
  open: boolean;
  first_seen_at: string;
  role_bucket: string;
  seniority: SeniorityBand;
  city: string | null;
  must: string[];
  nice: string[];
  /** Set on jobs outside Vietnam: the ad's line per skill, in place of a description. */
  quotes?: Record<string, string>;
}

export function jobUrl(companySlug: string, externalId: string): string {
  return `${SITE_URL}/companies/${companySlug}/jobs/${encodeURIComponent(externalId)}`;
}

export function openJobsDb(path: string): DatabaseSync {
  if (!existsSync(path)) throw new Error(`Jobs database not found: ${path}`);
  return new DatabaseSync(path, { readOnly: true });
}

// Open at some point in the window, with a JD long enough to have been profiled. A job with no closing
// date ended when it was last seen.
const WINDOW_FILTER = `substr(j.first_seen_at, 1, 10) <= ? AND substr(COALESCE(j.closed_at, j.last_seen_at, j.first_seen_at), 1, 10) > ?
          AND COALESCE(p.insufficient_jd, '0') = '0'`;

interface RawRow {
  id: number;
  company_slug: string;
  company_name: string | null;
  external_id: string;
  title: string;
  apply_url: string | null;
  posted_at: string | null;
  first_seen_at: string | null;
  last_seen_at: string | null;
  closed_at: string | null;
  missing_since: string | null;
  role_bucket: string | null;
  seniority: string | null;
  geo_city: string | null;
  skills_must_have: string | null;
  skills_nice_to_have: string | null;
}

function daysBefore(date: string, days: number): string {
  return new Date(Date.parse(`${date}T00:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10);
}

/** Jobs of `roleBuckets` that were open at some point in the `windowDays` before `date`, reposts merged. */
export function loadRoleJobs(
  db: DatabaseSync,
  roleBuckets: string[],
  date: string,
  windowDays: number = DEMAND_WINDOW_DAYS,
): JobRow[] {
  if (roleBuckets.length === 0) return [];
  return loadJobs(db, `p.role_bucket IN (${roleBuckets.map(() => "?").join(", ")})`, roleBuckets, date, windowDays);
}

/** Jobs whose title has one of `terms` as whole words, whatever role they were profiled as. */
export function loadTitleJobs(db: DatabaseSync, terms: string[], date: string, windowDays: number = DEMAND_WINDOW_DAYS): JobRow[] {
  if (terms.length === 0) return [];
  const patterns = terms.map((term) => termPattern(term).regex);
  return loadJobs(db, "1", [], date, windowDays, (title) => patterns.some((p) => p.test(title)));
}

/** Jobs outside Vietnam while the day they were collected is in the window. Never `open`: nothing checks them daily. */
export function abroadJobs(file: AbroadFile | null, date: string, windowDays: number = ABROAD_WINDOW_DAYS): JobRow[] {
  if (!file || file.collected_at <= daysBefore(date, windowDays)) return [];
  return file.jobs.map((job, i) => ({
    ...job,
    id: -(i + 1),
    external_id: job.url,
    apply_url: job.url,
    description: "",
    open: false,
    first_seen_at: job.seen_at ?? "",
    role_bucket: "Abroad",
    city: null,
  }));
}

/** Says when a roadmap is about to lose its jobs abroad, or has; null while there is time. */
export function abroadExpiry(slug: string, file: AbroadFile | null, date: string): string | null {
  if (!file) return null;
  const left = ABROAD_WINDOW_DAYS - (Date.parse(date) - Date.parse(file.collected_at)) / 86_400_000;
  if (left > ABROAD_WARN_DAYS) return null;
  return left > 0
    ? `${slug}: its ${file.jobs.length} jobs abroad stop counting in ${left} days; collect abroad/${slug}.json again`
    : `${slug}: its jobs abroad are too old to count; collect abroad/${slug}.json again`;
}

/** Every job a roadmap counts: the role's jobs on techjobs.vn, then those collected abroad. */
export function loadRoadmapJobs(
  db: DatabaseSync,
  role: Pick<RoleDef, "role_buckets" | "title_terms">,
  abroad: AbroadFile | null,
  date: string,
): JobRow[] {
  const local = role.title_terms ? loadTitleJobs(db, role.title_terms, date) : loadRoleJobs(db, role.role_buckets, date);
  return [...local, ...abroadJobs(abroad, date)];
}

function loadJobs(
  db: DatabaseSync,
  where: string,
  params: string[],
  date: string,
  windowDays: number,
  titleMatches: (title: string) => boolean = () => true,
): JobRow[] {
  const rows = db
    .prepare(
      `SELECT j.id, j.company_slug, c.name AS company_name, j.external_id, j.title, j.apply_url,
              j.posted_at, j.first_seen_at, j.last_seen_at, j.closed_at, j.missing_since,
              p.role_bucket, p.seniority, p.geo_city, p.skills_must_have, p.skills_nice_to_have
         FROM jobs j
         JOIN job_profiles p ON p.job_id = j.id
         LEFT JOIN companies c ON c.slug = j.company_slug
        WHERE ${WINDOW_FILTER} AND ${where}
        ORDER BY j.id`,
    )
    .all(date, daysBefore(date, windowDays), ...params) as unknown as RawRow[];
  const seenSince = daysBefore(date, STALE_AFTER_DAYS);
  const text = db.prepare("SELECT description FROM jobs WHERE id = ?");
  const jobs = rows.filter((row) => titleMatches(row.title)).map((row) => ({
    id: Number(row.id),
    company_slug: row.company_slug,
    company_name: row.company_name?.trim() || row.company_slug,
    external_id: row.external_id,
    title: row.title,
    apply_url: row.apply_url || null,
    get description() {
      return (text.get(row.id) as { description: string | null } | undefined)?.description ?? "";
    },
    seen_at: (row.posted_at || row.first_seen_at || "").slice(0, 10) || null,
    open: !row.closed_at && !row.missing_since && (row.last_seen_at ?? "").slice(0, 10) >= seenSince,
    first_seen_at: row.first_seen_at ?? "",
    role_bucket: row.role_bucket ?? "",
    seniority: seniorityBand(row.seniority),
    city: cityKey(row.geo_city),
    must: parseJsonArray(row.skills_must_have),
    nice: parseJsonArray(row.skills_nice_to_have),
  }));
  return mergeReposts(jobs);
}

/** City names employers add to a title, as they read once punctuation is gone. */
const CITIES =
  /(?<=^| )(?:tp |thành phố )?(?:hồ chí minh|ho chi minh|hochiminh|hcm|hcmc|sài gòn|saigon|hà nội|ha noi|hanoi|hn|đà nẵng|da nang|danang|cần thơ|can tho|hải phòng|hai phong)(?: city)?(?= |$)/g;

/** Lower case, without punctuation, city and requisition number, so a repost has the title of the original. */
export function titleKey(title: string): string {
  return title
    .toLowerCase()
    .normalize("NFC")
    .replace(/\b(?:req|jr|id|job)?[-_ #]*\d{4,}\b/g, " ")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .replace(CITIES, " ")
    .replace(/ +/g, " ")
    .trim();
}

/**
 * One job per company and title. The same opening is often posted once per city or again each month,
 * which would let one employer count many times. Different ads under one title also merge: counting
 * one employer too little is the safer error. Keeps an open posting over a closed one, then the newest.
 */
export function mergeReposts(jobs: JobRow[]): JobRow[] {
  const best = new Map<string, JobRow>();
  for (const job of jobs) {
    const key = `${job.company_slug}\n${titleKey(job.title)}`;
    const kept = best.get(key);
    const newer = kept && (job.first_seen_at > kept.first_seen_at || (job.first_seen_at === kept.first_seen_at && job.id > kept.id));
    if (!kept || (job.open !== kept.open ? job.open : newer)) best.set(key, job);
  }
  return [...best.values()].sort((a, b) => a.id - b.id);
}

/** True when the posting is on the employer's own site or ATS, not on a job board. */
export function isEmployerPosting(applyUrl: string | null): boolean {
  if (!applyUrl) return false;
  if (!URL.canParse(applyUrl)) return false;
  const url = new URL(applyUrl);
  // Some jobs apply by email: a mailbox is neither a posting to check nor ours to publish.
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  const host = url.hostname.toLowerCase();
  return !JOB_BOARD_HOSTS.some((board) => host === board || host.endsWith(`.${board}`));
}

/** Days of the demand window the database really covers: fewer than the window until it is that old. */
export function coveredDays(db: DatabaseSync, date: string): number {
  const row = db.prepare(`SELECT MIN(first_seen_at) AS at FROM jobs`).get() as { at: string | null } | undefined;
  if (!row?.at) return DEMAND_WINDOW_DAYS;
  const days = Math.round((Date.parse(date) - Date.parse(row.at.slice(0, 10))) / 86_400_000);
  return Math.min(DEMAND_WINDOW_DAYS, Math.max(1, days));
}

/** Date of the snapshot: the latest time any open job was seen. */
export function snapshotDate(db: DatabaseSync): string {
  const row = db.prepare(`SELECT MAX(last_seen_at) AS at FROM jobs WHERE closed_at IS NULL`).get() as
    | { at: string | null }
    | undefined;
  return (row?.at ?? new Date().toISOString()).slice(0, 10);
}
