import Link from "next/link";
import type { Locale } from "../../scripts/lib/types.ts";
import { localePath } from "@/lib/data";
import { UI } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The TechJobs.vn mark and wordmark, followed by the name of this site. */
export function BrandLockup({ locale, small = false }: { locale: Locale; small?: boolean }) {
  const size = small ? 20 : 22;
  return (
    <Link
      href={localePath(locale)}
      aria-label={UI[locale].homeLabel}
      className="group flex w-fit shrink-0 items-center gap-2 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG, nothing to optimise */}
      <img
        src="/favicon.svg"
        alt=""
        width={size}
        height={size}
        className="shrink-0 rounded-[5px] ring-1 ring-brand/25 transition-opacity duration-150 group-hover:opacity-90"
      />
      <span className={cn("flex items-baseline font-brand tracking-tight", small ? "text-sm" : "text-[0.95rem] sm:text-base")}>
        <span className="font-extrabold">Tech</span>
        <span className="font-semibold text-foreground/75">Jobs</span>
        <span className={cn("ml-0.5 font-extrabold text-brand", small ? "text-[0.65rem]" : "text-micro")}>.vn</span>
        <span className="ml-1.5 font-semibold">Roadmap</span>
      </span>
    </Link>
  );
}
