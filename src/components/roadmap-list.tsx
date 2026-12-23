import Link from "next/link";
import type { Locale } from "../../scripts/lib/types.ts";
import { bundle, localePath, topicCount } from "@/lib/data";
import { formatDate, UI } from "@/lib/i18n";

export function RoadmapList({ locale }: { locale: Locale }) {
  const t = UI[locale];
  return (
    <>
      <section className="hero">
        <h1>{t.heroTitle}</h1>
        <p>{t.heroText}</p>
        {bundle.snapshot_date && (
          <p className="muted">
            {t.snapshot} {formatDate(bundle.snapshot_date, locale)}
          </p>
        )}
      </section>
      {bundle.families.map((family) => (
        <section className="family" key={family.id}>
          <h2>{family.title[locale]}</h2>
          <ul className="card-grid">
            {bundle.roadmaps
              .filter((r) => r.family === family.id)
              .map((r) => (
                <li key={r.slug}>
                  <Link className="roadmap-card" href={localePath(locale, r.slug)}>
                    <span className="card-title">{r.title[locale]}</span>
                    <span className="card-meta">
                      {r.open_jobs} {t.jobs} · {r.companies} {t.companies} · {topicCount(r)} {t.topics}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
