// The skill taxonomy: canonical slugs, the job_profiles slugs they absorb, and text spellings.

import type { TaxonomyFile, TaxonomySkill } from "./types.ts";
import { termPattern, type TermPattern } from "./quote.ts";

export class Taxonomy {
  readonly skills: Record<string, TaxonomySkill>;
  private readonly canonicalOf = new Map<string, string>();

  constructor(file: TaxonomyFile) {
    this.skills = file.skills;
    for (const slug of Object.keys(file.skills)) {
      this.canonicalOf.set(slug, slug);
    }
    for (const [slug, skill] of Object.entries(file.skills)) {
      for (const other of skill.same_as ?? []) {
        const owner = this.canonicalOf.get(other);
        if (owner && owner !== slug) {
          throw new Error(`Taxonomy: "${other}" belongs to both "${owner}" and "${slug}"`);
        }
        this.canonicalOf.set(other, slug);
      }
    }
  }

  has(slug: string): boolean {
    return slug in this.skills;
  }

  /** The canonical slug for a job_profiles slug, or the slug itself when unknown. */
  canonical(slug: string): string {
    return this.canonicalOf.get(slug) ?? slug;
  }

  /** Every job_profiles slug that counts as this skill. */
  profileSlugs(slug: string): string[] {
    const skill = this.skills[slug];
    return skill ? [slug, ...(skill.same_as ?? [])] : [slug];
  }

  /** Spellings to look for in JD text: label, aliases, and the slugs written as words. */
  textTerms(slug: string): string[] {
    const skill = this.skills[slug];
    const terms = new Set<string>();
    const add = (t: string | undefined) => {
      const v = t?.trim();
      if (v && v.length >= 1) terms.add(v);
    };
    if (!skill) {
      add(slug.replace(/-/g, " "));
      return [...terms];
    }
    add(skill.label);
    for (const alias of skill.aliases ?? []) add(alias);
    if (!skill.case_sensitive) {
      for (const s of this.profileSlugs(slug)) {
        add(s);
        add(s.replace(/-/g, " "));
      }
    }
    return [...terms];
  }

  textPatterns(slug: string): TermPattern[] {
    const skill = this.skills[slug];
    return this.textTerms(slug).map((t) => termPattern(t, Boolean(skill?.case_sensitive)));
  }
}

export function parentsClosure(taxonomy: Taxonomy, slugs: Iterable<string>): Set<string> {
  const out = new Set<string>();
  const stack = [...slugs];
  while (stack.length) {
    const slug = stack.pop()!;
    if (out.has(slug)) continue;
    out.add(slug);
    for (const parent of taxonomy.skills[slug]?.parents ?? []) stack.push(parent);
  }
  return out;
}
