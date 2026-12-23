import type { ReactNode } from "react";
import type { Locale } from "../../scripts/lib/types.ts";
import "@/app/globals.css";

/** Each locale has its own root layout, so <html lang> is right in the static HTML. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html lang={locale}>
      <body>{children}</body>
    </html>
  );
}
