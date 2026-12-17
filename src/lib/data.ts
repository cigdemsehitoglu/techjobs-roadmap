// The website reads only the generated bundle.
import bundleJson from "../../dist/roadmaps.json";
import type { Bundle, BundleRoadmap, Locale } from "../../scripts/lib/types.ts";

export const bundle = bundleJson as unknown as Bundle;

export const TECHJOBS = "https://techjobs.vn";

export function roadmapBySlug(slug: string): BundleRoadmap {
  const roadmap = bundle.roadmaps.find((r) => r.slug === slug);
  if (!roadmap) throw new Error(`Unknown roadmap ${slug}`);
  return roadmap;
}

export function topicCount(roadmap: BundleRoadmap): number {
  return roadmap.sections.reduce((n, s) => n + s.topics.length, 0);
}

/** Everything the topic drawer needs for one roadmap, in one locale. */
export function drawerData(roadmap: BundleRoadmap, locale: Locale) {
  const topics: Record<string, unknown> = {};
  for (const section of roadmap.sections) {
    for (const node of section.topics) {
      topics[node.id] = {
        ...bundle.topics[node.id][locale],
        tier: node.tier,
        skills: node.skills.map((s) => bundle.taxonomy[s]?.label ?? s),
        demand: node.demand,
        citations: node.citations,
        section: section.title[locale],
      };
    }
  }
  return {
    slug: roadmap.slug,
    locale,
    open_jobs: roadmap.open_jobs,
    jobs_by_seniority: roadmap.jobs_by_seniority,
    jobs_by_role: roadmap.jobs_by_role,
    topics,
  };
}

export function localePath(locale: Locale, path = ""): string {
  const clean = path.replace(/^\/+/, "");
  return locale === "vi" ? `/${clean}` : `/en/${clean}`;
}
