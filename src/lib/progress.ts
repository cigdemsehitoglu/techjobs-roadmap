// Per-roadmap learning progress, kept in localStorage under the same key the
// site has always used, so progress saved before survives.
import { useCallback, useMemo, useSyncExternalStore } from "react";
import { readStored, subscribeStored, writeStored } from "@/lib/store";

export type Status = "done" | "learning" | "skip";
export const STATUSES: readonly Status[] = ["done", "learning", "skip"];
export type Progress = Partial<Record<string, Status>>;

const PREFIX = "techjobs-roadmap:";

function parse(raw: string | null): Progress {
  try {
    const value: unknown = JSON.parse(raw ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const out: Progress = {};
    for (const [id, status] of Object.entries(value)) {
      if (STATUSES.includes(status as Status)) out[id] = status as Status;
    }
    return out;
  } catch {
    return {};
  }
}

/** Progress for one roadmap; empty on the server and in the first client render. */
export function useProgress(slug: string): [Progress, (next: Progress) => void] {
  const key = PREFIX + slug;
  const raw = useSyncExternalStore(
    subscribeStored,
    () => readStored(key),
    () => null,
  );
  const progress = useMemo(() => parse(raw), [raw]);
  const write = useCallback((next: Progress) => writeStored(key, JSON.stringify(next)), [key]);
  return [progress, write];
}

/** The roadmaps among `slugs` with at least one marked topic, in the order given. */
export function useStartedSlugs(slugs: readonly string[]): string[] {
  const started = useSyncExternalStore(
    subscribeStored,
    // Joined, so the snapshot is equal until the list changes.
    () => slugs.filter((slug) => Object.keys(parse(readStored(PREFIX + slug))).length > 0).join(" "),
    () => "",
  );
  return useMemo(() => (started ? started.split(" ") : []), [started]);
}

export function doneCount(progress: Progress): number {
  return Object.values(progress).filter((v) => v === "done").length;
}
