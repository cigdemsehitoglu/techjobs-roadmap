"use client";

import { Bookmark } from "lucide-react";
import type { Locale } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { useSaved } from "@/lib/saved";
import { buttonClass } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Bookmark toggle for a roadmap, beside its title and on each card. Saved in this browser. */
export function SaveRoadmapButton({
  slug,
  title,
  locale,
  className,
}: {
  slug: string;
  title: string;
  locale: Locale;
  className?: string;
}) {
  const t = UI[locale];
  const [slugs, toggle] = useSaved();
  const saved = slugs.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={t.saveAria(title)}
      title={saved ? t.unsave : t.save}
      className={buttonClass("ghost", "icon-sm", cn(!saved && "text-muted-foreground", className))}
      onClick={() => toggle(slug)}
    >
      <Bookmark className={cn(saved && "fill-current")} aria-hidden />
    </button>
  );
}
