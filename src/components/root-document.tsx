import { Plus_Jakarta_Sans, Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { THEME_SCRIPT } from "@/lib/theme-script";
import { cn } from "@/lib/utils";
import "@/app/globals.css";

/** The body face of techjobs.vn, with the Vietnamese subset. */
const sans = Source_Sans_3({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-sans-face",
  display: "swap",
});

/** Wordmark only: the logo is ASCII, so latin is enough. */
const brand = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "800"],
  variable: "--font-brand-face",
  display: "swap",
  preload: false,
});

/** Each locale has its own root layout, so <html lang> is right in the static HTML. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // The theme script, first in <body>, adds .dark before paint and before React hydrates.
    <html lang={locale} className={cn(sans.variable, brand.variable)} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col leading-normal">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
