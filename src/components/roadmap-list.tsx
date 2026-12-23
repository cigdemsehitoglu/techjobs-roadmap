import type { Locale } from "../../scripts/lib/types.ts";
import { MyRoadmaps } from "@/components/my-roadmaps";
import { RoadmapSection } from "@/components/roadmap-section";
import { bundle, roadmapCard } from "@/lib/data";
import { formatDate, UI } from "@/lib/i18n";
import { PAGE_H1_CLASS } from "@/lib/ui";

export function RoadmapList({ locale }: { locale: Locale }) {
  const t = UI[locale];
  return (
    <>
      <header className="flex flex-col gap-2 border-b border-border pb-4">
        <h1 className={PAGE_H1_CLASS}>{t.heroTitle}</h1>
        <p className="text-sm text-muted-foreground">{t.heroText}</p>
        {bundle.snapshot_date && (
          <p className="text-xs text-muted-foreground">
            {t.snapshot(bundle.roadmaps.length, formatDate(bundle.snapshot_date, locale))}
          </p>
        )}
      </header>
      <div className="mt-6 flex flex-col gap-8">
        <MyRoadmaps roadmaps={bundle.roadmaps.map((r) => roadmapCard(r, locale))} locale={locale} />
        {bundle.families.map((family) => (
          <RoadmapSection
            key={family.id}
            id={family.id}
            title={family.title[locale]}
            roadmaps={bundle.roadmaps.filter((r) => r.family === family.id).map((r) => roadmapCard(r, locale))}
            locale={locale}
          />
        ))}
      </div>
    </>
  );
}
