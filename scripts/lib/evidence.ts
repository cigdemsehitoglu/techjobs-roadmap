// Demand, tier and citations for each topic of a roadmap, from a set of open jobs.

import { jobUrl, type JobRow } from "./db.ts";
import { htmlToLines } from "./html.ts";
import { findQuote, termPattern, type TermPattern } from "./quote.ts";
import type { Taxonomy } from "./taxonomy.ts";
import {
  CORE_MUST_SHARE,
  MAX_CITATIONS,
  MAX_CITATIONS_PER_COMPANY,
  RECOMMENDED_ANY_SHARE,
  RECOMMENDED_MUST_SHARE,
} from "./config.ts";
import {
  SCHEMA_VERSION,
  SENIORITY_BANDS,
  type Citation,
  type RoadmapEvidence,
  type RoadmapFile,
  type RoadmapTopicRef,
  type SeniorityBand,
  type Tier,
  type TopicDemand,
  type TopicEvidence,
} from "./types.ts";

export function emptyBands(): Record<SeniorityBand, number> {
  return Object.fromEntries(SENIORITY_BANDS.map((b) => [b, 0])) as Record<SeniorityBand, number>;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function tierFor(pctMust: number, pctAny: number): Tier {
  if (pctMust >= CORE_MUST_SHARE) return "core";
  if (pctMust >= RECOMMENDED_MUST_SHARE || pctAny >= RECOMMENDED_ANY_SHARE) return "recommended";
  return "optional";
}

/** "must" when the job requires one of the skills, "nice" when it lists one as a plus. */
export function jobKind(job: Pick<JobRow, "must" | "nice">, profileSlugs: Set<string>): "must" | "nice" | null {
  if (job.must.some((s) => profileSlugs.has(s))) return "must";
  if (job.nice.some((s) => profileSlugs.has(s))) return "nice";
  return null;
}

/** Keeps the html → lines work to once per job across all topics. */
export class JobTextCache {
  private readonly cache = new Map<number, string[]>();
  lines(job: JobRow): string[] {
    let lines = this.cache.get(job.id);
    if (!lines) {
      lines = htmlToLines(job.description);
      this.cache.set(job.id, lines);
    }
    return lines;
  }
}

export function topicPatterns(ref: RoadmapTopicRef, taxonomy: Taxonomy): TermPattern[] {
  const patterns: TermPattern[] = [];
  for (const skill of ref.skills) patterns.push(...taxonomy.textPatterns(skill));
  for (const term of ref.terms ?? []) patterns.push(termPattern(term));
  // Longer spellings first, so "spring boot" is preferred over "spring".
  return patterns.sort((a, b) => b.term.length - a.term.length);
}

interface Candidate {
  job: JobRow;
  kind: "must" | "nice";
  quote: string | null;
}

function pickCitations(candidates: Candidate[]): Candidate[] {
  const ordered = [...candidates].sort((a, b) => {
    if (a.kind !== b.kind) return a.kind === "must" ? -1 : 1;
    if (Boolean(a.quote) !== Boolean(b.quote)) return a.quote ? -1 : 1;
    const seen = (b.job.seen_at ?? "").localeCompare(a.job.seen_at ?? "");
    return seen !== 0 ? seen : a.job.id - b.job.id;
  });
  const picked: Candidate[] = [];
  const perCompany = new Map<string, number>();
  const quotes = new Set<string>();
  // First pass keeps companies varied; the second fills up when a role has few employers.
  for (const limit of [MAX_CITATIONS_PER_COMPANY, Infinity]) {
    for (const c of ordered) {
      if (picked.length >= MAX_CITATIONS) break;
      if (picked.includes(c)) continue;
      // Reposted jobs share their text; the same line twice adds no evidence.
      if (c.quote && quotes.has(c.quote)) continue;
      const n = perCompany.get(c.job.company_slug) ?? 0;
      if (n >= limit) continue;
      picked.push(c);
      perCompany.set(c.job.company_slug, n + 1);
      if (c.quote) quotes.add(c.quote);
    }
  }
  return picked;
}

export function topicEvidence(
  ref: RoadmapTopicRef,
  jobs: JobRow[],
  taxonomy: Taxonomy,
  texts: JobTextCache,
): TopicEvidence {
  const profileSlugs = new Set(ref.skills.flatMap((s) => taxonomy.profileSlugs(s)));
  const patterns = topicPatterns(ref, taxonomy);
  const bySeniority = emptyBands();
  const byRole: Record<string, number> = {};
  const byCity = new Map<string, number>();
  const candidates: Candidate[] = [];
  let must = 0;
  let nice = 0;
  for (const job of jobs) {
    const kind = jobKind(job, profileSlugs);
    if (!kind) continue;
    if (kind === "must") must++;
    else nice++;
    bySeniority[job.seniority]++;
    byRole[job.role_bucket] = (byRole[job.role_bucket] ?? 0) + 1;
    if (job.city) byCity.set(job.city, (byCity.get(job.city) ?? 0) + 1);
    candidates.push({ job, kind, quote: null });
  }
  // Quotes only for the jobs that can still be cited: cheaper than quoting every match.
  const sorted = [...candidates].sort((a, b) =>
    a.kind !== b.kind ? (a.kind === "must" ? -1 : 1) : (b.job.seen_at ?? "").localeCompare(a.job.seen_at ?? ""),
  );
  for (const c of sorted.slice(0, 60)) c.quote = findQuote(texts.lines(c.job), patterns);

  const total = jobs.length || 1;
  const demand: TopicDemand = {
    jobs_must: must,
    jobs_nice: nice,
    jobs_any: must + nice,
    pct_must: round(must / total),
    pct_any: round((must + nice) / total),
    by_seniority: bySeniority,
    by_role: byRole,
    top_cities: [...byCity.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 3)
      .map(([city, n]) => ({ city, jobs: n })),
  };
  const citations: Citation[] = pickCitations(sorted.slice(0, 60)).map(({ job, kind, quote }) => ({
    job_id: job.id,
    company_slug: job.company_slug,
    company_name: job.company_name,
    external_id: job.external_id,
    title: job.title,
    url: jobUrl(job.company_slug, job.external_id),
    apply_url: job.apply_url,
    kind,
    seniority: job.seniority,
    seen_at: job.seen_at,
    quote,
  }));
  return {
    skills: [...ref.skills],
    tier: tierFor(demand.pct_must, demand.pct_any),
    demand,
    citations,
  };
}

export function roadmapEvidence(
  roadmap: RoadmapFile,
  jobs: JobRow[],
  taxonomy: Taxonomy,
  snapshotDate: string,
): RoadmapEvidence {
  const texts = new JobTextCache();
  const jobsBySeniority = emptyBands();
  const jobsByRole: Record<string, number> = {};
  for (const job of jobs) {
    jobsBySeniority[job.seniority]++;
    jobsByRole[job.role_bucket] = (jobsByRole[job.role_bucket] ?? 0) + 1;
  }
  const topics: Record<string, TopicEvidence> = {};
  for (const section of roadmap.sections) {
    for (const ref of section.topics) topics[ref.topic] = topicEvidence(ref, jobs, taxonomy, texts);
  }
  return {
    schema_version: SCHEMA_VERSION,
    roadmap: roadmap.slug,
    snapshot_date: snapshotDate,
    open_jobs: jobs.length,
    companies: new Set(jobs.map((j) => j.company_slug)).size,
    jobs_by_seniority: jobsBySeniority,
    jobs_by_role: jobsByRole,
    topics,
  };
}
