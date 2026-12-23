import type { BundleRoadmap, Locale, Tier } from "../../scripts/lib/types.ts";
import { RoadmapBoard } from "@/components/roadmap-board";
import { RoadmapProgress } from "@/components/roadmap-progress";
import { boardData, TECHJOBS, topicCount } from "@/lib/data";
import { formatDate, UI } from "@/lib/i18n";

const TIERS: Tier[] = ["core", "recommended", "optional"];

export function RoadmapView({ roadmap, locale }: { roadmap: BundleRoadmap; locale: Locale }) {
  const t = UI[locale];
  return (
    <article className="roadmap">
      <header className="roadmap-head">
        <h1>{roadmap.title[locale]}</h1>
        <p className="intro">{roadmap.intro[locale]}</p>
        <p className="meta">{t.basedOn(roadmap.open_jobs, roadmap.companies, formatDate(roadmap.snapshot_date, locale))}</p>
        {roadmap.open_jobs < 40 && <p className="note">{t.smallSample}</p>}
        <div className="legend">
          <span>{t.legend}</span>
          {TIERS.map((tier) => (
            <span key={tier} className={`tier-chip tier-${tier}`} title={t.tierHelp[tier]}>
              <span className="marker" aria-hidden="true" />
              {t.tier[tier]}
            </span>
          ))}
        </div>
        <RoadmapProgress slug={roadmap.slug} locale={locale} total={topicCount(roadmap)} />
        <p className="muted small">{t.progressNote}</p>
      </header>

      <aside className="cta">
        <strong>{t.personalize}</strong>
        <p>{t.personalizeText}</p>
        <a className="button" href={`${TECHJOBS}/roadmaps/${roadmap.slug}`} rel="noopener">
          techjobs.vn/roadmaps/{roadmap.slug}
        </a>
      </aside>

      <RoadmapBoard data={boardData(roadmap, locale)} />
    </article>
  );
}
