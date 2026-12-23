// The website reads only the generated bundle. Server components only: importing
// this from a client component would ship the whole bundle to the browser.
import bundleJson from "../../dist/roadmaps.json";
import type {
  Bundle,
  BundleRoadmap,
  Citation,
  Locale,
  SeniorityBand,
  TopicContent,
  TopicDemand,
  Tier,
} from "../../scripts/lib/types.ts";

export const bundle = bundleJson as unknown as Bundle;

export const TECHJOBS = "https://techjobs.vn";
export const SOURCE_REPO = "https://github.com/techjobs-vn/techjobs-roadmap";

export function roadmapBySlug(slug: string): BundleRoadmap | undefined {
  return bundle.roadmaps.find((r) => r.slug === slug);
}

export function topicCount(roadmap: BundleRoadmap): number {
  return roadmap.sections.reduce((n, s) => n + s.topics.length, 0);
}

/** One roadmap as a row of the index. */
export interface RoadmapCardData {
  slug: string;
  href: string;
  title: string;
  openJobs: number;
  /** Its most required core topics. */
  coreTopics: string[];
}

export function roadmapCard(roadmap: BundleRoadmap, locale: Locale): RoadmapCardData {
  return {
    slug: roadmap.slug,
    href: localePath(locale, roadmap.slug),
    title: roadmap.title[locale],
    openJobs: roadmap.open_jobs,
    coreTopics: roadmap.sections
      .flatMap((s) => s.topics)
      .filter((node) => node.tier === "core")
      .sort((a, b) => b.demand.pct_must - a.demand.pct_must)
      .slice(0, 4)
      .map((node) => bundle.topics[node.id][locale].title),
  };
}

/** One topic as the drawer shows it, in one locale. */
export interface TopicDetail extends TopicContent {
  tier: Tier;
  /** Skill labels counted for the topic. */
  skills: string[];
  demand: TopicDemand;
  citations: Citation[];
  section: string;
}

/** The spine as the board draws it: sections and their topic buttons. */
export interface BoardSection {
  id: string;
  title: string;
  topics: { id: string; title: string; tier: Tier; pctMust: number }[];
}

/** Everything the interactive board needs for one roadmap, in one locale. */
export interface BoardData {
  slug: string;
  locale: Locale;
  open_jobs: number;
  jobs_by_seniority: Record<SeniorityBand, number>;
  jobs_by_role: Record<string, number>;
  sections: BoardSection[];
  topics: Record<string, TopicDetail>;
}

export function boardData(roadmap: BundleRoadmap, locale: Locale): BoardData {
  const topics: Record<string, TopicDetail> = {};
  const sections: BoardSection[] = [];
  for (const section of roadmap.sections) {
    const title = section.title[locale];
    sections.push({
      id: section.id,
      title,
      topics: section.topics.map((node) => ({
        id: node.id,
        title: bundle.topics[node.id][locale].title,
        tier: node.tier,
        pctMust: node.demand.pct_must,
      })),
    });
    for (const node of section.topics) {
      topics[node.id] = {
        ...bundle.topics[node.id][locale],
        tier: node.tier,
        skills: node.skills.map((s) => bundle.taxonomy[s]?.label ?? s),
        demand: node.demand,
        citations: node.citations,
        section: title,
      };
    }
  }
  return {
    slug: roadmap.slug,
    locale,
    open_jobs: roadmap.open_jobs,
    jobs_by_seniority: roadmap.jobs_by_seniority,
    jobs_by_role: roadmap.jobs_by_role,
    sections,
    topics,
  };
}

/** Site path for a page; Vietnamese lives at the root, English under /en/. */
export function localePath(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+|\/+$/g, "");
  const prefix = locale === "vi" ? "/" : "/en/";
  return clean ? `${prefix}${clean}/` : prefix;
}
