"use client";

import { ExternalLink } from "lucide-react";
import type { Locale } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { buttonClass } from "@/lib/ui";

/** The box above the diagram: progress kept in this browser, and the way to compare with a CV on techjobs.vn. */
export function RoadmapProgress({
  slug,
  locale,
  topicIds,
  personalUrl,
}: {
  slug: string;
  locale: Locale;
  topicIds: string[];
  personalUrl: string;
}) {
  const t = UI[locale];
  const [progress, setProgress] = useProgress(slug);
  // Only topics still on the roadmap count: saved progress can name ones since removed.
  const done = topicIds.filter((id) => progress[id] === "done").length;
  return (
    <section aria-label={t.progressHeading} className="flex flex-col divide-y divide-border rounded-lg ring-1 ring-border/80">
      <div className="flex flex-col gap-2 px-4 py-3">
        <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
          <p className="font-heading text-base font-semibold tabular-nums">{t.progress(done, topicIds.length)}</p>
          {Object.keys(progress).length > 0 && (
            <button type="button" className={buttonClass("ghost", "sm", "text-muted-foreground")} onClick={() => setProgress({})}>
              {t.resetProgress}
            </button>
          )}
        </div>
        <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
          <span
            className="absolute inset-y-0 left-0 rounded-full bg-foreground/70 transition-[width]"
            style={{ width: `${topicIds.length ? (done / topicIds.length) * 100 : 0}%` }}
          />
        </span>
        <p className="text-xs text-muted-foreground">{t.progressNote}</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <p className="max-w-prose text-sm">{t.personalizeText}</p>
        <a href={personalUrl} rel="noopener" className={buttonClass("default")}>
          {t.personalizeCta}
          <ExternalLink aria-hidden />
        </a>
      </div>
    </section>
  );
}
