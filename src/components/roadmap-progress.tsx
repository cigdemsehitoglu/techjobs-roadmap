"use client";

import type { Locale } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { doneCount, useProgress } from "@/lib/progress";

export function RoadmapProgress({ slug, locale, total }: { slug: string; locale: Locale; total: number }) {
  const t = UI[locale];
  const [progress, setProgress] = useProgress(slug);
  const done = doneCount(progress);
  return (
    <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
      <span className="tabular-nums">{t.progress(done, total)}</span>
      <span className="h-2 max-w-80 flex-[1_1_10rem] overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <span className="block h-full rounded-full bg-ok transition-[width]" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </span>
      <button
        type="button"
        className="text-muted-foreground underline underline-offset-2 hover:text-foreground"
        onClick={() => setProgress({})}
      >
        {t.resetProgress}
      </button>
    </div>
  );
}
