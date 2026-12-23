import Link from "next/link";
import type { Locale } from "../../scripts/lib/types.ts";
import { SaveRoadmapButton } from "@/components/save-roadmap-button";
import type { RoadmapCardData } from "@/lib/data";
import { UI } from "@/lib/i18n";

/** A roadmap in a list: title, open jobs, its top core topics and a save button. */
export function RoadmapCard({ roadmap, locale }: { roadmap: RoadmapCardData; locale: Locale }) {
  const t = UI[locale];
  return (
    <li className="relative">
      <Link
        href={roadmap.href}
        className="row-link flex h-full flex-col gap-1 py-2.5 pr-12 pl-3 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      >
        <span className="flex items-baseline justify-between gap-2">
          <span className="text-sm font-semibold">{roadmap.title}</span>
          <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{t.openJobs(roadmap.openJobs)}</span>
        </span>
        {roadmap.coreTopics.length > 0 && (
          <span className="line-clamp-2 text-xs text-muted-foreground">{t.coreTopics(roadmap.coreTopics.join(", "))}</span>
        )}
      </Link>
      {/* Beside the link, not inside it: a button cannot nest in an anchor. */}
      <SaveRoadmapButton slug={roadmap.slug} title={roadmap.title} locale={locale} className="absolute top-1.5 right-2" />
    </li>
  );
}
