// Class strings shared across components, named after job-hub's lib/page-shell.ts.
import type { Tier } from "../../scripts/lib/types.ts";

export const MAIN_CLASS = "mx-auto max-w-5xl px-4 pt-6 pb-16 sm:px-6 sm:pt-8";

export const PAGE_H1_CLASS = "font-heading text-2xl font-semibold tracking-tight sm:text-display";

/** Links inside text: brand ink, underlined, so they read as links without colour alone. */
export const TEXT_LINK_CLASS = "text-brand-ink underline underline-offset-2 hover:text-foreground";

/** Rail colour per tier: ink for core, half ink for recommended, the border tone for optional. */
export const TIER_RAIL: Record<Tier, string> = {
  core: "bg-foreground",
  recommended: "bg-foreground/45",
  optional: "bg-border",
};
