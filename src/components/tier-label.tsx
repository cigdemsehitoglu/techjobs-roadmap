import type { Locale, Tier } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { TIER_RAIL } from "@/lib/ui";
import { cn } from "@/lib/utils";

/** Tier as text plus a marker, so it never depends on colour alone. */
export function TierLabel({ tier, locale, title, className }: { tier: Tier; locale: Locale; title?: string; className?: string }) {
  return (
    <span
      title={title}
      className={cn("inline-flex items-center gap-1.5 text-micro font-medium uppercase tracking-wide text-muted-foreground", className)}
    >
      <span className={cn("inline-block size-2 rounded-full", TIER_RAIL[tier])} aria-hidden="true" />
      {UI[locale].tier[tier]}
    </span>
  );
}
