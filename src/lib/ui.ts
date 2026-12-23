// Class strings shared across components, named after job-hub's lib/page-shell.ts
// and components/ui/button.tsx.
import type { Tier } from "../../scripts/lib/types.ts";
import { cn } from "@/lib/utils";

export const MAIN_CLASS = "mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8";

export const PAGE_H1_CLASS = "font-heading text-2xl font-semibold tracking-tight sm:text-display";

/** Two-column list of roadmap rows inside one ring. */
export const GRID_CLASS =
  "grid overflow-hidden rounded-lg ring-1 ring-border/80 sm:grid-cols-2 [&>li]:border-b [&>li]:border-border sm:[&>li]:border-r";

/** Links inside text: brand ink, underlined, so they read as links without colour alone. */
export const TEXT_LINK_CLASS = "text-brand-ink underline underline-offset-2 hover:text-foreground";

/** Rail colour per tier: ink for core, half ink for recommended, the border tone for optional. */
export const TIER_RAIL: Record<Tier, string> = {
  core: "bg-foreground",
  recommended: "bg-foreground/45",
  optional: "bg-border",
};

const BUTTON_BASE =
  "inline-flex shrink-0 items-center justify-center rounded-md border border-transparent font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-px [&_svg]:pointer-events-none [&_svg]:shrink-0";

const BUTTON_VARIANT = {
  default: "bg-primary text-primary-foreground hover:bg-primary/80",
  cta: "bg-cta text-cta-foreground hover:bg-cta/90",
  outline: "border-border bg-background hover:bg-muted hover:text-foreground dark:bg-foreground/5 dark:hover:bg-foreground/10",
  ghost: "hover:bg-muted hover:text-foreground dark:hover:bg-muted/50",
} as const;

const BUTTON_SIZE = {
  sm: "h-7 gap-1 px-2.5 text-[0.8rem] [&_svg]:size-3.5",
  "icon-sm": "size-7 [&_svg]:size-4",
} as const;

export function buttonClass(
  variant: keyof typeof BUTTON_VARIANT,
  size: keyof typeof BUTTON_SIZE = "sm",
  className?: string,
): string {
  return cn(BUTTON_BASE, BUTTON_VARIANT[variant], BUTTON_SIZE[size], className);
}
