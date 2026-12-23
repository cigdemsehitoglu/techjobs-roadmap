"use client";

import { useMemo } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { RoadmapSection } from "@/components/roadmap-section";
import type { RoadmapCardData } from "@/lib/data";
import { UI } from "@/lib/i18n";
import { useStartedSlugs } from "@/lib/progress";
import { useSaved } from "@/lib/saved";

/** Roadmaps this browser has saved, then those with marked topics. Nothing until there are some. */
export function MyRoadmaps({ roadmaps, locale }: { roadmaps: RoadmapCardData[]; locale: Locale }) {
  const t = UI[locale];
  const cards = useMemo(() => new Map(roadmaps.map((r) => [r.slug, r])), [roadmaps]);
  const slugs = useMemo(() => [...cards.keys()], [cards]);
  const [saved] = useSaved();
  const started = useStartedSlugs(slugs);
  const pick = (list: string[]) => list.flatMap((slug) => cards.get(slug) ?? []);
  return (
    <>
      <RoadmapSection id="saved" title={t.savedHeading} roadmaps={pick(saved)} locale={locale} />
      <RoadmapSection id="started" title={t.startedHeading} roadmaps={pick(started)} locale={locale} />
    </>
  );
}
