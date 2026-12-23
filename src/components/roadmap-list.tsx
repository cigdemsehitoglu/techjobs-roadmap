import Link from "next/link";
import type { Locale } from "../../scripts/lib/types.ts";
import { bundle, localePath, topicCount } from "@/lib/data";
import { formatDate, UI } from "@/lib/i18n";
import { PAGE_H1_CLASS } from "@/lib/ui";

export function RoadmapList({ locale }: { locale: Locale }) {
  const t = UI[locale];
  return (
    <>
      <section className="mt-2 mb-8 max-w-2xl">
        <h1 className={PAGE_H1_CLASS}>{t.heroTitle}</h1>
        <p className="mt-3 leading-relaxed">{t.heroText}</p>
        {bundle.snapshot_date && (
          <p className="mt-2 text-sm text-muted-foreground">
            {t.snapshot} {formatDate(bundle.snapshot_date, locale)}
          </p>
        )}
      </section>
      {bundle.families.map((family) => (
        <section className="mt-8" key={family.id}>
          <h2 className="mb-3 font-heading text-base font-semibold">{family.title[locale]}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
            {bundle.roadmaps
              .filter((r) => r.family === family.id)
              .map((r) => (
                <li key={r.slug}>
                  <Link
                    className="row-link flex h-full flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3 outline-none hover:border-ring focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                    href={localePath(locale, r.slug)}
                  >
                    <span className="text-sm font-semibold">{r.title[locale]}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">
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
