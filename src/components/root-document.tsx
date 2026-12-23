import { Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import { THEME_SCRIPT } from "@/lib/theme-script";
import "@/app/globals.css";

/** The body face of techjobs.vn, with the Vietnamese subset. */
const sans = Source_Sans_3({
  subsets: ["latin", "latin-ext", "vietnamese"],
  variable: "--font-sans-face",
  display: "swap",
});

/** Each locale has its own root layout, so <html lang> is right in the static HTML. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // The theme script, first in <body>, adds .dark before paint and before React hydrates.
    <html lang={locale} className={sans.variable} suppressHydrationWarning>
      <body className="leading-normal">
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
