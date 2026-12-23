import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { localePath, SOURCE_REPO, TECHJOBS } from "@/lib/data";
import { UI } from "@/lib/i18n";

interface Props {
  locale: Locale;
  /** Path of this page without the locale prefix, for the language switch. */
  path: string;
  children: ReactNode;
}

export function SiteShell({ locale, path, children }: Props) {
  const t = UI[locale];
  const other: Locale = locale === "vi" ? "en" : "vi";
  return (
    <>
      <header className="site-header">
        <Link className="brand" href={localePath(locale)}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a 24px SVG, nothing to optimise */}
          <img src="/favicon.svg" alt="" width={24} height={24} />
          <span>{t.siteName}</span>
        </Link>
        <nav className="site-nav">
          <Link href={localePath(locale)}>{t.allRoadmaps}</Link>
          <a href={TECHJOBS} rel="noopener">
            techjobs.vn
          </a>
          {/* Each locale has its own root layout, so this is a full page load anyway. */}
          <a href={localePath(other, path)} hrefLang={other} lang={other}>
            {t.switchLang}
          </a>
        </nav>
      </header>
      <main>{children}</main>
      <footer className="site-footer">
        <p>
          {t.footer}{" "}
          <a href={SOURCE_REPO} rel="noopener">
            {t.source}
          </a>
        </p>
      </footer>
    </>
  );
}
