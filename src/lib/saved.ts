// Bookmarked roadmaps, kept in this browser. The last one saved comes first.
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { readStored, subscribeStored, writeStored } from "@/lib/store";

// Not under the "techjobs-roadmap:" prefix, which holds one progress entry per roadmap slug.
const KEY = "techjobs-roadmap-saved";

function parse(raw: string | null): string[] {
  try {
    const value: unknown = JSON.parse(raw ?? "[]");
    return Array.isArray(value) ? value.filter((slug): slug is string => typeof slug === "string") : [];
  } catch {
    return [];
  }
}

/** Saved slugs and a toggle; empty on the server and in the first client render. */
export function useSaved(): [string[], (slug: string) => void] {
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(KEY),
    () => null,
  );
  const saved = useMemo(() => parse(raw), [raw]);
  const toggle = useCallback((slug: string) => {
    const now = parse(readStored(KEY));
    writeStored(KEY, JSON.stringify(now.includes(slug) ? now.filter((s) => s !== slug) : [slug, ...now]));
  }, []);
  return [saved, toggle];
}
