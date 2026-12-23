// The four routes (/, /[slug], /en, /en/[slug]) differ only by locale; they share this.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Locale } from "../../scripts/lib/types.ts";
import { RoadmapList } from "@/components/roadmap-list";
import { RoadmapView } from "@/components/roadmap-view";
import { SiteShell } from "@/components/site-shell";
import { bundle, localePath, roadmapBySlug } from "@/lib/data";
import { UI } from "@/lib/i18n";

export interface RoadmapPageProps {
  params: Promise<{ slug: string }>;
}

export const rootMetadata: Metadata = {
  icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
};

function pageMetadata(locale: Locale, title: string, description: string, path: string): Metadata {
  const other: Locale = locale === "vi" ? "en" : "vi";
  return {
    title,
    description,
    openGraph: { title, description },
    alternates: { languages: { [other]: localePath(other, path) } },
  };
}

export function homeMetadata(locale: Locale): Metadata {
  const t = UI[locale];
  return pageMetadata(locale, `${t.siteName}: ${t.tagline}`, t.heroText, "");
}

export function HomePage({ locale }: { locale: Locale }) {
  return (
    <SiteShell locale={locale} path="">
      <RoadmapList locale={locale} />
    </SiteShell>
  );
}

export function roadmapParams(): { slug: string }[] {
  return bundle.roadmaps.map((r) => ({ slug: r.slug }));
}

export async function roadmapMetadata(locale: Locale, { params }: RoadmapPageProps): Promise<Metadata> {
  const roadmap = roadmapBySlug((await params).slug);
  if (!roadmap) return {};
  const name = UI[locale].siteName;
  const title = locale === "vi" ? `Lộ trình ${roadmap.title.vi} | ${name}` : `${roadmap.title.en} roadmap | ${name}`;
  return pageMetadata(locale, title, roadmap.intro[locale], roadmap.slug);
}

export async function RoadmapPage({ locale, params }: RoadmapPageProps & { locale: Locale }) {
  const roadmap = roadmapBySlug((await params).slug);
  if (!roadmap) notFound();
  return (
    <SiteShell locale={locale} path={roadmap.slug}>
      <RoadmapView roadmap={roadmap} locale={locale} />
    </SiteShell>
  );
}
