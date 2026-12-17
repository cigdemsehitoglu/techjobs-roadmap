// Every check a pull request must pass. Returns problems instead of throwing, to report them all at once.

import { existsSync, readFileSync } from "node:fs";
import { buildBundle, serializeBundle } from "./bundle.ts";
import {
  ContentError,
  loadEvidence,
  loadRoadmap,
  loadRoadmapIntro,
  loadRoles,
  loadTaxonomy,
  loadTopic,
  paths,
  topicIds,
  writtenRoadmaps,
} from "./content.ts";
import { LOCALES, RESOURCE_TYPES, SCHEMA_VERSION } from "./types.ts";

export interface Report {
  errors: string[];
  warnings: string[];
}

const MAX_RESOURCES = 8;

export function validateRepository(options: { checkBundle?: boolean } = {}): Report {
  const errors: string[] = [];
  const warnings: string[] = [];
  const roles = loadRoles();
  let taxonomy;
  try {
    taxonomy = loadTaxonomy();
  } catch (error) {
    return { errors: [`taxonomy: ${(error as Error).message}`], warnings };
  }

  const familyIds = new Set(roles.families.map((f) => f.id));
  const roleSlugs = new Set<string>();
  for (const role of roles.roadmaps) {
    if (roleSlugs.has(role.slug)) errors.push(`roles.json: duplicate roadmap "${role.slug}"`);
    roleSlugs.add(role.slug);
    if (!familyIds.has(role.family)) errors.push(`roles.json: ${role.slug} has unknown family "${role.family}"`);
    if (!role.role_buckets.length) errors.push(`roles.json: ${role.slug} lists no role_buckets`);
  }

  const checkedTopics = new Set<string>();
  const usedTopics = new Set<string>();
  for (const slug of writtenRoadmaps()) {
    const where = `roadmaps/${slug}`;
    if (!roleSlugs.has(slug)) errors.push(`${where}: not listed in roles.json`);
    const roadmap = loadRoadmap(slug);
    if (roadmap.slug !== slug) errors.push(`${where}/roadmap.json: slug "${roadmap.slug}" does not match the folder`);
    const intro = loadRoadmapIntro(slug);
    for (const locale of LOCALES) if (!intro[locale]) errors.push(`${where}/${locale}.md: missing intro`);

    const sectionIds = new Set<string>();
    const topicRefs = new Map<string, string[]>();
    for (const section of roadmap.sections) {
      if (sectionIds.has(section.id)) errors.push(`${where}: duplicate section "${section.id}"`);
      sectionIds.add(section.id);
      for (const locale of LOCALES) if (!section.title?.[locale]) errors.push(`${where}: section "${section.id}" has no ${locale} title`);
      if (!section.topics.length) errors.push(`${where}: section "${section.id}" has no topics`);
      for (const ref of section.topics) {
        if (topicRefs.has(ref.topic)) errors.push(`${where}: topic "${ref.topic}" appears twice`);
        topicRefs.set(ref.topic, ref.skills);
        usedTopics.add(ref.topic);
        if (!ref.skills.length) errors.push(`${where}: topic "${ref.topic}" names no skills`);
        for (const skill of ref.skills) {
          if (!taxonomy.has(skill)) errors.push(`${where}: topic "${ref.topic}" uses unknown skill "${skill}" (add it to taxonomy/skills.json)`);
        }
        if (!checkedTopics.has(ref.topic)) {
          checkedTopics.add(ref.topic);
          for (const locale of LOCALES) {
            try {
              const content = loadTopic(ref.topic, locale);
              if (!content) {
                errors.push(`topics/${ref.topic}/${locale}.md: missing`);
                continue;
              }
              if (content.resources.length > MAX_RESOURCES) errors.push(`topics/${ref.topic}/${locale}.md: more than ${MAX_RESOURCES} resources`);
              const order = content.resources.map((r) => RESOURCE_TYPES.indexOf(r.type));
              if (order.some((v, i) => i > 0 && v < order[i - 1])) {
                errors.push(`topics/${ref.topic}/${locale}.md: resources not in type order (${RESOURCE_TYPES.join(", ")})`);
              }
            } catch (error) {
              if (error instanceof ContentError) errors.push(error.message);
              else throw error;
            }
          }
        }
      }
    }

    const evidence = loadEvidence(slug);
    if (!evidence) {
      errors.push(`evidence/${slug}.json: missing; run npm run evidence`);
      continue;
    }
    if (evidence.schema_version !== SCHEMA_VERSION) errors.push(`evidence/${slug}.json: schema_version ${evidence.schema_version}, expected ${SCHEMA_VERSION}`);
    for (const [topic, skills] of topicRefs) {
      const ev = evidence.topics[topic];
      if (!ev) {
        errors.push(`evidence/${slug}.json: no evidence for "${topic}"; regenerate evidence`);
        continue;
      }
      if (JSON.stringify(ev.skills) !== JSON.stringify(skills)) {
        errors.push(`evidence/${slug}.json: "${topic}" was generated for other skills; regenerate evidence`);
      }
      if (ev.citations.length === 0) errors.push(`${where}: topic "${topic}" has no job asking for it; change its skills or drop it`);
      else if (!ev.citations.some((c) => c.quote)) errors.push(`${where}: topic "${topic}" has no quoted JD line; add terms`);
    }
    for (const topic of Object.keys(evidence.topics)) {
      if (!topicRefs.has(topic)) errors.push(`evidence/${slug}.json: stale topic "${topic}"; regenerate evidence`);
    }
    if (evidence.open_jobs < 40) warnings.push(`${slug}: built from ${evidence.open_jobs} jobs (small sample)`);
  }

  for (const topic of topicIds()) if (!usedTopics.has(topic)) warnings.push(`topics/${topic}: not used by any roadmap`);

  if (options.checkBundle !== false && errors.length === 0) {
    if (!existsSync(paths.bundle)) errors.push("dist/roadmaps.json: missing; run npm run bundle");
    else if (readFileSync(paths.bundle, "utf8") !== serializeBundle(buildBundle())) {
      errors.push("dist/roadmaps.json: out of date; run npm run bundle");
    }
  }
  return { errors, warnings };
}
