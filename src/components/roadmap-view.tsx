import type { BundleRoadmap, Locale, Tier } from "../../scripts/lib/types.ts";
import { RoadmapBoard } from "@/components/roadmap-board";
import { RoadmapProgress } from "@/components/roadmap-progress";
import { TierLabel } from "@/components/tier-label";
import { boardData, TECHJOBS, topicCount } from "@/lib/data";
import { formatDate, UI } from "@/lib/i18n";
import { PAGE_H1_CLASS } from "@/lib/ui";

const TIERS: Tier[] = ["core", "recommended", "optional"];

export function RoadmapView({ roadmap, locale }: { roadmap: BundleRoadmap; locale: Locale }) {
  const t = UI[locale];
  return (
    <article>
      <header className="flex flex-col gap-2 border-b border-border pb-5">
        <h1 className={PAGE_H1_CLASS}>{roadmap.title[locale]}</h1>
        <p className="max-w-prose leading-relaxed">{roadmap.intro[locale]}</p>
        <p className="text-sm text-muted-foreground">
          {t.basedOn(roadmap.open_jobs, roadmap.companies, formatDate(roadmap.snapshot_date, locale))}
        </p>
        {roadmap.open_jobs < 40 && <p className="border-l-3 border-warn pl-3 text-sm text-muted-foreground">{t.smallSample}</p>}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span>{t.legend}</span>
          {TIERS.map((tier) => (
            <TierLabel key={tier} tier={tier} locale={locale} title={t.tierHelp[tier]} className="text-foreground" />
          ))}
        </div>
        <RoadmapProgress slug={roadmap.slug} locale={locale} total={topicCount(roadmap)} />
        <p className="text-xs text-muted-foreground">{t.progressNote}</p>
      </header>

      <aside className="my-6 rounded-lg border border-border bg-card px-5 py-4">
        <strong className="text-sm font-semibold">{t.personalize}</strong>
        <p className="mt-1 mb-3 text-sm text-muted-foreground">{t.personalizeText}</p>
        <a
          className="inline-flex h-8 items-center rounded-lg bg-cta px-3 text-sm font-medium text-cta-foreground transition-colors hover:bg-cta/90"
          href={`${TECHJOBS}/roadmaps/${roadmap.slug}`}
          rel="noopener"
        >
          techjobs.vn/roadmaps/{roadmap.slug}
        </a>
      </aside>

      <RoadmapBoard data={boardData(roadmap, locale)} />
    </article>
  );
}
