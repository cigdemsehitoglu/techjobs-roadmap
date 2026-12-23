import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { ThemeToggle } from "@/components/theme-toggle";
import { localePath, SOURCE_REPO, TECHJOBS } from "@/lib/data";
import { UI } from "@/lib/i18n";
import { MAIN_CLASS } from "@/lib/ui";

interface Props {
  locale: Locale;
  /** Path of this page without the locale prefix, for the language switch. */
  path: string;
  children: ReactNode;
}

const NAV_LINK = "text-muted-foreground transition-colors hover:text-foreground";

export function SiteShell({ locale, path, children }: Props) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-4 py-3 sm:px-6">
        <Link className="flex items-center gap-2 font-bold text-foreground" href={localePath(locale)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 24px SVG, nothing to optimise */}
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>{t.siteName}</span>
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-sm">
          <Link className={NAV_LINK} href={localePath(locale)}>
            {t.allRoadmaps}
          </Link>
          <a className={NAV_LINK} href={TECHJOBS} rel="noopener">
            techjobs.vn
          </a>
          {/* Each locale has its own root layout, so this is a full page load anyway. */}
          <a className={NAV_LINK} href={localePath(other, path)} hrefLang={other} lang={other}>
            {t.switchLang}
          </a>
          <ThemeToggle locale={locale} />
        </nav>
      </header>
      <main className={MAIN_CLASS}>{children}</main>
      <footer className="border-t border-border px-4 py-6 text-center text-sm text-muted-foreground">
        <p>
          {t.footer}{" "}
          <a className="underline underline-offset-2 hover:text-foreground" href={SOURCE_REPO} rel="noopener">
            {t.source}
          </a>
        </p>
      </footer>
    </>
  );
}
