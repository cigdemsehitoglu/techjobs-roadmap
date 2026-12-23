"use client";

import type { Locale } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { doneCount, useProgress } from "@/lib/progress";

export function RoadmapProgress({ slug, locale, total }: { slug: string; locale: Locale; total: number }) {
  const t = UI[locale];
  const [progress, setProgress] = useProgress(slug);
  const done = doneCount(progress);
  return (
    <div className="progress-bar">
      <span className="progress-text">{t.progress(done, total)}</span>
      <span className="progress-track" aria-hidden="true">
        <span className="progress-fill" style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
      </span>
      <button type="button" className="link-button" onClick={() => setProgress({})}>
        {t.resetProgress}
      </button>
    </div>
  );
}
