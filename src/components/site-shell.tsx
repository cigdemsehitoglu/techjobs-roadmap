import { ExternalLink, Route } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { BrandLockup } from "@/components/brand-lockup";
import { ThemeToggle } from "@/components/theme-toggle";
import { localePath, SOURCE_REPO, TECHJOBS } from "@/lib/data";
import { LANGUAGE_NAME, UI } from "@/lib/i18n";
import { MAIN_CLASS } from "@/lib/ui";
import { cn } from "@/lib/utils";

interface Props {
  locale: Locale;
  /** Path of this page without the locale prefix, for the language switch. */
  path: string;
  children: ReactNode;
}

const LOCALES: Locale[] = ["vi", "en"];
const LINK_CLASS =
  "rounded-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/60";

/** Compact VI | EN pair. Each locale has its own root layout, so a switch is a page load: plain links. */
function LanguageToggle({ locale, path }: { locale: Locale; path: string }) {
  return (
    <div
      role="group"
      aria-label={UI[locale].language}
      className="inline-flex h-7 items-center rounded-lg bg-muted/60 p-0.5 text-xs font-semibold"
    >
      {LOCALES.map((l) => (
        <a
          key={l}
          href={localePath(l, path)}
          lang={l}
          hrefLang={l}
          aria-label={LANGUAGE_NAME[l]}
          aria-current={l === locale ? "true" : undefined}
          className={cn(
            "inline-flex h-6 min-w-7 items-center justify-center rounded-md px-1.5 uppercase transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/60",
            l === locale
              ? "bg-background text-foreground shadow-sm ring-1 ring-border/70"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l}
        </a>
      ))}
    </div>
  );
}

function SiteHeader({ locale, path }: { locale: Locale; path: string }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-11 max-w-5xl items-center justify-between gap-3 px-4 sm:h-12 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <BrandLockup locale={locale} />
          <span aria-hidden className="hidden h-4 w-px bg-border/80 sm:block" />
          <nav className="hidden items-center gap-4 text-sm sm:flex">
            <Link
              href={localePath(locale)}
              aria-current={path === "" ? "page" : undefined}
              className={cn(LINK_CLASS, "inline-flex items-center gap-1.5 aria-[current]:font-medium aria-[current]:text-foreground")}
            >
              <Route className="size-4" aria-hidden />
              {UI[locale].back}
            </Link>
            <a href={TECHJOBS} rel="noopener" className={cn(LINK_CLASS, "inline-flex items-center gap-1")}>
              techjobs.vn
              <ExternalLink className="size-3" aria-hidden />
            </a>
          </nav>
        </div>
        <div className="flex shrink-0 items-center gap-1 border-l border-border/80 pl-2 sm:pl-3">
          <LanguageToggle locale={locale} path={path} />
          <ThemeToggle locale={locale} />
        </div>
      </div>
    </header>
  );
}

function SiteFooter({ locale }: { locale: Locale }) {
  const t = UI[locale];
  const columns = [
    {
      title: t.footer.discover,
      links: [
        { href: `${TECHJOBS}/jobs`, label: t.footer.jobs },
        { href: `${TECHJOBS}/companies`, label: t.footer.companies },
      ],
    },
    {
      title: t.footer.project,
      links: [
        { href: SOURCE_REPO, label: t.footer.source },
        { href: `${SOURCE_REPO}/blob/HEAD/CONTRIBUTING.md`, label: t.footer.contribute },
        { href: `${SOURCE_REPO}/blob/HEAD/LICENSE`, label: t.footer.license },
      ],
    },
  ];
  return (
    <footer className="shrink-0 border-t border-border/80 text-xs">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2">
            <BrandLockup locale={locale} small />
            <p className="mt-2 leading-relaxed text-muted-foreground">{t.tagline}</p>
          </div>
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <p className="mb-3 text-micro font-semibold uppercase tracking-wider text-foreground/70">{column.title}</p>
              <ul className="flex flex-col gap-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} rel="noopener" className={LINK_CLASS}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-8 border-t border-border/60 pt-5 text-muted-foreground">{t.footer.note}</p>
      </div>
    </footer>
  );
}

export function SiteShell({ locale, path, children }: Props) {
  return (
    <>
      <SiteHeader locale={locale} path={path} />
      <main id="main" className={MAIN_CLASS}>
        {children}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
