"use client";

import { Moon, Sun } from "lucide-react";
import type { Locale } from "../../scripts/lib/types.ts";
import { UI } from "@/lib/i18n";
import { useDarkTheme } from "@/lib/theme";
import { buttonClass } from "@/lib/ui";

export function ThemeToggle({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const [dark, toggle] = useDarkTheme();
  const label = dark === null ? t.themeChange : dark ? t.themeToLight : t.themeToDark;
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={buttonClass("ghost", "icon-sm", "text-muted-foreground")}
    >
      <Icon aria-hidden />
    </button>
  );
}
