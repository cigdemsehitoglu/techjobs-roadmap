import type { Locale } from "../../scripts/lib/types.ts";
import { RoadmapCard } from "@/components/roadmap-card";
import type { RoadmapCardData } from "@/lib/data";
import { GRID_CLASS } from "@/lib/ui";

/** A titled group of roadmap cards; nothing when the group is empty. */
export function RoadmapSection({
  id,
  title,
  roadmaps,
  locale,
}: {
  id: string;
  title: string;
  roadmaps: RoadmapCardData[];
  locale: Locale;
}) {
  if (roadmaps.length === 0) return null;
  return (
    <section aria-labelledby={`roadmaps-${id}`} className="flex flex-col gap-2">
      <h2 id={`roadmaps-${id}`} className="font-heading text-base font-semibold">
        {title}
      </h2>
      <ul className={GRID_CLASS}>
        {roadmaps.map((roadmap) => (
          <RoadmapCard key={roadmap.slug} roadmap={roadmap} locale={locale} />
        ))}
      </ul>
    </section>
  );
}
