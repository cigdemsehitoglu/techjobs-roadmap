import { Source_Sans_3 } from "next/font/google";
import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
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
    <html lang={locale} className={sans.variable}>
      <body className="leading-normal">{children}</body>
    </html>
  );
}
